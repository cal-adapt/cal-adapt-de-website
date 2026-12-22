import { describe, expect, it } from "vitest";

import type { ExtremeHeatSeason } from "./season";
import type { ExtremeHeatSeries } from "./series";
import {
  buildSeasonTable,
  buildSeriesTable,
  formatSeasonTableCsv,
  formatSeriesTableCsv,
  formatSigned,
} from "./table";

describe("formatSigned", () => {
  it("signs increases and decreases, rounded to whole numbers", () => {
    expect(formatSigned(2.46)).toBe("+2");
    expect(formatSigned(-13.6)).toBe("-14");
  });

  it("rounds halves away from zero", () => {
    expect(formatSigned(2.5)).toBe("+3");
    expect(formatSigned(-2.5)).toBe("-3");
  });

  it("shows no sign when the value rounds to zero", () => {
    expect(formatSigned(0.4)).toBe("0");
    expect(formatSigned(-0.4)).toBe("0");
  });

  it("shows a dash for missing values", () => {
    expect(formatSigned(NaN)).toBe("—");
  });
});

const SERIES = {
  globalWarmingLevels: [0.8, 1.5, 2.0],
  median: [34.31, 47.54, NaN],
  p10: [33.1, 45.6, NaN],
  p90: [40.1, 52.2, 60.0],
} as ExtremeHeatSeries;

describe("buildSeriesTable", () => {
  it("gives each warming level its median, range and change, which adds up as rounded", () => {
    const table = buildSeriesTable(SERIES, { unit: "days", rangeAcross: "models" });
    expect(table.measures).toEqual([
      { label: "Median (# of days)", detail: "Range across models\n[10th, 90th percentile]" },
      { label: "Change from historical (# of days)" },
    ]);
    expect(table.rows).toEqual([
      {
        globalWarmingLevel: 0.8,
        cells: [{ value: "34", detail: "[33, 40]" }, { value: "—" }],
      },
      {
        globalWarmingLevel: 1.5,
        cells: [{ value: "48", detail: "[46, 52]" }, { value: "+14" }],
      },
      { globalWarmingLevel: 2.0, cells: [{ value: "—", detail: undefined }, { value: "—" }] },
    ]);
  });
});

describe("formatSeriesTableCsv", () => {
  it("writes one row per warming level, rounded, with blanks for missing values", () => {
    expect(
      formatSeriesTableCsv(SERIES, { unit: "days", rangeAcross: "models" }).split("\n")
    ).toEqual([
      "Global warming level (°C),Period,Median (days),Change from historical (days),10th percentile across models (days),90th percentile across models (days)",
      "0.8,Historical,34.3,,33.1,40.1",
      "1.5,Near-future,47.5,13.2,45.6,52.2",
      "2.0,Mid-century,,,,60.0",
    ]);
  });
});

/** A 365-day year that passes the threshold in `percent` of years from day
 *  `first` to `last` (inclusive, 1-based), and in no years otherwise. */
function year(first: number, last: number, percent: number): number[] {
  return Array.from({ length: 365 }, (_, i) => (i + 1 >= first && i + 1 <= last ? percent : 0));
}

const NEAR_FUTURE = year(152, 243, 50); // Jun 1 – Aug 31
NEAR_FUTURE[299] = 40; // Oct 27: 0.4 days, which rounds to 0

const SEASON = {
  globalWarmingLevels: [0.8, 1.5, 2.0],
  frequencyPercent: [
    year(182, 212, 50), // all of July in half of years: 15.5 days
    NEAR_FUTURE,
    Array.from({ length: 365 }, () => NaN), // no data
  ],
} as ExtremeHeatSeason;

function cells(...values: string[]) {
  return values.map((value) => ({ value }));
}

describe("buildSeasonTable", () => {
  it("shows the rounded days in every month, shaded by the largest month, and a total that adds up", () => {
    const table = buildSeasonTable(SEASON);
    expect(table.measures.map((m) => m.label)).toEqual([
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
      "Total (# of days per year)",
      "Change from historical (# of days per year)",
    ]);
    const zeros = (n: number) => Array(n).fill({ value: "0", shade: 0 });
    const days = (n: number) => ({ value: String(n), shade: n / 16 });
    expect(table.rows).toEqual([
      {
        globalWarmingLevel: 0.8,
        cells: [...zeros(6), days(16), ...zeros(5), ...cells("16", "—")],
      },
      {
        globalWarmingLevel: 1.5,
        cells: [...zeros(5), days(15), days(16), days(16), ...zeros(4), ...cells("47", "+31")],
      },
      { globalWarmingLevel: 2.0, cells: cells(...Array<string>(14).fill("—")) },
    ]);
  });
});

describe("formatSeasonTableCsv", () => {
  it("writes every month to one decimal, with the total and its change", () => {
    expect(formatSeasonTableCsv(SEASON).split("\n")).toEqual([
      "Global warming level (°C),Period,Jan (days),Feb (days),Mar (days),Apr (days),May (days),Jun (days),Jul (days),Aug (days),Sep (days),Oct (days),Nov (days),Dec (days),Total (days per year),Change from historical (days per year)",
      "0.8,Historical,0.0,0.0,0.0,0.0,0.0,0.0,15.5,0.0,0.0,0.0,0.0,0.0,15.5,",
      "1.5,Near-future,0.0,0.0,0.0,0.0,0.0,15.0,15.5,15.5,0.0,0.4,0.0,0.0,46.4,30.9",
      "2.0,Mid-century" + ",".repeat(14),
    ]);
  });
});
