import { describe, expect, it } from "vitest";

import {
  formatChartExportFilename,
  formatChartSubtitle,
  formatDay,
  formatDayRange,
  formatValue,
} from "./format";
import {
  type ClimateProfilesSelections,
  DEFAULT_SELECTIONS,
  eventType,
  profileLabel,
  usesAdvancedSelections,
  withDefaultAdvanced,
} from "./options";
import {
  buildSearchFilters,
  dailyValues,
  findEvents,
  hourOfYear,
  HOURS_PER_YEAR,
  monthOfHour,
  parseHourlyCsv,
  profileForItem,
  searchFiltersKey,
} from "./profiles";
import { selectionsFromSearchParams, selectionsToSearchParams } from "./search-params";
import { isStationId } from "./stations";

const persistence: ClimateProfilesSelections = {
  ...DEFAULT_SELECTIONS,
  profile: "cold-persistence",
  hotPercentile: "95ptile",
  coldPercentile: "5ptile",
};

describe("hourOfYear / monthOfHour", () => {
  it("indexes a non-leap year from 0", () => {
    expect(hourOfYear(1, 1, 0)).toBe(0);
    expect(hourOfYear(3, 1, 0)).toBe(59 * 24);
    expect(hourOfYear(12, 31, 23)).toBe(HOURS_PER_YEAR - 1);
  });

  it("maps hours back to months", () => {
    expect(monthOfHour(0)).toBe(1);
    expect(monthOfHour(hourOfYear(2, 28, 23))).toBe(2);
    expect(monthOfHour(hourOfYear(3, 1, 0))).toBe(3);
    expect(monthOfHour(HOURS_PER_YEAR - 1)).toBe(12);
  });
});

describe("parseHourlyCsv", () => {
  const csv = [
    "722868,'Palm Springs Regional Airport (KPSP)',CA,-7,33.8,-116.5,145.0,Generated on Cal-Adapt",
    "time,Air temperature at 2m (degC),Relative humidity (0-100),Wind direction at 10m (degrees)",
    "2021-01-01 00:00,10.0,50.0,300",
    "2045-03-01 05:00,0.0,,10",
  ].join("\n");

  it("skips the metadata line, places rows by month/day/hour and converts °C to °F", () => {
    const values = parseHourlyCsv(csv);
    expect(values.temperature).toHaveLength(HOURS_PER_YEAR);
    expect(values.temperature![0]).toBe(50);
    expect(values.temperature![hourOfYear(3, 1, 5)]).toBe(32);
    expect(values.relativeHumidity![hourOfYear(3, 1, 5)]).toBeNaN();
    expect(values.temperature![1]).toBeNaN();
  });

  it("converts surface pressure from Pa to hPa", () => {
    const values = parseHourlyCsv(
      ["metadata", "time,Surface pressure (Pa)", "2021-01-01 00:00,101325"].join("\n")
    );
    expect(values.pressure![0]).toBe(1013.25);
  });

  it("only returns variables the tool shows", () => {
    expect(Object.keys(parseHourlyCsv(csv)).sort()).toEqual(["relativeHumidity", "temperature"]);
  });
});

describe("dailyValues", () => {
  const hourly = new Array<number>(HOURS_PER_YEAR).fill(0).map((_, hour) => hour % 24);

  it("returns one maximum, mean or minimum per day", () => {
    expect(dailyValues(hourly, "daily-max")).toEqual(new Array(365).fill(23));
    expect(dailyValues(hourly, "daily-mean")).toEqual(new Array(365).fill(11.5));
    expect(dailyValues(hourly, "daily-min")).toEqual(new Array(365).fill(0));
  });

  it("splits days at midnight", () => {
    const values = [...hourly];
    values[23] = 50;
    values[24] = 60;
    expect(dailyValues(values, "daily-max").slice(0, 3)).toEqual([50, 60, 23]);
  });

  it("skips missing hours and leaves a day with no data missing", () => {
    const values = [...hourly];
    values[23] = NaN;
    values.fill(NaN, 24, 48);
    expect(dailyValues(values, "daily-max").slice(0, 3)).toEqual([22, NaN, 23]);
  });
});

