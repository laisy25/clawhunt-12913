#!/usr/bin/env node
/**
 * 北屿港冷链园区 · 合成运行数据生成器
 * 用途：为 #12913 题目生成可重复的输入数据；不是真实生产数据。
 * 运行：node inputs/tools/generate-data.mjs
 * 输出：inputs/data/cold_chain_energy.csv
 */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUTPUT = resolve(__dirname, "../data/cold_chain_energy.csv");
const SEED = 12913;
const GRID_FACTOR = 0.571; // kgCO2e / kWh，仅用于本合成数据集

const stores = [
  { id: "N1", name: "北区急冻一库", base: 70, rated: 210, tempFactor: 2.0, rate: 40, tBase: 1.50 },
  { id: "N2", name: "北区冷藏二库", base: 46, rated: 130, tempFactor: 1.25, rate: 26, tBase: 1.10 },
  { id: "S1", name: "南区急冻一库", base: 64, rated: 195, tempFactor: 1.9, rate: 37, tBase: 1.40 },
  { id: "S2", name: "南区冷藏二库", base: 43, rated: 115, tempFactor: 1.15, rate: 24, tBase: 1.00 },
];

const dates = [
  { date: "2026-03-02", index: 1, weekday: "周一", ambientOffset: 0.0, dayFactor: 1.00 },
  { date: "2026-03-03", index: 2, weekday: "周二", ambientOffset: 1.2, dayFactor: 1.02 },
  { date: "2026-03-04", index: 3, weekday: "周三", ambientOffset: 2.8, dayFactor: 1.04 },
  { date: "2026-03-05", index: 4, weekday: "周四", ambientOffset: 1.9, dayFactor: 1.00 },
  { date: "2026-03-06", index: 5, weekday: "周五", ambientOffset: 0.4, dayFactor: 0.98 },
  { date: "2026-03-07", index: 6, weekday: "周六", ambientOffset: -0.6, dayFactor: 0.93 },
  { date: "2026-03-08", index: 7, weekday: "周日", ambientOffset: -1.4, dayFactor: 0.90 },
];

// 工作日/周末的理货节奏。夜间仍有基础负荷，因此小时单耗会高于白天。
const hourlyThroughput = [
  0.78, 0.76, 0.74, 0.76, 0.80, 0.86, 0.95, 1.10,
  1.28, 1.40, 1.48, 1.36, 1.18, 1.26, 1.44, 1.42,
  1.32, 1.18, 1.06, 0.98, 0.92, 0.88, 0.84, 0.80,
];

// 明确记录四个注入事件，供任务维护与复核使用。解题者不需要知道位置。
const injectedEvents = [
  { date: "2026-03-04", store: "N1", hour: 14, multiplier: 1.38, label: "冷凝器效率下降" },
  { date: "2026-03-05", store: "S1", hour: 3, multiplier: 1.42, label: "夜间化霜周期异常" },
  { date: "2026-03-07", store: "N2", hour: 16, multiplier: 1.45, label: "库门长时间开启" },
  { date: "2026-03-08", store: "S2", hour: 11, multiplier: 1.50, label: "回气温度偏高" },
];

function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(SEED);

function ambientAt(day, hour) {
  const diurnal = 6.4 * Math.sin(((hour - 8) / 24) * Math.PI * 2);
  const noise = (rand() - 0.5) * 1.0;
  return 18.2 + day.ambientOffset + diurnal + noise;
}

function throughputAt(store, day, hour) {
  const rhythm = hourlyThroughput[hour] * store.tBase * day.dayFactor;
  const noise = 1 + (rand() - 0.5) * 0.08;
  return Math.max(0.15, rhythm * noise);
}

function energyAt(store, day, hour, ambient, throughput) {
  const utilization = Math.min(1.25, throughput / (store.tBase * 1.35));
  const base = store.base * (0.88 + 0.12 * utilization);
  const movement = throughput * store.rate;
  const cooling = Math.max(0, ambient - 18) * store.tempFactor;
  const operation = hour >= 22 || hour <= 5 ? -2.2 : 0;
  const noise = 1 + (rand() - 0.5) * 0.055;
  let value = (base + movement + cooling + operation) * noise;
  const event = injectedEvents.find(
    (e) => e.date === day.date && e.store === store.id && e.hour === hour,
  );
  if (event) value *= event.multiplier;
  return Math.max(40, value);
}

const rows = [];
for (const day of dates) {
  for (const store of stores) {
    for (let hour = 0; hour < 24; hour += 1) {
      const ambient = ambientAt(day, hour);
      const throughput = throughputAt(store, day, hour);
      const energy = energyAt(store, day, hour, ambient, throughput);
      const loadPct = (energy / store.rated) * 100;
      rows.push({
        date: day.date,
        day_index: day.index,
        weekday: day.weekday,
        store_id: store.id,
        store_name: store.name,
        hour,
        energy_kwh: energy.toFixed(1),
        throughput_t: throughput.toFixed(2),
        unit_energy_kwh_per_t: (energy / throughput).toFixed(2),
        load_pct: loadPct.toFixed(1),
        ambient_c: ambient.toFixed(1),
        co2_kg: (energy * GRID_FACTOR).toFixed(1),
      });
    }
  }
}

const headers = [
  "date",
  "day_index",
  "weekday",
  "store_id",
  "store_name",
  "hour",
  "energy_kwh",
  "throughput_t",
  "unit_energy_kwh_per_t",
  "load_pct",
  "ambient_c",
  "co2_kg",
];
const lines = [headers.join(",")];
for (const row of rows) lines.push(headers.map((h) => row[h]).join(","));
writeFileSync(OUTPUT, `${lines.join("\n")}\n`, "utf8");

const max = (key) => Math.max(...rows.map((r) => Number(r[key])));
const mean = (key) => rows.reduce((sum, r) => sum + Number(r[key]), 0) / rows.length;
console.log(
  JSON.stringify(
    {
      file: OUTPUT,
      rows: rows.length,
      stores: stores.length,
      days: dates.length,
      hours: 24,
      seed: SEED,
      maxima: {
        energy_kwh: max("energy_kwh"),
        unit_energy_kwh_per_t: max("unit_energy_kwh_per_t"),
        load_pct: max("load_pct"),
      },
      means: {
        energy_kwh: mean("energy_kwh").toFixed(2),
        unit_energy_kwh_per_t: mean("unit_energy_kwh_per_t").toFixed(2),
        load_pct: mean("load_pct").toFixed(2),
      },
      events: injectedEvents,
    },
    null,
    2,
  ),
);
