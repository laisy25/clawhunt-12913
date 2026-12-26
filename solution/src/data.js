/**
 * Pure data and view-model helpers.
 * Keeping this module free of DOM / Three.js lets the public task be checked
 * with Node's built-in test runner against the exact CSV input.
 */

export const METRICS = [
  {
    key: "energy",
    label: "用电量",
    column: "energy_kwh",
    unit: "kWh",
    decimals: 1,
    domainMax: 250,
    threshold: {
      min: 80,
      max: 250,
      step: 5,
      default: 160,
      decimals: 0,
      unit: "kWh",
    },
  },
  {
    key: "unit",
    label: "小时单耗",
    column: "unit_energy_kwh_per_t",
    unit: "kWh/t",
    decimals: 2,
    domainMax: 135,
    threshold: {
      min: 60,
      max: 135,
      step: 5,
      default: 100,
      decimals: 0,
      unit: "kWh/t",
    },
  },
  {
    key: "load",
    label: "冷机负载率",
    column: "load_pct",
    unit: "%",
    decimals: 1,
    domainMax: 120,
    threshold: {
      min: 50,
      max: 120,
      step: 1,
      default: 90,
      decimals: 0,
      unit: "%",
    },
  },
];

export const METRIC_BY_KEY = Object.fromEntries(METRICS.map((metric) => [metric.key, metric]));

/**
 * The rate-window idea is grounded in the public Lineage Logistics 2019
 * Better Buildings Summit case: weekdays have off/mid/on windows; weekends
 * (and holidays) are off-peak all day. The dollar rates below are an
 * explicitly illustrative local assumption, not the source's real tariff.
 */
export const RATE_PERIODS = {
  off: { key: "off", label: "谷", color: "#4f7a70" },
  mid: { key: "mid", label: "平", color: "#b18a55" },
  on: { key: "on", label: "峰", color: "#cf607b" },
};

export const TOU_RATES_USD_PER_KWH = Object.freeze({
  off: 0.06,
  mid: 0.12,
  on: 0.24,
});

/**
 * Classify an hour bucket using the source's example weekday schedule.
 * 23:00-08:00 off; 08:00-12:00 and 18:00-23:00 mid; 12:00-18:00 on.
 * The source's weekend/holiday rule is represented by day_index >= 6.
 */
export function ratePeriodFor(dayIndex, hour) {
  if (dayIndex >= 6) return "off";
  if (hour >= 12 && hour < 18) return "on";
  if (hour >= 8 && hour < 12) return "mid";
  if (hour >= 18 && hour < 23) return "mid";
  return "off";
}

export function ratePeriodForRow(row) {
  return ratePeriodFor(row.day_index, row.hour);
}

/**
 * Observational time-of-use energy summary. It never treats hourly kWh as
 * instantaneous demand and never applies the source's demand charges.
 */
export function summarizePeriods(rows) {
  let offKwh = 0;
  let midKwh = 0;
  let onKwh = 0;
  let costUsd = 0;
  for (const row of rows) {
    const period = ratePeriodForRow(row);
    const energy = row.energy_kwh;
    if (period === "on") onKwh += energy;
    else if (period === "mid") midKwh += energy;
    else offKwh += energy;
    costUsd += energy * TOU_RATES_USD_PER_KWH[period];
  }
  const totalKwh = offKwh + midKwh + onKwh;
  return {
    rowCount: rows.length,
    offKwh,
    midKwh,
    onKwh,
    totalKwh,
    onSharePct: totalKwh > 0 ? (onKwh / totalKwh) * 100 : 0,
    costUsd,
  };
}

export function summarizePeriodsByStore(rows, stores) {
  return stores
    .map((store) => {
      const storeRows = rows.filter((row) => row.store_id === store.id);
      if (!storeRows.length) return null;
      return {
        storeId: store.id,
        storeName: store.name,
        ...summarizePeriods(storeRows),
      };
    })
    .filter(Boolean);
}

export const REQUIRED_COLUMNS = [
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

const NUMERIC_COLUMNS = new Set([
  "day_index",
  "hour",
  "energy_kwh",
  "throughput_t",
  "unit_energy_kwh_per_t",
  "load_pct",
  "ambient_c",
  "co2_kg",
]);

export class CsvValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = "CsvValidationError";
  }
}

function parseCsvLine(line) {
  const fields = [];
  let value = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        value += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === "," && !inQuotes) {
      fields.push(value);
      value = "";
    } else {
      value += char;
    }
  }
  if (inQuotes) throw new CsvValidationError("CSV contains an unterminated quoted field.");
  fields.push(value);
  return fields;
}

/**
 * Parse the task's CSV and assert that it is a complete store x day x hour grid.
 * @param {string} csvText
 */
