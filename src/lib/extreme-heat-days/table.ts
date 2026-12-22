// The table view for per-warming-level series (the bar chart variables): one
// entry per level, with the median, its 10th to 90th percentile range below it,
// and the median's change from the first (historical) level. Units live in the
// measure labels, so cells are plain numbers, and numbers are whole. The page
// shows the levels as columns; the CSV keeps one row per level.

import { csvFormatRows } from "d3";

import { formatGlobalWarmingLevelName } from "./format";
import { getHeatMetric } from "./options";
import type { ExtremeHeatSeries } from "./series";

/** What a table row shows, e.g. the median. */
export interface HeatTableMeasure {
  label: string;
  /** Secondary line under the label, describing each cell's `detail`. */
  detail?: string;
}

export interface HeatTableCell {
  value: string;
  /** Secondary line under the value, e.g. the median's percentile range. */
  detail?: string;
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

export function buildHeatTable(series: ExtremeHeatSeries, climateVariable: string): HeatTable {
  return buildSeriesTable(series, seriesLabelsFor(climateVariable));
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
export function formatHeatTableCsv(series: ExtremeHeatSeries, climateVariable: string): string {
  return formatSeriesTableCsv(series, seriesLabelsFor(climateVariable));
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
