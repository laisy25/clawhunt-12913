import "./styles.css";
import energyCsv from "../../inputs/data/cold_chain_energy.csv?raw";
import {
  METRICS,
  METRIC_BY_KEY,
  RATE_PERIODS,
  TOU_RATES_USD_PER_KWH,
  focusRows,
  formatMetricValue,
  formatNumber,
  formatThreshold,
  formatUsd,
  parseCsv,
  ratePeriodForRow,
  rowsForDay,
  summarize,
  summarizePeriods,
  summarizePeriodsByStore,
  valueFor,
} from "./data.js";
import { STORE_COLORS, createScene } from "./scene.js";

const dataset = parseCsv(energyCsv);
const dateByValue = new Map(dataset.dates.map((day) => [day.date, day]));

// Put the higher-load store rows at the back and the lower-load rows in front.
// This is a fixed, data-derived display order that keeps four rows legible from
// the default camera; it does not change any values or the table order.
const meanEnergyByStore = new Map(
  dataset.stores.map((store) => {
    const values = dataset.rows
      .filter((row) => row.store_id === store.id)
      .map((row) => row.energy_kwh);
    return [store.id, values.reduce((sum, value) => sum + value, 0) / values.length];
  }),
);
const displayStores = [...dataset.stores].sort(
  (a, b) => meanEnergyByStore.get(b.id) - meanEnergyByStore.get(a.id),
);

const state = {
  date: dataset.dates.at(-1).date,
  metric: "energy",
  threshold: METRIC_BY_KEY.energy.threshold.default,
  focus: null,
  playing: false,
};

const dom = {
  stage: document.querySelector("#stage"),
  scene: document.querySelector("#scene"),
  sceneError: document.querySelector("#scene-error"),
  stageDate: document.querySelector("#stage-date"),
  stageWeekday: document.querySelector("#stage-weekday"),
  metricTabs: document.querySelector("#metric-tabs"),
  metricNote: document.querySelector("#metric-note"),
  threshold: document.querySelector("#threshold"),
  thresholdOut: document.querySelector("#threshold-out"),
  thresholdMin: document.querySelector("#threshold-min"),
  thresholdMax: document.querySelector("#threshold-max"),
  dayTabs: document.querySelector("#day-tabs"),
  storeChips: document.querySelector("#store-chips"),
  focusState: document.querySelector("#focus-state"),
  play: document.querySelector("#play"),
  playIcon: document.querySelector("#play-icon"),
  playLabel: document.querySelector("#play-label"),
  details: document.querySelector("#data-details"),
  rowCount: document.querySelector("#row-count"),
  tableHead: document.querySelector("#table-metric-head"),
  tableBody: document.querySelector("#data-table-body"),
  kpiScope: document.querySelector("#kpi-scope"),
  kpiEnergy: document.querySelector("#kpi-energy"),
  kpiEnergyDetail: document.querySelector("#kpi-energy-detail"),
  kpiCo2: document.querySelector("#kpi-co2"),
  kpiPeakMetric: document.querySelector("#kpi-peak-metric"),
  kpiPeak: document.querySelector("#kpi-peak"),
  kpiPeakValue: document.querySelector("#kpi-peak-value"),
  kpiPeakDetail: document.querySelector("#kpi-peak-detail"),
  kpiExceed: document.querySelector("#kpi-exceed"),
  kpiExceedDetail: document.querySelector("#kpi-exceed-detail"),
  tooltip: document.querySelector("#tooltip"),
  live: document.querySelector("#live"),
  resetView: document.querySelector("#reset-view"),
  rateDayType: document.querySelector("#rate-daytype"),
  peakOpen: document.querySelector("#peak-open"),
  peakClose: document.querySelector("#peak-close"),
  peakDialog: document.querySelector("#peak-dialog"),
  peakScope: document.querySelector("#peak-scope"),
  peakShareSummary: document.querySelector("#peak-share-summary"),
  peakOnTotal: document.querySelector("#peak-on-total"),
  peakShareTotal: document.querySelector("#peak-share-total"),
  peakCostTotal: document.querySelector("#peak-cost-total"),
  peakTableBody: document.querySelector("#peak-table-body"),
};

let sceneApi = null;
let playTimer = null;
let lastTooltipKey = "";
let lastAnnouncement = "";

