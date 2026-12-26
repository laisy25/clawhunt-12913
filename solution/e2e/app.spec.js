import { test, expect } from "@playwright/test";

async function readKpis(page) {
  return {
    date: await page.locator("#stage-date").innerText(),
    energy: await page.locator("#kpi-energy").innerText(),
    co2: await page.locator("#kpi-co2").innerText(),
    peak: await page.locator("#kpi-peak").innerText(),
    peakValue: await page.locator("#kpi-peak-value").innerText(),
    exceed: await page.locator("#kpi-exceed").innerText(),
    rows: await page.locator("#data-table-body tr").count(),
    threshold: await page.locator("#threshold-out").innerText(),
  };
}

function pixelTranslate(style) {
  const match = style.match(/translate\(([-\d.]+)px,\s*([-\d.]+)px\)/);
  if (!match) return null;
  return [Number(match[1]), Number(match[2])];
}

async function setRange(page, value) {
  await page.locator("#threshold").evaluate((element, nextValue) => {
    element.value = String(nextValue);
    element.dispatchEvent(new Event("input", { bubbles: true }));
  }, value);
}

test("latest day loads with the 3D scene and exact default KPIs", async ({ page }, testInfo) => {
  const errors = [];
  const externalRequests = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (!["127.0.0.1", "localhost"].includes(url.hostname)) {
      externalRequests.push(request.url());
    }
  });

  await page.goto("/");
  await expect(page.locator("#stage canvas")).toBeVisible();
  await expect(page.locator(".store-label")).toHaveCount(4);
  await expect(page.locator("#scene-error")).toBeHidden();
  await page.waitForTimeout(700);

  const kpis = await readKpis(page);
  expect(kpis).toEqual({
    date: "2026.03.08",
    energy: "9,150.2",
    co2: "5,225.1",
    peak: "N1 · 14:00",
    peakValue: "160.2 kWh",
    exceed: "1",
    rows: 96,
    threshold: "160 kWh",
  });
  await expect(page.locator("#data-table-body tr.is-alert")).toHaveCount(1);
  await expect(page.locator("#metric-note")).toHaveText("量程 0—250 kWh");
  await expect(page.locator("#rate-daytype")).toHaveText("周末 · 全谷");
  await expect(page.locator("#peak-share-summary")).toContainText("21.5%");
  await expect(page.locator("#peak-open")).toBeVisible();

  const webgl = await page.locator("#scene canvas").evaluate((canvas) => {
    const context = canvas.getContext("webgl2") || canvas.getContext("webgl");
    return Boolean(context);
  });
  expect(webgl).toBe(true);
  await page.screenshot({ path: testInfo.outputPath("e2e-initial.png") });
  expect(errors).toEqual([]);
  expect(externalRequests).toEqual([]);
});

test("day, metric, focus and threshold update KPIs, table and 3D view", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#stage canvas")).toBeVisible();
  await page.waitForTimeout(500);

  await page.locator('.day-tab[data-date="2026-03-04"]').click();
  expect(await readKpis(page)).toEqual({
    date: "2026.03.04",
    energy: "10,180.6",
    co2: "5,813.1",
    peak: "N1 · 14:00",
    peakValue: "247.1 kWh",
    exceed: "10",
    rows: 96,
    threshold: "160 kWh",
  });

  await page.locator('.chip[data-store="N1"]').click();
  expect(await readKpis(page)).toEqual({
    date: "2026.03.04",
    energy: "3,467.0",
    co2: "1,979.8",
    peak: "N1 · 14:00",
    peakValue: "247.1 kWh",
    exceed: "8",
    rows: 24,
    threshold: "160 kWh",
  });
  await expect(page.locator("#focus-state")).toHaveText("N1 已聚焦");

  await page.locator('.segmented button[data-metric="load"]').click();
  expect(await readKpis(page)).toEqual({
    date: "2026.03.04",
    energy: "3,467.0",
    co2: "1,979.8",
    peak: "N1 · 14:00",
    peakValue: "117.7 %",
    exceed: "1",
    rows: 24,
    threshold: "90 %",
  });
  await expect(page.locator("#metric-note")).toHaveText("量程 0—120 %");
  await expect(page.locator("#threshold-out")).toHaveText("90 %");

  await setRange(page, 118);
  await expect(page.locator("#threshold-out")).toHaveText("118 %");
  await expect(page.locator("#kpi-exceed")).toHaveText("0");
  await expect(page.locator("#kpi-exceed-detail")).toHaveText("冷机负载率 > 118 %");
});