describe("findEvents", () => {
  // Each day is one value: 50, except 5% of days at 60 (hot) and 5% at 40 (cold).
  const year = (byDay: (day: number) => number) =>
    Array.from({ length: HOURS_PER_YEAR }, (_, hour) => byDay(Math.floor(hour / 24)));
  const tmy = year((day) => (day % 20 === 0 ? 60 : day % 20 === 10 ? 40 : 50));
  const withDays = (days: number[], value: number) =>
    year((day) => (days.includes(day) ? value : 50));

  it("finds runs of at least 3 days past the threshold", () => {
    const hourly = withDays([10, 11, 12, 100, 101, 200, 201, 202, 203], 90);
    expect(findEvents(hourly, tmy, "hot").events).toEqual([
      { startDay: 10, days: 3 },
      { startDay: 200, days: 4 },
    ]);
  });

  it("finds cold events", () => {
    const { threshold, events } = findEvents(withDays([0, 1, 2], 10), tmy, "cold");
    expect(events).toEqual([{ startDay: 0, days: 3 }]);
    expect(threshold).toBeLessThanOrEqual(50);
  });

  it("keeps an event that runs through December 31", () => {
    expect(findEvents(withDays([362, 363, 364], 90), tmy, "hot").events).toEqual([
      { startDay: 362, days: 3 },
    ]);
  });

  it("ends an event at a day with no data", () => {
    const hourly = withDays([10, 11, 12, 13, 14], 90);
    hourly.fill(NaN, 12 * 24, 13 * 24);
    expect(findEvents(hourly, tmy, "hot").events).toEqual([]);
  });

  it("formats event dates", () => {
    expect(formatDayRange(hourOfYear(8, 14, 0) / 24, 7)).toBe("Aug 14–20");
    expect(formatDayRange(hourOfYear(8, 29, 0) / 24, 5)).toBe("Aug 29–Sep 2");
  });

  it("only looks for events in the air temperature of an XMY", () => {
    expect(eventType({ ...DEFAULT_SELECTIONS, profile: "hot-shock" })?.singular).toBe("Heat wave");
    expect(eventType(DEFAULT_SELECTIONS)).toBeNull();
    expect(
      eventType({ ...DEFAULT_SELECTIONS, profile: "hot-shock", variable: "windSpeed" })
    ).toBeNull();
  });
});

describe("STAC filters", () => {
  it("builds one search covering every profile for the station, model and warming level", () => {
    expect(buildSearchFilters(persistence)).toEqual({
      collectionFilter:
        "((collection='typical-met-year') OR (collection='xmy-shock' AND shock_type='hot') OR " +
        "(collection='xmy-shock' AND shock_type='cold') OR " +
        "(collection='xmy-persist' AND percentile='95ptile') OR " +
        "(collection='xmy-persist' AND percentile='5ptile'))",
      locationFilter: "location='sacramento_executive_airport_ksac'",
      modelFilter: "model='mpi-esm1-2-hr'",
      timePeriodFilter: "time_period='mid-century'",
    });
  });

  it("matches search results back to profiles", () => {
    const item = (collection: string, properties: Record<string, unknown> = {}) => ({
      collection,
      properties,
    });
    expect(profileForItem(item("typical-met-year"), persistence)).toBe("tmy");
    expect(profileForItem(item("xmy-shock", { shock_type: "cold" }), persistence)).toBe(
      "cold-shock"
    );
    expect(profileForItem(item("xmy-persist", { percentile: "95ptile" }), persistence)).toBe(
      "hot-persistence"
    );
    expect(profileForItem(item("xmy-persist", { percentile: "5ptile" }), persistence)).toBe(
      "cold-persistence"
    );
    expect(profileForItem(item("xmy-persist", { percentile: "40ptile" }), persistence)).toBe(
      undefined
    );
  });

  it("doesn't refetch when only the shown profiles or variable change", () => {
    const toggled = { ...DEFAULT_SELECTIONS, profiles: [], variable: "windSpeed" as const };
    expect(searchFiltersKey(toggled)).toBe(searchFiltersKey(DEFAULT_SELECTIONS));
    expect(searchFiltersKey(persistence)).not.toBe(searchFiltersKey(DEFAULT_SELECTIONS));
  });
});

describe("profile labels and advanced view", () => {
  it("names the persistence percentile", () => {
    expect(profileLabel("hot-shock", DEFAULT_SELECTIONS)).toBe("Hot shock XMY");
    expect(profileLabel("hot-persistence", DEFAULT_SELECTIONS)).toBe(
      "Hot persistence XMY (90th percentile)"
    );
    expect(profileLabel("cold-persistence", persistence)).toBe(
      "Cold persistence XMY (5th percentile)"
    );
  });

  it("detects and resets advanced selections", () => {
    expect(usesAdvancedSelections(DEFAULT_SELECTIONS)).toBe(false);
    expect(usesAdvancedSelections(persistence)).toBe(true);
    const reset = withDefaultAdvanced({ ...persistence, model: "miroc6" });
    expect(usesAdvancedSelections(reset)).toBe(false);
    expect(reset.profile).toBe(persistence.profile);
  });
});

describe("search params", () => {
  it("round-trips selections and keeps defaults out of the URL", () => {
    expect(selectionsToSearchParams(DEFAULT_SELECTIONS).toString()).toBe("");
    const params = selectionsToSearchParams(persistence);
    expect(params.get("profile")).toBe("cold-persistence");
    expect(selectionsFromSearchParams(params)).toEqual(persistence);
  });

  it("falls back to defaults for unknown values", () => {
    const params = new URLSearchParams("model=gfdl&station=x' OR '1'='1");
    expect(selectionsFromSearchParams(params)).toEqual(DEFAULT_SELECTIONS);
  });

  it("ignores an unknown profile", () => {
    expect(selectionsFromSearchParams(new URLSearchParams("profile=nope")).profile).toBe("tmy");
  });

  it("ignores the TMY comparison when TMY itself is shown", () => {
    expect(selectionsFromSearchParams(new URLSearchParams("tmy=on")).compareTmy).toBe(false);
  });

  it("stores the TMY comparison", () => {
    const events = { ...DEFAULT_SELECTIONS, showEvents: true };
    expect(selectionsToSearchParams(events).toString()).toBe("events=on");
    expect(selectionsFromSearchParams(new URLSearchParams("events=on"))).toEqual(events);

    const compare = { ...DEFAULT_SELECTIONS, profile: "hot-shock" as const, compareTmy: true };
    const params = selectionsToSearchParams(compare);
    expect(params.toString()).toBe("profile=hot-shock&tmy=on");
    expect(selectionsFromSearchParams(params)).toEqual(compare);
  });
});

