import { type ReadableSearchParams, readEnumParam } from "@/utils/search-params";

import {
  ALL_MODELS_OPTION,
  type ClimateProfilesSelections,
  COLD_PERCENTILE_OPTIONS,
  DEFAULT_SELECTIONS,
  HOT_PERCENTILE_OPTIONS,
  MODEL_OPTIONS,
  PERIOD_OPTIONS,
  PROFILE_OPTIONS,
  TIME_STEP_OPTIONS,
  VARIABLE_OPTIONS,
  type VariableId,
} from "./options";
import { isStationId } from "./stations";

const PARAM_KEYS = {
  station: "station",
  profile: "profile",
  compareTmy: "tmy",
  showEvents: "events",
  hotPercentile: "hot",
  coldPercentile: "cold",
  period: "period",
  timeStep: "step",
  model: "model",
  variable: "variable",
} as const satisfies Record<keyof ClimateProfilesSelections, string>;

const values = <T extends string>(options: readonly { value: T }[]) => options.map((o) => o.value);

export function selectionsFromSearchParams(
  params: ReadableSearchParams
): ClimateProfilesSelections {
  const rawStation = params.get(PARAM_KEYS.station);
  const read = <T extends string>(
    key: keyof ClimateProfilesSelections,
    options: readonly { value: T }[]
  ) => readEnumParam(params, PARAM_KEYS[key], values(options), DEFAULT_SELECTIONS[key] as T);

  const profile = read("profile", PROFILE_OPTIONS);
  const timeStep = read("timeStep", TIME_STEP_OPTIONS);

  return {
    station: rawStation && isStationId(rawStation) ? rawStation : DEFAULT_SELECTIONS.station,
    profile,
    // Only an XMY can be compared with the TMY.
    compareTmy: profile !== "tmy" && params.get(PARAM_KEYS.compareTmy) === "on",
    showEvents: params.get(PARAM_KEYS.showEvents) === "on",
    hotPercentile: read("hotPercentile", HOT_PERCENTILE_OPTIONS),
    coldPercentile: read("coldPercentile", COLD_PERCENTILE_OPTIONS),
    period: read("period", PERIOD_OPTIONS),
    timeStep,
    // All models needs a daily time step.
    model: read(
      "model",
      timeStep === "hourly" ? MODEL_OPTIONS : [ALL_MODELS_OPTION, ...MODEL_OPTIONS]
    ),
    variable: read("variable", VARIABLE_OPTIONS as readonly { value: VariableId }[]),
  };
}

/** Only non-default values go in the URL. */
export function selectionsToSearchParams(selections: ClimateProfilesSelections): URLSearchParams {
  const params = new URLSearchParams();
  for (const key of Object.keys(PARAM_KEYS) as (keyof ClimateProfilesSelections)[]) {
    const value = selections[key];
    if (value === DEFAULT_SELECTIONS[key]) continue;
    params.set(PARAM_KEYS[key], typeof value === "boolean" ? (value ? "on" : "off") : value);
  }
  return params;
}