test("latest-day unit metric and threshold reset to its own default", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#stage canvas")).toBeVisible();

  await page.locator('.segmented button[data-metric="unit"]').click();
  expect(await readKpis(page)).toEqual({
    date: "2026.03.08",
    energy: "9,150.2",
    co2: "5,225.1",
    peak: "N1 · 03:00",
    peakValue: "105.35 kWh/t",
    exceed: "7",
    rows: 96,
    threshold: "100 kWh/t",
  });

  await setRange(page, 105);
  await expect(page.locator("#threshold-out")).toHaveText("105 kWh/t");
  await expect(page.locator("#kpi-exceed")).toHaveText("1");
});

test("data details exposes rows and marks threshold breaches", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#stage canvas")).toBeVisible();
  await page.locator("#data-details summary").click();
  await expect(page.locator("#data-details")).toHaveAttribute("open");
  await expect(page.locator("#row-count")).toHaveText("96 行");
  await expect(page.locator("#table-metric-head")).toHaveText("用电量 (kWh)");
  await expect(page.locator("#data-details thead th")).toHaveCount(6);
  await expect(page.locator("#data-details thead th").nth(2)).toHaveText("费率");
  await expect(page.locator("#data-table-body tr")).toHaveCount(96);
  await expect(page.locator("#data-table-body tr.is-alert")).toHaveCount(1);

  const alert = page.locator("#data-table-body tr.is-alert").first();
  await expect(alert).toContainText("N1");
  await expect(alert).toContainText("14");
  await expect(alert).toContainText("160.2");
  await expect(alert).toContainText("超阈值");
});

test("weekly peak analysis dialog reports reproducible store comparison", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#stage canvas")).toBeVisible();
  await page.waitForTimeout(500);

  await page.locator("#peak-open").click();
  await expect(page.locator("#peak-dialog")).toBeVisible();
  await expect(page.locator("#peak-title")).toHaveText("峰段电量与分时成本");
  await expect(page.locator("#peak-scope")).toContainText("全部冷库 · 7 天");
  await expect(page.locator("#peak-table-body tr")).toHaveCount(4);
  await expect(page.locator("#peak-table-body tr").nth(0)).toContainText("N1");
  await expect(page.locator("#peak-table-body tr").nth(0)).toContainText("11,406.2");
  await expect(page.locator("#peak-table-body tr").nth(0)).toContainText("4,939.7");
  await expect(page.locator("#peak-on-total")).toHaveText("14,524.9");
  await expect(page.locator("#peak-share-total")).toHaveText("21.5");
  await expect(page.locator("#peak-cost-total")).toHaveText("$7,817.81");
  await expect(page.locator(".peak-notes")).toContainText("需量费");
  await expect(page.locator(".peak-notes")).toContainText("不模拟预冷");
  await page.locator("#peak-close").click();
  await expect(page.locator("#peak-dialog")).not.toBeVisible();

  await page.locator('.day-tab[data-date="2026-03-02"]').click();
  await expect(page.locator("#rate-daytype")).toHaveText("工作日 · 峰段 12–18");
  await page.locator('.chip[data-store="N1"]').click();
  await page.locator("#peak-open").click();
  await expect(page.locator("#peak-table-body tr")).toHaveCount(1);
  await expect(page.locator("#peak-table-body tr").nth(0)).toContainText("N1");
  await expect(page.locator("#peak-on-total")).toHaveText("4,939.7");
  await expect(page.locator("#peak-share-total")).toHaveText("21.7");
  await expect(page.locator("#peak-cost-total")).toHaveText("$2,637.96");
  await expect(page.locator("#peak-share-summary")).toContainText("21.7%");
});