describe("time step", () => {
  const daily = { ...DEFAULT_SELECTIONS, timeStep: "daily-max" as const };

  it("round-trips through the URL as an advanced selection", () => {
    const params = selectionsToSearchParams(daily);
    expect(params.toString()).toBe("step=daily-max");
    expect(selectionsFromSearchParams(params)).toEqual(daily);
    expect(usesAdvancedSelections(daily)).toBe(true);
    expect(withDefaultAdvanced(daily)).toEqual(DEFAULT_SELECTIONS);
  });

  it("doesn't refetch data", () => {
    expect(searchFiltersKey(daily)).toBe(searchFiltersKey(DEFAULT_SELECTIONS));
  });

  it("names daily values in the subtitle, and hourly values not at all", () => {
    expect(formatChartSubtitle(daily)).toBe("Daily maximum, MPI-ESM1-2-HR, Mid-century (2.0°C)");
    expect(formatChartSubtitle(DEFAULT_SELECTIONS)).toBe("MPI-ESM1-2-HR, Mid-century (2.0°C)");
  });

  it("formats a day", () => {
    expect(formatDay(hourOfYear(7, 16, 0))).toBe("Jul 16");
  });

  it("names the figure's time step, but not the data's, which is always hourly", () => {
    const date = new Date(2026, 10, 25);
    expect(formatChartExportFilename(daily, ["tmy"], "KSAC", date)).toBe(
      "temperature-daily-max_tmy_ksac_2026-11-25.png"
    );
    expect(formatChartExportFilename(daily, ["tmy"], "KSAC", date, "zip")).toBe(
      "temperature_tmy_ksac_2026-11-25.zip"
    );
  });
});

describe("all models", () => {
  const all: ClimateProfilesSelections = {
    ...DEFAULT_SELECTIONS,
    profile: "hot-shock",
    timeStep: "daily-max",
    model: "all",
  };

  it("searches one profile without filtering by model", () => {
    const filters = buildSearchFilters(all);
    expect(filters.collectionFilter).toBe("(collection='xmy-shock' AND shock_type='hot')");
    expect(filters.modelFilter).toBeUndefined();
  });

  it("refetches when the profile changes, unlike a single model", () => {
    const other = { profile: "cold-shock" } as const;
    expect(searchFiltersKey({ ...all, ...other })).not.toBe(searchFiltersKey(all));
    const single = { ...all, model: "miroc6" } as const;
    expect(searchFiltersKey({ ...single, ...other })).toBe(searchFiltersKey(single));
  });

  it("is only read from the URL with a daily time step", () => {
    const params = selectionsToSearchParams(all);
    expect(selectionsFromSearchParams(params)).toEqual(all);
    params.delete("step");
    expect(selectionsFromSearchParams(params).model).toBe(DEFAULT_SELECTIONS.model);
  });

  it("names the profile in the subtitle and file name, since the key lists the models", () => {
    expect(formatChartSubtitle(all)).toBe("Hot shock XMY, Daily maximum, Mid-century (2.0°C)");
    expect(formatChartExportFilename(all, ["hot-shock"], "KSAC", new Date(2026, 10, 25))).toBe(
      "temperature-daily-max_hot-shock-all-models_ksac_2026-11-25.png"
    );
  });
});

describe("isStationId", () => {
  it("accepts STAC location slugs and rejects anything that could break a CQL filter", () => {
    expect(isStationId("burbank-glendale-pasadena_airport_kbur")).toBe(true);
    expect(isStationId("x' OR '1'='1")).toBe(false);
    expect(isStationId("")).toBe(false);
  });
});

describe("formatValue", () => {
  it("rounds to whole numbers", () => {
    expect(formatValue(998.46, "hPa")).toBe("998 hPa");
    expect(formatValue(1009.24, "hPa")).toBe("1,009 hPa");
    expect(formatValue(-0.4, "°F")).toBe("0°F");
  });

  it("labels missing values", () => {
    expect(formatValue(NaN, "hPa")).toBe("No data");
  });
});

describe("formatChartExportFilename", () => {
  it("names the variable, comparison, station and date", () => {
    expect(
      formatChartExportFilename(
        persistence,
        ["tmy", "cold-persistence"],
        "Sacramento Executive Airport (KSAC)",
        new Date(2026, 10, 25)
      )
    ).toBe("temperature_tmy-vs-cold-persistence_sacramento-executive-airport-ksac_2026-11-25.png");
  });
});