export function parseCsv(csvText) {
  if (typeof csvText !== "string" || !csvText.trim()) {
    throw new CsvValidationError("CSV input is empty.");
  }
  const lines = csvText.replace(/^\uFEFF/, "").trimEnd().split(/\r?\n/);
  const header = parseCsvLine(lines[0]).map((name) => name.trim());
  const missing = REQUIRED_COLUMNS.filter((column) => !header.includes(column));
  if (missing.length) {
    throw new CsvValidationError(`Missing required columns: ${missing.join(", ")}`);
  }
  if (new Set(header).size !== header.length) {
    throw new CsvValidationError("CSV header contains duplicate column names.");
  }

  const rows = [];
  for (let lineIndex = 1; lineIndex < lines.length; lineIndex += 1) {
    const cells = parseCsvLine(lines[lineIndex]);
    if (cells.length !== header.length) {
      throw new CsvValidationError(
        `Line ${lineIndex + 1} has ${cells.length} fields; expected ${header.length}.`,
      );
    }
    const row = {};
    header.forEach((column, index) => {
      const raw = cells[index].trim();
      if (NUMERIC_COLUMNS.has(column)) {
        const numeric = Number(raw);
        if (!Number.isFinite(numeric)) {
          throw new CsvValidationError(
            `Line ${lineIndex + 1}: ${column} must be a finite number, got "${raw}".`,
          );
        }
        row[column] = numeric;
      } else {
        row[column] = raw;
      }
    });
    rows.push(row);
  }

  if (!rows.length) throw new CsvValidationError("CSV has a header but no data rows.");

  const dayMap = new Map();
  const storeMap = new Map();
  const hourSet = new Set();
  const seen = new Set();

  for (const row of rows) {
    if (!Number.isInteger(row.day_index) || !Number.isInteger(row.hour)) {
      throw new CsvValidationError("day_index and hour must be integers.");
    }
    if (row.hour < 0 || row.hour > 23) {
      throw new CsvValidationError(`hour must be in 0..23, got ${row.hour}.`);
    }
    dayMap.set(row.date, {
      date: row.date,
      dayIndex: row.day_index,
      weekday: row.weekday,
    });
    storeMap.set(row.store_id, {
      id: row.store_id,
      name: row.store_name,
    });
    hourSet.add(row.hour);

    const uniqueKey = `${row.date}|${row.store_id}|${row.hour}`;
    if (seen.has(uniqueKey)) {
      throw new CsvValidationError(`Duplicate row for ${uniqueKey}.`);
    }
    seen.add(uniqueKey);
  }

  const dates = [...dayMap.values()].sort((a, b) => a.dayIndex - b.dayIndex);
  const stores = [...storeMap.values()];
  const hours = [...hourSet].sort((a, b) => a - b);

  if (hours.length !== 24) {
    throw new CsvValidationError(`Expected 24 hours, found ${hours.length}.`);
  }
  const expectedCount = dates.length * stores.length * 24;
  if (rows.length !== expectedCount) {
    throw new CsvValidationError(
      `Incomplete grid: ${rows.length} rows, expected ${expectedCount} ` +
        `(${dates.length} days x ${stores.length} stores x 24 hours).`,
    );
  }
  for (const day of dates) {
    for (const store of stores) {
      for (const hour of hours) {
        const key = `${day.date}|${store.id}|${hour}`;
        if (!seen.has(key)) {
          throw new CsvValidationError(`Grid cell is missing: ${key}.`);
        }
      }
    }
  }

  const storeOrder = new Map(stores.map((store, index) => [store.id, index]));
  const dateOrder = new Map(dates.map((day, index) => [day.date, index]));
  rows.sort(
    (a, b) =>
      dateOrder.get(a.date) - dateOrder.get(b.date) ||
      storeOrder.get(a.store_id) - storeOrder.get(b.store_id) ||
      a.hour - b.hour,
  );

  return { rows, dates, stores, hours };
}

export function valueFor(row, metric) {
  const metricConfig = typeof metric === "string" ? METRIC_BY_KEY[metric] : metric;
  if (!metricConfig) throw new Error(`Unknown metric: ${metric}`);
  return row[metricConfig.column];
}

export function rowsForDay(rows, date) {
  return rows.filter((row) => row.date === date);
}

/**
 * Summary values for the current day, scope and metric.
 * Peak ties resolve to the first row in (store order, hour) order.
 */
export function summarize(rows, metric, threshold) {
  const metricConfig = typeof metric === "string" ? METRIC_BY_KEY[metric] : metric;
  if (!metricConfig) throw new Error(`Unknown metric: ${metric}`);
  let totalEnergy = 0;
  let totalCo2 = 0;
  let exceedCount = 0;
  let peak = null;
  for (const row of rows) {
    const value = row[metricConfig.column];
    totalEnergy += row.energy_kwh;
    totalCo2 += row.co2_kg;
    if (value > threshold) exceedCount += 1;
    if (!peak || value > peak.value) peak = { row, value };
  }
  return {
    rowCount: rows.length,
    totalEnergy,
    totalCo2,
    exceedCount,
    peak,
  };
}

const formatters = new Map();
export function formatNumber(value, decimals = 1) {
  if (!formatters.has(decimals)) {
    formatters.set(
      decimals,
      new Intl.NumberFormat("zh-CN", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }),
    );
  }
  return formatters.get(decimals).format(value);
}

export function formatMetricValue(metric, value) {
  return formatNumber(value, metric.decimals);
}

export function formatUsd(value) {
  return `$${formatNumber(value, 2)}`;
}

export function formatThreshold(metric, value) {
  return `${formatNumber(value, metric.threshold.decimals)} ${metric.threshold.unit}`;
}

export function formatDayLabel(day) {
  const month = day.date.slice(5, 7);
  const dayOfMonth = day.date.slice(8, 10);
  return `${month}·${dayOfMonth}`;
}

export function focusRows(rows, storeId) {
  if (!storeId) return rows;
  return rows.filter((row) => row.store_id === storeId);
}

export function assertFiniteSummary(summary) {
  if (!summary || !summary.peak) throw new Error("No rows available for the current view.");
  return true;
}
