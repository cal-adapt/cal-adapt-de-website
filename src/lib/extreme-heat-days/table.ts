// The table view: one entry per global warming level, each with a cell per
// measure, where the measures depend on the variable. Per-level series (bar
// chart) show the median, with its 10th to 90th percentile range below it, and
// the median's change from the first (historical) level. Extreme Heat Season
// (heatmap) shows the average days above the threshold in each month, with the
// yearly total. Units live in the measure labels, so cells are plain numbers,
// and numbers are whole. The page shows the levels as columns; the CSV keeps
// one row per level.

import { csvFormatRows } from "d3";

import type { HeatChartData } from "./chart-data";
import { formatGlobalWarmingLevelName, MONTHS } from "./format";
import { getHeatMetric } from "./options";
import type { ExtremeHeatSeason } from "./season";
import type { ExtremeHeatSeries } from "./series";

/** What a table row shows, e.g. the median or the season start. */
export interface HeatTableMeasure {
  label: string;
  /** Secondary line under the label, describing each cell's `detail`. */
  detail?: string;
}

export interface HeatTableCell {
  value: string;
  /** Secondary line under the value, e.g. the median's percentile range. */
  detail?: string;
  /** 0-1, how strongly to shade the cell, relative to the table's largest value. */
  shade?: number;
}

export interface HeatTableRow {
  globalWarmingLevel: number;
  /** One cell per measure. */
  cells: HeatTableCell[];
}

export interface HeatTable {
  measures: HeatTableMeasure[];
  rows: HeatTableRow[];
}

const NO_VALUE = "—";

/** Round to a whole number, halves away from zero: 34.5 → 35, -2.5 → -3. */
function roundWhole(value: number): number {
  return Math.sign(value) * Math.round(Math.abs(value));
}

function formatWhole(value: number): string {
  return Number.isFinite(value) ? String(roundWhole(value)) : NO_VALUE;
}

/** e.g. 2.5 → "+3", -0.4 → "0", -13.6 → "-14"; a value that rounds to zero has no sign. */
export function formatSigned(value: number): string {
  if (!Number.isFinite(value)) return NO_VALUE;
  const rounded = roundWhole(value);
  if (rounded > 0) return `+${rounded}`;
  return rounded < 0 ? String(rounded) : "0";
}

/** Labels for a per-level series table, e.g. unit "nights" and range across "models". */
interface SeriesLabels {
  unit: string;
  rangeAcross: string;
}

function seriesLabelsFor(climateVariable: string): SeriesLabels {
  const metric = getHeatMetric(climateVariable);
  if (metric.chartKind !== "bar") {
    throw new Error(`"${metric.value}" is not a per-warming-level series`);
  }
  return { unit: metric.valueUnit, rangeAcross: metric.rangeAcross };
}

export function buildHeatTable(data: HeatChartData, climateVariable: string): HeatTable {
  return data.kind === "bar"
    ? buildSeriesTable(data.series, seriesLabelsFor(climateVariable))
    : buildSeasonTable(data.season);
}

export function buildSeriesTable(
  series: ExtremeHeatSeries,
  { unit, rangeAcross }: SeriesLabels
): HeatTable {
  // The change is taken between the rounded medians, so each row adds up as
  // shown (34 → 48 reads +14, not the exact +13.2's "+13").
  const roundedMedian = series.median.map(roundWhole);
  return {
    measures: [
      {
        label: `Median (# of ${unit})`,
        detail: `Range across ${rangeAcross}\n[10th, 90th percentile]`,
      },
      { label: `Change from historical (# of ${unit})` },
    ],
    rows: series.globalWarmingLevels.map((globalWarmingLevel, i) => {
      const p10 = series.p10[i];
      const p90 = series.p90[i];
      const hasRange = Number.isFinite(p10) && Number.isFinite(p90);
      return {
        globalWarmingLevel,
        cells: [
          {
            value: formatWhole(roundedMedian[i]),
            detail: hasRange ? `[${formatWhole(p10)}, ${formatWhole(p90)}]` : undefined,
          },
          {
            value: i === 0 ? NO_VALUE : formatSigned(roundedMedian[i] - roundedMedian[0]),
          },
        ],
      };
    }),
  };
}

/** Average days above the threshold in each month, or null when the level has
 *  no data. A day above the threshold in 30% of years adds 0.3 days. */