function formatHour(hour) {
  return `${String(hour).padStart(2, "0")}:00`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function buildMetricTabs() {
  const fragment = document.createDocumentFragment();
  for (const metric of METRICS) {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.metric = metric.key;
    button.setAttribute("aria-pressed", "false");
    const label = document.createElement("span");
    label.textContent = metric.label;
    const unit = document.createElement("small");
    unit.textContent = metric.unit;
    button.append(label, unit);
    button.addEventListener("click", () => {
      if (state.metric === metric.key) return;
      state.metric = metric.key;
      state.threshold = metric.threshold.default;
      sync();
    });
    fragment.append(button);
  }
  dom.metricTabs.append(fragment);
}

function buildDayTabs() {
  const fragment = document.createDocumentFragment();
  for (const day of dataset.dates) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "day-tab";
    button.dataset.date = day.date;
    button.setAttribute("aria-pressed", "false");
    button.setAttribute("aria-label", `${day.date} ${day.weekday}`);
    const date = document.createElement("b");
    date.textContent = day.date.slice(8);
    const weekday = document.createElement("span");
    weekday.textContent = day.weekday;
    button.append(date, weekday);
    button.addEventListener("click", () => {
      state.date = day.date;
      sync();
    });
    fragment.append(button);
  }
  dom.dayTabs.append(fragment);
}

function buildStoreChips() {
  const all = document.createElement("button");
  all.type = "button";
  all.className = "chip chip--all";
  all.dataset.store = "";
  all.setAttribute("aria-pressed", "true");
  all.textContent = "全部";
  all.addEventListener("click", () => {
    state.focus = null;
    sync();
  });
  dom.storeChips.append(all);

  for (const store of dataset.stores) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "chip";
    button.dataset.store = store.id;
    button.title = `${store.id} ${store.name}`;
    button.setAttribute("aria-label", `${store.id} ${store.name}`);
    button.style.setProperty("--chip-color", STORE_COLORS[store.id] ?? "#76e2d6");
    button.setAttribute("aria-pressed", "false");
    const dot = document.createElement("i");
    dot.setAttribute("aria-hidden", "true");
    button.append(dot, document.createTextNode(store.id));
    button.addEventListener("click", () => {
      state.focus = state.focus === store.id ? null : store.id;
      sync();
    });
    dom.storeChips.append(button);
  }
}

function hideTooltip() {
  dom.tooltip.classList.remove("is-visible");
  lastTooltipKey = "";
}

function handleSceneHover(payload) {
  if (!payload) {
    hideTooltip();
    return;
  }
  const { row, event } = payload;
  const metric = METRIC_BY_KEY[state.metric];
  const value = valueFor(row, metric);
  const isAlert = value > state.threshold;
  const period = RATE_PERIODS[ratePeriodForRow(row)];
  const periodCost = row.energy_kwh * TOU_RATES_USD_PER_KWH[period.key];
  const key = `${row.date}|${row.store_id}|${row.hour}|${value}`;

  if (key !== lastTooltipKey) {
    lastTooltipKey = key;
    const storeColor = STORE_COLORS[row.store_id] ?? "#76e2d6";
    dom.tooltip.innerHTML = `
      <div class="tooltip-head">
        <span class="tooltip-store" style="--dot:${storeColor}"><i aria-hidden="true"></i>${escapeHtml(row.store_name)}</span>
        <span class="tooltip-hour">${escapeHtml(row.date.slice(5))} · ${formatHour(row.hour)}</span>
      </div>
      <div class="tooltip-primary">
        <strong>${escapeHtml(formatMetricValue(metric, value))}</strong>
        <span>${escapeHtml(metric.unit)}</span>
        <em>${escapeHtml(metric.label)}</em>
      </div>
      <div class="tooltip-grid">
        <div><span>用电量</span><b>${formatNumber(row.energy_kwh, 1)} kWh</b></div>
        <div><span>吞吐量</span><b>${formatNumber(row.throughput_t, 2)} t</b></div>
        <div><span>小时单耗</span><b>${formatNumber(row.unit_energy_kwh_per_t, 2)} kWh/t</b></div>
        <div><span>冷机负载率</span><b>${formatNumber(row.load_pct, 1)} %</b></div>
        <div><span>费率时段</span><b class="period-text period-${period.key}">${period.label}</b></div>
        <div><span>示意电费</span><b>${formatUsd(periodCost)}</b></div>
      </div>
      <div class="tooltip-flag ${isAlert ? "is-alert" : ""}">
        <span>阈值 ${escapeHtml(formatThreshold(metric, state.threshold))}</span>
        <b>${isAlert ? "高于阈值" : "阈值以内"}</b>
      </div>
      <p class="tooltip-hint">点击此柱体可将视图聚焦到 ${escapeHtml(row.store_id)}</p>
    `;
  }

  dom.tooltip.classList.add("is-visible");
  const stageRect = dom.stage.getBoundingClientRect();
  const tooltipWidth = dom.tooltip.offsetWidth || 246;
  const tooltipHeight = dom.tooltip.offsetHeight || 200;
  let left = event.clientX - stageRect.left + 16;
  let top = event.clientY - stageRect.top + 14;
  if (left + tooltipWidth > stageRect.width - 10) {
    left = event.clientX - stageRect.left - tooltipWidth - 16;
  }
  if (top + tooltipHeight > stageRect.height - 10) {
    top = event.clientY - stageRect.top - tooltipHeight - 14;
  }
  dom.tooltip.style.left = `${Math.max(8, left)}px`;
  dom.tooltip.style.top = `${Math.max(8, top)}px`;
}