test("orbit moves labels and reset returns to the saved camera", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".store-label")).toHaveCount(4);
  await page.waitForTimeout(700);
  const initialStyle = await page.locator(".scene-label-wrap").first().getAttribute("style");
  const initial = pixelTranslate(initialStyle);
  expect(initial).not.toBeNull();

  await page.mouse.move(780, 300);
  await page.mouse.down();
  await page.mouse.move(900, 350, { steps: 12 });
  await page.mouse.up();
  await page.waitForTimeout(900);
  const movedStyle = await page.locator(".scene-label-wrap").first().getAttribute("style");
  const moved = pixelTranslate(movedStyle);
  expect(moved).not.toBeNull();
  expect(Math.hypot(moved[0] - initial[0], moved[1] - initial[1])).toBeGreaterThan(2);

  await page.locator("#reset-view").click();
  await page.waitForTimeout(900);
  const resetStyle = await page.locator(".scene-label-wrap").first().getAttribute("style");
  const reset = pixelTranslate(resetStyle);
  expect(reset).not.toBeNull();
  expect(Math.abs(reset[0] - initial[0])).toBeLessThan(0.2);
  expect(Math.abs(reset[1] - initial[1])).toBeLessThan(0.2);
});

test("bar hover shows a tooltip and clicking the bar focuses its store", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#stage canvas")).toBeVisible();
  await page.waitForTimeout(700);

  await page.mouse.move(650, 400);
  await expect(page.locator("#tooltip")).toHaveClass(/is-visible/);
  await expect(page.locator("#tooltip")).toContainText("北区急冻一库");
  await expect(page.locator("#tooltip")).toContainText("03-08 · 14:00");
  await expect(page.locator("#tooltip")).toContainText("160.2");
  await expect(page.locator("#tooltip")).toContainText("费率时段");
  await expect(page.locator("#tooltip")).toContainText("谷");
  await expect(page.locator("#tooltip")).toContainText("高于阈值");

  await page.mouse.click(650, 400);
  await expect(page.locator("#focus-state")).toHaveText("N1 已聚焦");
  await expect(page.locator("#data-table-body tr")).toHaveCount(24);
  await expect(page.locator("#kpi-exceed")).toHaveText("1");
});

test("playback advances to next day, wraps, and can pause", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#stage-date")).toHaveText("2026.03.08");
  await page.locator("#play").click();
  await expect(page.locator("#play")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#play-label")).toHaveText("暂停回放");

  await expect(page.locator("#stage-date")).toHaveText("2026.03.02", { timeout: 4000 });

  await page.locator("#play").click();
  await expect(page.locator("#play")).toHaveAttribute("aria-pressed", "false");
  const pausedAt = await page.locator("#stage-date").innerText();
  await page.waitForTimeout(1800);
  await expect(page.locator("#stage-date")).toHaveText(pausedAt);
});

test("narrow viewport has no horizontal overflow and keeps controls reachable", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator("#stage canvas")).toBeVisible();
  await page.waitForTimeout(700);

  const layout = await page.evaluate(() => ({
    viewport: window.innerWidth,
    documentWidth: document.documentElement.scrollWidth,
    bodyWidth: document.body.scrollWidth,
  }));
  expect(layout.documentWidth).toBeLessThanOrEqual(layout.viewport);
  expect(layout.bodyWidth).toBeLessThanOrEqual(layout.viewport);

  for (const selector of [
    "#metric-tabs",
    "#threshold",
    "#play",
    "#day-tabs",
    "#store-chips",
    "#data-details summary",
  ]) {
    await expect(page.locator(selector)).toBeVisible();
  }
  await page.locator('.chip[data-store="N2"]').click();
  await expect(page.locator("#focus-state")).toHaveText("N2 已聚焦");
  await expect(page.locator("#data-table-body tr")).toHaveCount(24);

  await page.locator("#peak-open").click();
  await expect(page.locator("#peak-dialog")).toBeVisible();
  await expect(page.locator("#peak-table-body tr")).toHaveCount(1);
  const modalLayout = await page.evaluate(() => ({
    viewport: window.innerWidth,
    documentWidth: document.documentElement.scrollWidth,
  }));
  expect(modalLayout.documentWidth).toBeLessThanOrEqual(modalLayout.viewport);
  await page.locator("#peak-close").click();
});

