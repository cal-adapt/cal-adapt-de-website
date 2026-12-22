import { describe, expect, it } from "vitest";

import {
  CLIMATE_VARIABLE_OPTIONS,
  CLIMATE_VARIABLE_SELECT_OPTIONS,
  DEFAULT_SELECTIONS,
  defaultThresholdForKind,
  EH_METRICS_STAC_COLLECTION_ID,
  EHS_METRICS_STAC_COLLECTION_ID,
  getHeatMetric,
  hasTableView,
  HEAT_METRICS,
  HWL_METRICS_STAC_COLLECTION_ID,
  isAllowedThreshold,
  parseThresholdNumber,
  resolveSelections,
  thresholdKindFor,
  thresholdTokenFor,
  thresholdValuesFor,
} from "./options";

/** First and last value, e.g. a slider's min/max. */
function rangeOf(values: readonly number[]): [number, number] {
  return [values[0], values[values.length - 1]];
}

describe("resolveSelections", () => {
  it("fills unspecified fields from the tool defaults", () => {
    expect(resolveSelections({ location: "Imperial", threshold: "100F" })).toEqual({
      ...DEFAULT_SELECTIONS,
      location: "Imperial",
      threshold: "100F",
    });
  });

  it("uses the metric's own default threshold when only the metric is set", () => {
    expect(resolveSelections({ climateVariable: "warm-nights" }).threshold).toBe("70F");
  });

  it("rejects values the tool does not offer", () => {
    expect(() => resolveSelections({ location: "Imperal" })).toThrow(/Imperal/);
    expect(() => resolveSelections({ threshold: "200F" })).toThrow(/200F/);
    expect(() => resolveSelections({ climateVariable: "humidity" })).toThrow(/humidity/);
    expect(() => resolveSelections({ duration: "30" })).toThrow(/30/);
    expect(() => resolveSelections({ spatialAggregation: "zip_codes" })).toThrow(/zip_codes/);
  });
});

describe("threshold helpers", () => {
  it("classifies F tokens as absolute and pctl tokens as relative", () => {
    expect(thresholdKindFor("100F")).toBe("absolute");
    expect(thresholdKindFor("98pctl")).toBe("relative");
  });

  it("parses the numeric part of a threshold token", () => {
    expect(parseThresholdNumber("100F")).toBe(100);
    expect(parseThresholdNumber("98pctl")).toBe(98);
    expect(parseThresholdNumber("nope")).toBeNull();
  });

  it("builds tokens and rejects values outside the metric's allowed ranges", () => {
    expect(thresholdTokenFor("absolute", 100)).toBe("100F");
    expect(thresholdTokenFor("relative", 98)).toBe("98pctl");
    expect(isAllowedThreshold("80F", "extreme-heat-days")).toBe(true);
    expect(isAllowedThreshold("135F", "extreme-heat-days")).toBe(true);
    expect(isAllowedThreshold("79F", "extreme-heat-days")).toBe(false);
    expect(isAllowedThreshold("70F", "extreme-heat-days")).toBe(false);
    expect(isAllowedThreshold("136F", "extreme-heat-days")).toBe(false);
    expect(isAllowedThreshold("65F", "warm-nights")).toBe(true);
    expect(isAllowedThreshold("70F", "warm-nights")).toBe(true);
    expect(isAllowedThreshold("64F", "warm-nights")).toBe(false);
    expect(isAllowedThreshold("90pctl", "extreme-heat-days")).toBe(true);
    expect(isAllowedThreshold("99pctl", "warm-nights")).toBe(true);
    expect(isAllowedThreshold("89pctl", "extreme-heat-days")).toBe(false);
    expect(isAllowedThreshold("100pctl", "warm-nights")).toBe(false);
  });

  it("exposes absolute ranges per metric and a shared relative range", () => {
    expect(rangeOf(thresholdValuesFor("absolute", "extreme-heat-days"))).toEqual([80, 135]);
    expect(rangeOf(thresholdValuesFor("absolute", "warm-nights"))).toEqual([65, 135]);
    expect(rangeOf(thresholdValuesFor("relative", "extreme-heat-days"))).toEqual([90, 99]);
    expect(rangeOf(thresholdValuesFor("relative", "warm-nights"))).toEqual([90, 99]);
  });

  it("defaults relative thresholding to the 98th percentile", () => {
    expect(defaultThresholdForKind("extreme-heat-days", "relative")).toBe("98pctl");
    expect(defaultThresholdForKind("warm-nights", "relative")).toBe("98pctl");
    expect(defaultThresholdForKind("extreme-heat-days", "absolute")).toBe("100F");
    expect(defaultThresholdForKind("warm-nights", "absolute")).toBe("70F");
  });
});