function toggleFocus(storeId) {
  state.focus = state.focus === storeId ? null : storeId;
  sync();
}

function initScene() {
  try {
    sceneApi = createScene(dom.scene, {
      onHover: handleSceneHover,
      onSelect: toggleFocus,
    });
    sceneApi.buildStaticParts({ stores: displayStores, hours: dataset.hours });
  } catch (error) {
    sceneApi = null;
    dom.stage.classList.add("no-webgl");
    dom.sceneError.hidden = false;
    console.error("Unable to initialise the WebGL scene:", error);
  }
}

function updateDayAndMetricUi(metric) {
  const day = dateByValue.get(state.date);
  dom.stageDate.textContent = state.date.replaceAll("-", ".");
  dom.stageWeekday.textContent = day?.weekday ?? "";

  for (const button of dom.metricTabs.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button.dataset.metric === state.metric));
  }
  for (const button of dom.dayTabs.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button.dataset.date === state.date));
  }
  for (const button of dom.storeChips.querySelectorAll("button")) {
    const storeId = button.dataset.store;
    button.setAttribute("aria-pressed", String((storeId || null) === state.focus));
  }

  dom.metricNote.textContent = `量程 0—${metric.domainMax} ${metric.unit}`;
  dom.focusState.textContent = state.focus ? `${state.focus} 已聚焦` : "全部冷库";
  dom.threshold.disabled = false;
}

function updateThresholdUi(metric) {
  const { min, max, step } = metric.threshold;
  dom.threshold.min = String(min);
  dom.threshold.max = String(max);
  dom.threshold.step = String(step);
  dom.threshold.value = String(state.threshold);
  dom.threshold.setAttribute("aria-valuetext", formatThreshold(metric, state.threshold));
  dom.threshold.style.setProperty(
    "--slider-progress",
    `${((state.threshold - min) / (max - min)) * 100}%`,
  );
  dom.thresholdMin.textContent = formatNumber(min, metric.threshold.decimals);
  dom.thresholdMax.textContent = formatNumber(max, metric.threshold.decimals);
  dom.thresholdOut.textContent = formatThreshold(metric, state.threshold);
}

function renderKpis(summary, metric) {
  const peak = summary.peak;
  dom.kpiEnergy.textContent = formatNumber(summary.totalEnergy, 1);
  dom.kpiCo2.textContent = formatNumber(summary.totalCo2, 1);
  dom.kpiExceed.textContent = String(summary.exceedCount);
  dom.kpiPeakMetric.textContent = metric.label;
  dom.kpiPeak.textContent = `${peak.row.store_id} · ${formatHour(peak.row.hour)}`;
  dom.kpiPeakValue.textContent = `${formatMetricValue(metric, peak.value)} ${metric.unit}`;
  dom.kpiPeakDetail.textContent = `${peak.row.weekday} · ${peak.row.store_name}`;
  dom.kpiExceedDetail.textContent = `${metric.label} > ${formatThreshold(metric, state.threshold)}`;
  dom.kpiScope.textContent = state.focus ?? "全部冷库";
  dom.kpiEnergyDetail.textContent = `${summary.rowCount} 个单元`;
  dom.kpiEnergyDetail.title = `当前视图覆盖 ${summary.rowCount} 个“冷库 × 小时”单元`;
}

function renderTable(rows, metric) {
  dom.rowCount.textContent = `${rows.length} 行`;
  dom.tableHead.textContent = `${metric.label} (${metric.unit})`;
  const fragment = document.createDocumentFragment();
  for (const row of rows) {
    const value = valueFor(row, metric);
    const isAlert = value > state.threshold;
    const period = RATE_PERIODS[ratePeriodForRow(row)];
    const tr = document.createElement("tr");
    if (isAlert) tr.className = "is-alert";
    const cells = [
      row.store_id,
      String(row.hour).padStart(2, "0"),
      period.label,
      formatMetricValue(metric, value),
      isAlert ? "超阈值" : "正常",
      formatNumber(row.energy_kwh, 1),
    ];
    cells.forEach((text, index) => {
      const td = document.createElement("td");
      td.textContent = text;
      if (index === 2) td.className = `period-text period-${period.key}`;
      if (index === 4 && isAlert) td.className = "alert-flag";
      tr.append(td);
    });
    fragment.append(tr);
  }
  dom.tableBody.replaceChildren(fragment);
}

