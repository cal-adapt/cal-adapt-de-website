import { describe, expect, it } from "vitest";

import type { ExtremeHeatSeries } from "./series";
import { buildSeriesTable, formatSeriesTableCsv, formatSigned } from "./table";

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
