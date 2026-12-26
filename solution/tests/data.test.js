import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import {
  CsvValidationError,
  METRIC_BY_KEY,
  METRICS,
  TOU_RATES_USD_PER_KWH,
  focusRows,
  formatMetricValue,
  formatNumber,
  formatThreshold,
  formatUsd,
  parseCsv,
  ratePeriodFor,
  ratePeriodForRow,
  rowsForDay,
  summarize,
  summarizePeriods,
  summarizePeriodsByStore,
  valueFor,
} from "../src/data.js";

const here = dirname(fileURLToPath(import.meta.url));
const csvText = readFileSync(resolve(here, "../../inputs/data/cold_chain_energy.csv"), "utf8");
const dataset = parseCsv(csvText);

test("input is the complete 4 stores x 7 days x 24 hours grid", () => {
  assert.equal(dataset.rows.length, 672);
  assert.equal(dataset.dates.length, 7);
  assert.equal(dataset.stores.length, 4);
  assert.equal(dataset.hours.length, 24);
  assert.deepEqual(
    dataset.stores.map((store) => store.id),
    ["N1", "N2", "S1", "S2"],
  );
  assert.deepEqual(
    dataset.dates.map((day) => day.date),
    [
      "2026-03-02",
      "2026-03-03",
      "2026-03-04",
      "2026-03-05",
      "2026-03-06",
      "2026-03-07",
      "2026-03-08",
    ],
  );
});

test("CSV field rounding is preserved as published input", () => {
  const wednesday = rowsForDay(dataset.rows, "2026-03-04");
  const event = wednesday.find((row) => row.store_id === "N1" && row.hour === 14);
  assert.equal(event.energy_kwh, 247.1);
  assert.equal(event.throughput_t, 2.21);
  assert.equal(event.unit_energy_kwh_per_t, 111.83);
  assert.equal(event.load_pct, 117.7);
  assert.equal(event.co2_kg, 141.1);
});

test("metric domains remain above every published value", () => {
  const expected = { energy: 247.1, unit: 131.29, load: 117.7 };
  for (const metric of METRICS) {
    const actualMax = Math.max(...dataset.rows.map((row) => valueFor(row, metric)));
    assert.equal(actualMax, expected[metric.key]);
    assert.ok(metric.domainMax > actualMax, `${metric.key} domain must exceed max`);
    assert.ok(
      metric.threshold.max >= actualMax,
      `${metric.key} threshold must be able to clear the highest value`,
    );
  }
});

test("latest day defaults: totals, peak and strict exceed count", () => {
  const rows = rowsForDay(dataset.rows, "2026-03-08");
  const summary = summarize(rows, "energy", 160);
  assert.equal(summary.rowCount, 96);
  assert.ok(Math.abs(summary.totalEnergy - 9150.2) < 0.001);
  assert.ok(Math.abs(summary.totalCo2 - 5225.1) < 0.001);
  assert.equal(summary.peak.row.store_id, "N1");
  assert.equal(summary.peak.row.hour, 14);
  assert.ok(Math.abs(summary.peak.value - 160.2) < 0.001);
  // 160.2 is above 160, so the alert count is one.
  assert.equal(summary.exceedCount, 1);
});

test("threshold comparison is strict greater-than", () => {
  const rows = rowsForDay(dataset.rows, "2026-03-08");
  assert.equal(summarize(rows, "energy", 160.2).exceedCount, 0);
  assert.equal(summarize(rows, "energy", 160.19).exceedCount, 1);
});

test("focus scope filters rows used by all summary values", () => {
  const rows = rowsForDay(dataset.rows, "2026-03-04");
  const summary = summarize(focusRows(rows, "N1"), "energy", 160);
  assert.equal(summary.rowCount, 24);
  assert.ok(Math.abs(summary.totalEnergy - 3467.0) < 0.001);
  assert.ok(Math.abs(summary.totalCo2 - 1979.8) < 0.001);
  assert.equal(summary.peak.row.store_id, "N1");
  assert.equal(summary.peak.row.hour, 14);
  assert.equal(summary.exceedCount, 8);
});

test("each metric has its own deterministic default alert counts", () => {
  const wednesday = rowsForDay(dataset.rows, "2026-03-04");
  assert.equal(summarize(wednesday, "energy", 160).exceedCount, 10);
  assert.equal(summarize(wednesday, "unit", 100).exceedCount, 1);
  assert.equal(summarize(wednesday, "load", 90).exceedCount, 1);
});