function announce(summary, metric) {
  const scope = state.focus ? `聚焦 ${state.focus}` : "全部冷库";
  const text =
    `当前视图 ${state.date}，${metric.label}，阈值 ${formatThreshold(metric, state.threshold)}，` +
    `${scope}，${summary.rowCount} 个单元，${summary.exceedCount} 个超过阈值。`;
  if (text !== lastAnnouncement) {
    lastAnnouncement = text;
    dom.live.textContent = text;
  }
}

function renderPeakAnalysis() {
  const weekRows = focusRows(dataset.rows, state.focus);
  const totals = summarizePeriods(weekRows);
  const byStore = summarizePeriodsByStore(weekRows, dataset.stores);
  const focusStore = state.focus
    ? dataset.stores.find((store) => store.id === state.focus)
    : null;
  const scopeLabel = focusStore ? `${focusStore.id} ${focusStore.name}` : "全部冷库";
  const dateRange = `${dataset.dates[0].date.slice(5)} — ${dataset.dates.at(-1).date.slice(5)}`;

  dom.peakScope.textContent = `当前范围：${scopeLabel} · 7 天（${dateRange}）`;
  dom.peakShareSummary.textContent = `全周峰段占比 ${formatNumber(totals.onSharePct, 1)}%`;
  dom.peakOnTotal.textContent = formatNumber(totals.onKwh, 1);
  dom.peakShareTotal.textContent = formatNumber(totals.onSharePct, 1);
  dom.peakCostTotal.textContent = formatUsd(totals.costUsd);

  const fragment = document.createDocumentFragment();
  for (const item of byStore) {
    const tr = document.createElement("tr");
    const cells = [
      item.storeId,
      formatNumber(item.offKwh, 1),
      formatNumber(item.midKwh, 1),
      formatNumber(item.onKwh, 1),
      `${formatNumber(item.onSharePct, 1)}%`,
      formatUsd(item.costUsd),
    ];
    cells.forEach((text) => {
      const td = document.createElement("td");
      td.textContent = text;
      tr.append(td);
    });
    tr.title = `${item.storeId} ${item.storeName}`;
    fragment.append(tr);
  }
  dom.peakTableBody.replaceChildren(fragment);
}

function openPeakDialog() {
  renderPeakAnalysis();
  if (!dom.peakDialog.open) dom.peakDialog.showModal();
}

function sync() {
  const metric = METRIC_BY_KEY[state.metric];
  const day = dateByValue.get(state.date);
  const dayRows = rowsForDay(dataset.rows, state.date);
  const scopedRows = focusRows(dayRows, state.focus);
  const summary = summarize(scopedRows, metric, state.threshold);

  hideTooltip();
  updateDayAndMetricUi(metric);
  updateThresholdUi(metric);
  renderKpis(summary, metric);
  renderTable(scopedRows, metric);
  renderPeakAnalysis();
  dom.rateDayType.textContent = day && day.dayIndex >= 6 ? "周末 · 全谷" : "工作日 · 峰段 12–18";
  announce(summary, metric);

  if (sceneApi) {
    sceneApi.update({
      rows: dayRows,
      metric,
      threshold: state.threshold,
      focus: state.focus,
    });
  }
}

function setPlaying(playing) {
  state.playing = playing;
  dom.play.setAttribute("aria-pressed", String(playing));
  dom.playLabel.textContent = playing ? "暂停回放" : "逐日回放";
  dom.playIcon.textContent = playing ? "Ⅱ" : "▶";
  dom.play.setAttribute("aria-label", playing ? "暂停逐日回放" : "开始逐日回放");

  if (playing) {
    playTimer = window.setInterval(() => {
      const currentIndex = dataset.dates.findIndex((day) => day.date === state.date);
      const next = dataset.dates[(currentIndex + 1) % dataset.dates.length];
      state.date = next.date;
      sync();
    }, 1500);
  } else if (playTimer) {
    window.clearInterval(playTimer);
    playTimer = null;
  }
}

function wireControls() {
  dom.threshold.addEventListener("input", () => {
    const metric = METRIC_BY_KEY[state.metric];
    state.threshold = Number(dom.threshold.value);
    updateThresholdUi(metric);
    sync();
  });

  dom.play.addEventListener("click", () => {
    setPlaying(!state.playing);
  });

  dom.resetView.addEventListener("click", () => {
    sceneApi?.resetCamera();
  });

  dom.peakOpen.addEventListener("click", openPeakDialog);
  dom.peakClose.addEventListener("click", () => dom.peakDialog.close());
  dom.peakDialog.addEventListener("click", (event) => {
    if (event.target === dom.peakDialog) dom.peakDialog.close();
  });

  window.addEventListener("beforeunload", () => {
    sceneApi?.dispose();
  });
}

buildMetricTabs();
buildDayTabs();
buildStoreChips();
initScene();
wireControls();
sync();