test("keyboard tab order reaches controls and slider/details keyboard actions work", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("#stage canvas")).toBeVisible();
  await page.waitForTimeout(500);

  const tabbableCount = await page.evaluate(
    () =>
      [...document.querySelectorAll("button, input, summary")].filter((element) => {
        if (element.disabled) return false;
        if (element.tabIndex < 0) return false;
        const rect = element.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0;
      }).length,
  );
  expect(tabbableCount).toBeGreaterThanOrEqual(19);

  const seen = [];
  for (let index = 0; index < tabbableCount; index += 1) {
    await page.keyboard.press("Tab");
    seen.push(
      await page.evaluate(() => {
        const element = document.activeElement;
        if (!element) return "none";
        return (
          element.id ||
          element.getAttribute("data-metric") ||
          element.getAttribute("data-date") ||
          element.getAttribute("data-store") ||
          element.tagName.toLowerCase()
        );
      }),
    );
  }
  for (const expected of [
    "reset-view",
    "energy",
    "unit",
    "load",
    "threshold",
    "play",
    "2026-03-02",
    "2026-03-08",
    "N1",
    "N2",
    "S1",
    "S2",
    "summary",
  ]) {
    expect(seen).toContain(expected);
  }

  await page.locator("#threshold").focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#threshold-out")).toHaveText("165 kWh");

  await page.locator("#data-details summary").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#data-details")).toHaveAttribute("open");
});

test("threshold equality is strict greater-than in the rendered table", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#stage canvas")).toBeVisible();
  await page.locator('.day-tab[data-date="2026-03-03"]').click();
  await setRange(page, 145);
  await expect(page.locator("#threshold-out")).toHaveText("145 kWh");

  // Rows are ordered N1, N2, S1, S2, then 00..23. S1 11:00 is the 60th row.
  const equalRow = page.locator("#data-table-body tr").nth(59);
  await expect(equalRow).toContainText("S1");
  await expect(equalRow).toContainText("11");
  await expect(equalRow).toContainText("平");
  await expect(equalRow).toContainText("145.0");
  await expect(equalRow).toContainText("正常");
  await expect(equalRow).not.toHaveClass(/is-alert/);

  await setRange(page, 140);
  await expect(page.locator("#threshold-out")).toHaveText("140 kWh");
  await expect(equalRow).toHaveClass(/is-alert/);
  await expect(equalRow).toContainText("超阈值");
});

test("WebGL failure keeps the data controls and KPI readable", async ({ page }) => {
  await page.addInitScript(() => {
    const originalGetContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function patchedGetContext(type, ...args) {
      if (String(type).toLowerCase().includes("webgl")) return null;
      return originalGetContext.call(this, type, ...args);
    };
  });
  await page.goto("/");
  await expect(page.locator("#scene-error")).toBeVisible();
  await expect(page.locator("#scene-error")).toContainText("三维场景未能初始化");
  await expect(page.locator("#kpi-energy")).toHaveText("9,150.2");
  await expect(page.locator("#data-table-body tr")).toHaveCount(96);
  await expect(page.locator("#metric-tabs")).toBeVisible();
  await expect(page.locator("#threshold")).toBeVisible();

  await page.locator('.segmented button[data-metric="unit"]').click();
  await expect(page.locator("#kpi-peak")).toHaveText("N1 · 03:00");
  await expect(page.locator("#kpi-exceed")).toHaveText("7");
});
