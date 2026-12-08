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
      { label: "Median (days)", detail: "Range across models" },
      { label: "Change from historical (days)" },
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

/** A 365-day year that passes the threshold in at least 50% of years from
 *  `first` to `last` (inclusive, 1-based), and in no years otherwise. */
function year(first: number, last: number): number[] {
  return Array.from({ length: 365 }, (_, i) => (i + 1 >= first && i + 1 <= last ? 60 : 10));
}

const SEASON = {
  globalWarmingLevels: [0.8, 1.5, 2.0, 2.5],
  frequencyPercent: [
    year(182, 226), // Jul 1 – Aug 14, 45 days
    year(166, 236), // Jun 15 – Aug 24, 71 days
    Array.from({ length: 365 }, () => 10), // never in 50% of years
    Array.from({ length: 365 }, () => NaN), // no data
  ],
} as ExtremeHeatSeason;

function cells(...values: string[]) {
  return values.map((value) => ({ value }));
}

describe("buildSeasonTable", () => {
  it("gives each warming level its season dates, length and change in length", () => {
    expect(buildSeasonTable(SEASON).rows).toEqual([
      { globalWarmingLevel: 0.8, cells: cells("Jul 1", "Aug 14", "45", "—") },
      { globalWarmingLevel: 1.5, cells: cells("Jun 15", "Aug 24", "71", "+26") },
      { globalWarmingLevel: 2.0, cells: cells("—", "—", "0", "-45") },
      { globalWarmingLevel: 2.5, cells: cells("—", "—", "—", "—") },
    ]);
  });
});

describe("formatSeasonTableCsv", () => {
  it("writes the on-screen cells with blanks instead of dashes and no plus signs", () => {
    expect(formatSeasonTableCsv(SEASON).split("\n")).toEqual([
      "Global warming level (°C),Period,Season start,Season end,Days in season,Change from historical (days)",
      "0.8,Historical,Jul 1,Aug 14,45,",
      "1.5,Near-future,Jun 15,Aug 24,71,26",
      "2.0,Mid-century,,,0,-45",
      "2.5,Late-century,,,,",
    ]);
  });
});
