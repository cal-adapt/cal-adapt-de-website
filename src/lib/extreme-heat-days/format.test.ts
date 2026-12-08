import { describe, expect, it } from "vitest";

import {
  COLOR_BY_GLOBAL_WARMING_LEVEL,
  colorForGlobalWarmingLevel,
  formatChartExportFilename,
  formatDaysPerYear,
  formatGlobalWarmingLevel,
  formatGlobalWarmingLevelName,
  formatOrdinal,
  formatSeasonTableSubtitle,
  formatThresholdLabel,
  formatViewSubtitle,
  formatViewTitle,
} from "./format";
import type { ExtremeHeatDaysSelections } from "./options";

const SELECTIONS: ExtremeHeatDaysSelections = {
  climateVariable: "extreme-heat-days",
  threshold: "100F",
  duration: "5",
  spatialAggregation: "ca_counties",
  location: "Sacramento",
};

describe("colorForGlobalWarmingLevel", () => {
  it("returns the mapped color for known warming levels", () => {
    expect(colorForGlobalWarmingLevel(0.8)).toBe(COLOR_BY_GLOBAL_WARMING_LEVEL[0.8]);
    expect(colorForGlobalWarmingLevel(3.0)).toBe(COLOR_BY_GLOBAL_WARMING_LEVEL[3.0]);
  });

  it("falls back to a neutral color for unknown levels", () => {
    expect(colorForGlobalWarmingLevel(99)).toBe("#acb5bd");
  });
});

describe("formatViewTitle", () => {
  it("includes the selected county with its ' County' suffix", () => {
    expect(formatViewTitle(SELECTIONS)).toBe(
      "Extreme Heat Days by Global Warming Level: Sacramento County"
    );
  });

  it("reflects the warm-nights metric label", () => {
    expect(formatViewTitle({ ...SELECTIONS, climateVariable: "warm-nights" })).toBe(
      "Warm Nights by Global Warming Level: Sacramento County"
    );
  });

  it("uses the raw location name for non-county aggregations", () => {
    expect(
      formatViewTitle({
        ...SELECTIONS,
        spatialAggregation: "forecast_zones",
        location: "Greater Bay Area",
      })
    ).toBe("Extreme Heat Days by Global Warming Level: Greater Bay Area");
  });
});

describe("heat wave length title and subtitle", () => {
  const HWL = { ...SELECTIONS, climateVariable: "heat-wave-length" };

  it("titles the chart with the variable name", () => {
    expect(formatViewTitle(HWL)).toBe(
      "Heat Wave Length by Global Warming Level: Sacramento County"
    );
  });

  it("names the length statistic without a duration", () => {
    expect(formatViewSubtitle(HWL)).toBe("Median annual mean length of heat waves above 100°F");
  });
});

describe("formatViewSubtitle", () => {
  it("names the statistic and an absolute threshold", () => {
    expect(formatViewSubtitle(SELECTIONS)).toBe(
      "Median annual count of extreme heat days above 100°F"
    );
  });

  it("names a percentile threshold", () => {
    expect(formatViewSubtitle({ ...SELECTIONS, threshold: "98pctl" })).toBe(
      "Median annual count of extreme heat days above the 98th percentile"
    );
  });

  it("includes the duration for heat wave frequency", () => {
    expect(
      formatViewSubtitle({
        ...SELECTIONS,
        climateVariable: "heat-wave-frequency",
        threshold: "110F",
      })
    ).toBe("Median annual count of 5-day heat waves above 110°F");
  });
});

describe("formatGlobalWarmingLevel", () => {
  it("formats to one decimal place with a °C suffix", () => {
    expect(formatGlobalWarmingLevel(2)).toBe("2.0°C");
    expect(formatGlobalWarmingLevel(1.5)).toBe("1.5°C");
  });
});

describe("formatGlobalWarmingLevelName", () => {
  it("returns the era name for known warming levels", () => {
    expect(formatGlobalWarmingLevelName(0.8)).toBe("Historical");
    expect(formatGlobalWarmingLevelName(3.0)).toBe("End of century");
  });

  it("returns an empty string for unknown levels", () => {
    expect(formatGlobalWarmingLevelName(99)).toBe("");
  });
});