describe("per-metric threshold values", () => {
  it("lists every selectable value for each kind", () => {
    expect(thresholdValuesFor("relative", "extreme-heat-days")).toEqual([
      90, 91, 92, 93, 94, 95, 96, 97, 98, 99,
    ]);
    const absolute = thresholdValuesFor("absolute", "warm-nights");
    expect(absolute[0]).toBe(65);
    expect(absolute[absolute.length - 1]).toBe(135);
    expect(absolute).toHaveLength(71);
  });

  it("offers the same percentiles on every variable so a selection carries across", () => {
    for (const metric of Object.values(HEAT_METRICS)) {
      expect(rangeOf(thresholdValuesFor("relative", metric.value))).toEqual([90, 99]);
      expect(thresholdValuesFor("relative", metric.value)).toHaveLength(10);
    }
  });

  it("points existing metrics at the eh-metrics collection", () => {
    expect(getHeatMetric("extreme-heat-days").collectionId).toBe(EH_METRICS_STAC_COLLECTION_ID);
    expect(getHeatMetric("warm-nights").collectionId).toBe(EH_METRICS_STAC_COLLECTION_ID);
  });
});

describe("heat wave frequency thresholds", () => {
  it("uses 85-115°F and the 90th-99th percentiles", () => {
    expect(rangeOf(thresholdValuesFor("absolute", "heat-wave-frequency"))).toEqual([85, 115]);
    expect(isAllowedThreshold("90pctl", "heat-wave-frequency")).toBe(true);
    expect(isAllowedThreshold("98pctl", "heat-wave-frequency")).toBe(true);
    expect(isAllowedThreshold("89pctl", "heat-wave-frequency")).toBe(false);
    expect(isAllowedThreshold("120F", "heat-wave-frequency")).toBe(false);
  });

  it("defaults to 110°F, or the 95th percentile for relative", () => {
    expect(defaultThresholdForKind("heat-wave-frequency", "absolute")).toBe("110F");
    expect(defaultThresholdForKind("heat-wave-frequency", "relative")).toBe("95pctl");
  });

  it("is selectable", () => {
    const values = CLIMATE_VARIABLE_OPTIONS.map((option) => option.value);
    expect(values).toContain("heat-wave-frequency");
  });
});

describe("heat wave length thresholds", () => {
  it("uses 85-115°F and the 90th-99th percentiles", () => {
    expect(rangeOf(thresholdValuesFor("absolute", "heat-wave-length"))).toEqual([85, 115]);
    expect(isAllowedThreshold("90pctl", "heat-wave-length")).toBe(true);
    expect(isAllowedThreshold("98pctl", "heat-wave-length")).toBe(true);
    expect(isAllowedThreshold("89pctl", "heat-wave-length")).toBe(false);
  });

  it("defaults to 100°F, or the 95th percentile for relative", () => {
    expect(defaultThresholdForKind("heat-wave-length", "absolute")).toBe("100F");
    expect(defaultThresholdForKind("heat-wave-length", "relative")).toBe("95pctl");
  });

  it("has no duration control and its own collection", () => {
    const metric = getHeatMetric("heat-wave-length");
    expect(metric.usesDuration).toBe(false);
    expect(metric.collectionId).toBe(HWL_METRICS_STAC_COLLECTION_ID);
  });
});

describe("climate variable dropdown", () => {
  it("orders single hot days/nights before heat waves, with descriptions", () => {
    expect(CLIMATE_VARIABLE_SELECT_OPTIONS).toEqual([
      {
        value: "extreme-heat-days",
        label: "Extreme Heat Days",
        description: "Days per year above a daytime high temperature threshold",
      },
      {
        value: "warm-nights",
        label: "Warm Nights",
        description: "Nights per year above an overnight low temperature threshold",
      },
      {
        value: "extreme-heat-season",
        label: "Extreme Heat Season",
        description: "Time of year when extreme heat tends to occur",
      },
      {
        value: "heat-wave-frequency",
        label: "Heat Wave Frequency",
        description: "Heat waves per year lasting at least a set number of days",
      },
      {
        value: "heat-wave-length",
        label: "Heat Wave Length",
        description: "Typical length of heat waves",
      },
    ]);
  });
});

describe("extreme heat season", () => {
  it("uses 65-135°F and the 90th-99th percentiles", () => {
    expect(rangeOf(thresholdValuesFor("absolute", "extreme-heat-season"))).toEqual([65, 135]);
    expect(isAllowedThreshold("90pctl", "extreme-heat-season")).toBe(true);
    expect(isAllowedThreshold("99pctl", "extreme-heat-season")).toBe(true);
    expect(isAllowedThreshold("64F", "extreme-heat-season")).toBe(false);
  });

  it("defaults to 90°F", () => {
    expect(defaultThresholdForKind("extreme-heat-season", "absolute")).toBe("90F");
  });

  it("is selectable, drawn as a heatmap, with no duration and its own collection", () => {
    expect(CLIMATE_VARIABLE_OPTIONS.map((option) => option.value)).toContain("extreme-heat-season");
    const metric = getHeatMetric("extreme-heat-season");
    expect(metric.chartKind).toBe("heatmap");
    expect(metric.usesDuration).toBe(false);
    expect(metric.collectionId).toBe(EHS_METRICS_STAC_COLLECTION_ID);
  });
});

describe("hasTableView", () => {
  it("is true for every variable except extreme heat season", () => {
    const chartOnly = Object.keys(HEAT_METRICS).filter((variable) => !hasTableView(variable));
    expect(chartOnly).toEqual(["extreme-heat-season"]);
  });
});