function daysPerMonth(frequencyPercent: readonly number[]): number[] | null {
  if (!frequencyPercent.some(Number.isFinite)) return null;
  let day = 0;
  return MONTHS.map((month) => {
    let total = 0;
    for (let i = 0; i < month.days; i++, day++) {
      const value = frequencyPercent[day];
      if (Number.isFinite(value)) total += value / 100;
    }
    return total;
  });
}

/** Extreme Heat Season as the average days above the threshold in each month,
 *  all twelve, so every table has the same rows. Month cells are shaded by
 *  their share of the table's largest month, like a small heat map. The total adds up the rounded
 *  months, so each column adds up as shown. */
export function buildSeasonTable(season: ExtremeHeatSeason): HeatTable {
  const roundedMonths = season.globalWarmingLevels.map((_, i) =>
    daysPerMonth(season.frequencyPercent[i] ?? [])?.map(roundWhole)
  );
  const totals = roundedMonths.map((months) => months?.reduce((sum, days) => sum + days, 0));
  const baseline = totals[0];
  const maxMonth = Math.max(0, ...roundedMonths.flatMap((months) => months ?? []));
  return {
    measures: [
      ...MONTHS.map((month) => ({ label: month.name })),
      { label: "Total (# of days per year)" },
      { label: "Change from historical (# of days per year)" },
    ],
    rows: season.globalWarmingLevels.map((globalWarmingLevel, i) => {
      const months = roundedMonths[i];
      const total = totals[i];
      return {
        globalWarmingLevel,
        cells: [
          ...MONTHS.map((_, m) =>
            months
              ? { value: String(months[m]), shade: maxMonth > 0 ? months[m] / maxMonth : 0 }
              : { value: NO_VALUE }
          ),
          { value: total === undefined ? NO_VALUE : String(total) },
          {
            value:
              i === 0 || total === undefined || baseline === undefined
                ? NO_VALUE
                : formatSigned(total - baseline),
          },
        ],
      };
    }),
  };
}

/** A spreadsheet-friendly number: one decimal, empty when missing. */
function csvNumber(value: number): string {
  return Number.isFinite(value) ? value.toFixed(1) : "";
}

const CSV_LEVEL_HEADER = ["Global warming level (°C)", "Period"];

/** The two columns every table CSV starts with. */
function csvLevelCells(level: number): string[] {
  return [level.toFixed(1), formatGlobalWarmingLevelName(level)];
}

/** The table as a CSV, as shown on screen. */
export function formatHeatTableCsv(data: HeatChartData, climateVariable: string): string {
  return data.kind === "bar"
    ? formatSeriesTableCsv(data.series, seriesLabelsFor(climateVariable))
    : formatSeasonTableCsv(data.season);
}

/** Series CSV: the range is split into its 10th and 90th percentile columns
 *  so each cell is one number. */
export function formatSeriesTableCsv(
  series: ExtremeHeatSeries,
  { unit, rangeAcross }: SeriesLabels
): string {
  const baseline = series.median[0];
  const header = [
    ...CSV_LEVEL_HEADER,
    `Median (${unit})`,
    `Change from historical (${unit})`,
    `10th percentile across ${rangeAcross} (${unit})`,
    `90th percentile across ${rangeAcross} (${unit})`,
  ];
  const rows = series.globalWarmingLevels.map((level, i) => [
    ...csvLevelCells(level),
    csvNumber(series.median[i]),
    i === 0 ? "" : csvNumber(series.median[i] - baseline),
    csvNumber(series.p10[i]),
    csvNumber(series.p90[i]),
  ]);
  return csvFormatRows([header, ...rows]);
}

/** Season CSV: average days above the threshold in every month, one decimal,
 *  with the yearly total and its change from historical. */
export function formatSeasonTableCsv(season: ExtremeHeatSeason): string {
  const header = [
    ...CSV_LEVEL_HEADER,
    ...MONTHS.map((month) => `${month.name} (days)`),
    "Total (days per year)",
    "Change from historical (days per year)",
  ];
  const totals = season.globalWarmingLevels.map((_, i) => {
    const months = daysPerMonth(season.frequencyPercent[i] ?? []);
    return months ? months.reduce((sum, days) => sum + days, 0) : NaN;
  });
  const rows = season.globalWarmingLevels.map((level, i) => {
    const months = daysPerMonth(season.frequencyPercent[i] ?? []);
    return [
      ...csvLevelCells(level),
      ...MONTHS.map((_, m) => (months ? csvNumber(months[m]) : "")),
      csvNumber(totals[i]),
      i === 0 ? "" : csvNumber(totals[i] - totals[0]),
    ];
  });
  return csvFormatRows([header, ...rows]);
}