describe("formatDaysPerYear", () => {
  it("rounds to one decimal place", () => {
    expect(formatDaysPerYear(48.33)).toBe("48.3");
    expect(formatDaysPerYear(0)).toBe("0.0");
  });
});

describe("formatThresholdLabel", () => {
  it("maps known threshold values to their display label across metrics", () => {
    expect(formatThresholdLabel("100F")).toBe("100°F");
    expect(formatThresholdLabel("105F")).toBe("105°F");
    expect(formatThresholdLabel("70F")).toBe("70°F");
    expect(formatThresholdLabel("65F")).toBe("65°F");
    expect(formatThresholdLabel("98pctl")).toBe("98th percentile");
    expect(formatThresholdLabel("90pctl")).toBe("90th percentile");
  });

  it("passes through an unknown threshold unchanged", () => {
    expect(formatThresholdLabel("999F")).toBe("999F");
  });
});

describe("formatChartExportFilename", () => {
  it("names the metric, aggregation, location, and threshold", () => {
    expect(formatChartExportFilename({ ...SELECTIONS, location: "San Diego" })).toBe(
      "extreme-heat-days_county_san-diego_100f.png"
    );
  });

  it("uses the selected metric's prefix and a percentile threshold", () => {
    expect(
      formatChartExportFilename({
        ...SELECTIONS,
        climateVariable: "warm-nights",
        threshold: "98pctl",
      })
    ).toBe("warm-nights_county_sacramento_98pctl.png");
  });

  it("includes the duration for metrics that use one", () => {
    expect(
      formatChartExportFilename({
        ...SELECTIONS,
        climateVariable: "heat-wave-frequency",
        threshold: "110F",
      })
    ).toBe("heat-wave-frequency_county_sacramento_110f_5-day.png");
  });

  it("leaves the duration out for heat wave length", () => {
    expect(formatChartExportFilename({ ...SELECTIONS, climateVariable: "heat-wave-length" })).toBe(
      "heat-wave-length_county_sacramento_100f.png"
    );
  });

  it("slugifies non-county aggregations and locations", () => {
    expect(
      formatChartExportFilename({
        ...SELECTIONS,
        spatialAggregation: "forecast_zones",
        location: "SDG&E",
      })
    ).toBe("extreme-heat-days_electricity-forecast-zones_sdg-e_100f.png");
  });

  it("falls back to 'unknown' when the location slug is empty", () => {
    expect(formatChartExportFilename({ ...SELECTIONS, location: "" })).toBe(
      "extreme-heat-days_county_unknown_100f.png"
    );
  });
});

describe("formatViewTitle for heat wave frequency", () => {
  it("leaves the duration to the subtitle", () => {
    expect(
      formatViewTitle({
        ...SELECTIONS,
        climateVariable: "heat-wave-frequency",
        threshold: "110F",
        duration: "5",
        location: "Imperial",
      })
    ).toBe("Heat Wave Frequency by Global Warming Level: Imperial County");
  });
});

describe("formatSeasonTableSubtitle", () => {
  const EHS = { ...SELECTIONS, climateVariable: "extreme-heat-season", threshold: "90F" };

  it("names the threshold and the 50% cutoff", () => {
    expect(formatSeasonTableSubtitle(EHS)).toBe(
      "Days above 90°F in at least 50% of years. Days in the season don't have to be consecutive."
    );
  });

  it("names a percentile threshold", () => {
    expect(formatSeasonTableSubtitle({ ...EHS, threshold: "98pctl" })).toBe(
      "Days above the 98th percentile in at least 50% of years. Days in the season don't have to be consecutive."
    );
  });
});

describe("formatOrdinal", () => {
  it("uses st, nd and rd where English does", () => {
    expect([90, 91, 92, 93, 94, 99].map(formatOrdinal)).toEqual([
      "90th",
      "91st",
      "92nd",
      "93rd",
      "94th",
      "99th",
    ]);
  });

  it("uses th for the teens", () => {
    expect([11, 12, 13, 111, 112].map(formatOrdinal)).toEqual([
      "11th",
      "12th",
      "13th",
      "111th",
      "112th",
    ]);
  });
});