test("peak ties resolve to the earliest row in store/hour order", () => {
  const rows = [
    { store_id: "A", hour: 8, energy_kwh: 50, co2_kg: 20, load_pct: 50, unit_energy_kwh_per_t: 10 },
    { store_id: "A", hour: 9, energy_kwh: 50, co2_kg: 20, load_pct: 50, unit_energy_kwh_per_t: 10 },
  ];
  const summary = summarize(rows, "energy", 60);
  assert.equal(summary.peak.row.hour, 8);
});

test("display formatting matches the task's observable values", () => {
  assert.equal(formatMetricValue(METRIC_BY_KEY.energy, 9150.2), "9,150.2");
  assert.equal(formatMetricValue(METRIC_BY_KEY.unit, 111.83), "111.83");
  assert.equal(formatThreshold(METRIC_BY_KEY.energy, 160), "160 kWh");
  assert.equal(formatThreshold(METRIC_BY_KEY.load, 90), "90 %");
});

test("an incomplete grid is rejected with an actionable error", () => {
  const lines = csvText.trim().split(/\r?\n/);
  const truncated = `${lines.slice(0, -1).join("\n")}\n`;
  assert.throws(() => parseCsv(truncated), CsvValidationError);
});

test("a missing required column is rejected", () => {
  const firstLine = csvText.split(/\r?\n/)[0].replace("co2_kg", "carbon");
  const mutated = [firstLine, ...csvText.split(/\r?\n/).slice(1)].join("\n");
  assert.throws(() => parseCsv(mutated), /Missing required columns: co2_kg/);
});

test("rate periods follow the published weekday structure and all-off weekends", () => {
  assert.equal(ratePeriodFor(1, 7), "off");
  assert.equal(ratePeriodFor(1, 8), "mid");
  assert.equal(ratePeriodFor(1, 11), "mid");
  assert.equal(ratePeriodFor(1, 12), "on");
  assert.equal(ratePeriodFor(1, 17), "on");
  assert.equal(ratePeriodFor(1, 18), "mid");
  assert.equal(ratePeriodFor(1, 22), "mid");
  assert.equal(ratePeriodFor(1, 23), "off");
  assert.equal(ratePeriodFor(6, 14), "off");
  assert.equal(ratePeriodFor(7, 12), "off");
  assert.equal(ratePeriodForRow({ day_index: 2, hour: 14 }), "on");
});

test("weekly peak exposure is reproducible for all stores and one focused store", () => {
  const all = summarizePeriods(dataset.rows);
  assert.equal(all.rowCount, 672);
  assert.ok(Math.abs(all.offKwh - 34108.3) < 0.001);
  assert.ok(Math.abs(all.midKwh - 19044.5) < 0.001);
  assert.ok(Math.abs(all.onKwh - 14524.9) < 0.001);
  assert.ok(Math.abs(all.totalKwh - 67677.7) < 0.001);
  assert.equal(formatNumber(all.onSharePct, 1), "21.5");
  assert.ok(
    Math.abs(all.costUsd - (34108.3 * 0.06 + 19044.5 * 0.12 + 14524.9 * 0.24)) < 0.01,
  );
  assert.deepEqual(TOU_RATES_USD_PER_KWH, { off: 0.06, mid: 0.12, on: 0.24 });

  const n1 = summarizePeriodsByStore(dataset.rows, dataset.stores).find(
    (item) => item.storeId === "N1",
  );
  assert.ok(Math.abs(n1.offKwh - 11406.2) < 0.001);
  assert.ok(Math.abs(n1.midKwh - 6400.5) < 0.001);
  assert.ok(Math.abs(n1.onKwh - 4939.7) < 0.001);
  assert.equal(formatNumber(n1.onSharePct, 1), "21.7");
  assert.equal(formatUsd(n1.costUsd), "$2,637.96");
});

test("weekend peak exposure is zero and weekday totals add up", () => {
  const sunday = summarizePeriods(rowsForDay(dataset.rows, "2026-03-08"));
  assert.equal(sunday.onKwh, 0);
  assert.equal(formatNumber(sunday.midKwh, 1), "0.0");
  assert.equal(formatNumber(sunday.offKwh, 1), "9,150.2");
  assert.equal(formatNumber(sunday.onSharePct, 1), "0.0");
  assert.equal(formatNumber(sunday.costUsd, 2), "549.01");

  const monday = summarizePeriods(rowsForDay(dataset.rows, "2026-03-02"));
  assert.equal(formatNumber(monday.totalKwh, 1), "9,670.0");
  assert.equal(formatNumber(monday.onKwh, 1), "2,853.8");
  assert.equal(formatNumber(monday.onSharePct, 1), "29.5");
  assert.equal(formatNumber(monday.costUsd, 2), "1,317.28");
});
