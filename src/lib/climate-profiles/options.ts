import type { SelectOption } from "@/components/common/form";

export type ProfileId = "tmy" | "hot-shock" | "cold-shock" | "hot-persistence" | "cold-persistence";

interface ProfileConfig {
  value: ProfileId;
  label: string;
  description: string;
  /** STAC collection. */
  collection: string;
  /** STAC `shock_type` for the shock XMYs. */
  shockType?: string;
  /** Which percentile selection a persistence XMY uses. */
  percentileKey?: "hotPercentile" | "coldPercentile";
}

/**
 * Climate profiles the chart can show, in drawing order (TMY first, so the
 * XMYs sit on top). Shock XMYs pick the months furthest from climatology;
 * persistence XMYs take a percentile hour by hour (hot above the median,
 * cold below).
 */
const PROFILES: readonly ProfileConfig[] = [
  {
    value: "tmy",
    label: "TMY",
    description: "Typical weather for every hour of a year.",
    collection: "typical-met-year",
  },
  {
    value: "hot-shock",
    label: "Hot shock XMY",
    description: "A year made of the hottest version of each month.",
    collection: "xmy-shock",
    shockType: "hot",
  },
  {
    value: "cold-shock",
    label: "Cold shock XMY",
    description: "A year made of the coldest version of each month.",
    collection: "xmy-shock",
    shockType: "cold",
  },
  {
    value: "hot-persistence",
    label: "Hot persistence XMY",
    description: "A year with sustained hotter-than-normal conditions.",
    collection: "xmy-persist",
    percentileKey: "hotPercentile",
  },
  {
    value: "cold-persistence",
    label: "Cold persistence XMY",
    description: "A year with sustained colder-than-normal conditions.",
    collection: "xmy-persist",
    percentileKey: "coldPercentile",
  },
];

export const PROFILE_IDS: readonly ProfileId[] = PROFILES.map((p) => p.value);

export const PROFILE_OPTIONS = PROFILES.map(({ value, label, description }) => ({
  value,
  label,
  description,
}));

export function getProfile(id: ProfileId): ProfileConfig {
  return PROFILES.find((p) => p.value === id) ?? PROFILES[0];
}

/** Collection used for the station list (every profile shares the same stations). */
export const STATIONS_COLLECTION = "typical-met-year";

/** STAC `percentile` values in the persistence collection, above the median. */
export const HOT_PERCENTILE_OPTIONS = [
  { value: "60ptile", label: "60th" },
  { value: "90ptile", label: "90th" },
  { value: "95ptile", label: "95th" },
] as const satisfies readonly SelectOption[];

/** STAC `percentile` values in the persistence collection, below the median. */
export const COLD_PERCENTILE_OPTIONS = [
  { value: "5ptile", label: "5th" },
  { value: "10ptile", label: "10th" },
  { value: "40ptile", label: "40th" },
] as const satisfies readonly SelectOption[];

export type HotPercentile = (typeof HOT_PERCENTILE_OPTIONS)[number]["value"];
export type ColdPercentile = (typeof COLD_PERCENTILE_OPTIONS)[number]["value"];

/** How the hourly values are drawn: as is, or one value per day. */
export const TIME_STEP_OPTIONS = [
  { value: "hourly", label: "Hourly" },
  { value: "daily-max", label: "Daily maximum" },
  { value: "daily-mean", label: "Daily mean" },
  { value: "daily-min", label: "Daily minimum" },
] as const satisfies readonly SelectOption[];

export type TimeStep = (typeof TIME_STEP_OPTIONS)[number]["value"];

/** STAC `time_period` values shared by the TMY and XMY collections. */
export const PERIOD_OPTIONS = [
  { value: "present-day", label: "Present day (1.2°C)" },
  { value: "near-future", label: "Near future (1.5°C)" },
  { value: "mid-century", label: "Mid-century (2.0°C)" },
  { value: "mid-late-century", label: "Mid-late century (2.5°C)" },
] as const satisfies readonly SelectOption[];

export type PeriodId = (typeof PERIOD_OPTIONS)[number]["value"];

/**
 * STAC `model` values for the WRF simulations the profiles are built from.
 * Profiles are built per model, so "all" draws one line per model instead of combining them.
 */
export const MODEL_OPTIONS = [
  { value: "ec-earth3", label: "EC-Earth3" },
  { value: "miroc6", label: "MIROC6" },
  { value: "mpi-esm1-2-hr", label: "MPI-ESM1-2-HR" },
  { value: "taiesm1", label: "TaiESM1" },
] as const satisfies readonly SelectOption[];

export type ModelId = (typeof MODEL_OPTIONS)[number]["value"];

export const MODEL_IDS: readonly ModelId[] = MODEL_OPTIONS.map((m) => m.value);

export const ALL_MODELS_OPTION = { value: "all", label: "All models" } as const;

/** A line on the chart: a profile, or a model when showing all models. */
export type LineId = ProfileId | ModelId;

export type VariableId =
  | "temperature"
  | "dewpoint"
  | "relativeHumidity"
  | "shortwave"
  | "directNormal"
  | "diffuse"
  | "longwave"
  | "windSpeed"
  | "pressure";

export interface VariableConfig {
  value: VariableId;
  label: string;
  /** Shown under the option in the variable dropdown. Shortened from climakitae `variable_descriptions.csv`. */
  description: string;
  /** Display units. Temperatures are shown in °F like the site's other tools, and pressure in hPa. */
  units: string;
  /** Column header in the TMY/XMY CSVs. */
  column: string;
  /** Convert CSV values to display units. */
  convert?: (value: number) => number;
}

const celsiusToFahrenheit = (c: number) => (c * 9) / 5 + 32;
const pascalsToHectopascals = (pa: number) => pa / 100;

// Wind direction is left out: a line chart of angles that wrap at 360° is misleading.
export const VARIABLES: readonly VariableConfig[] = [
  {
    value: "temperature",
    label: "Air temperature",
    description: "Temperature of the air 2m above Earth's surface.",
    units: "°F",
    column: "Air temperature at 2m (degC)",
    convert: celsiusToFahrenheit,
  },
  {
    value: "dewpoint",
    label: "Dew point temperature",
    description: "Temperature the air must cool to for 100% relative humidity.",
    units: "°F",
    column: "Dew point temperature at 2m (degC)",
    convert: celsiusToFahrenheit,
  },
  {
    value: "relativeHumidity",
    label: "Relative humidity",
    description: "Water vapor in the air relative to the amount needed to saturate it.",
    units: "%",
    column: "Relative humidity (0-100)",
  },
  {
    value: "shortwave",
    label: "Downwelling shortwave radiation",
    description: "Solar radiation that reaches Earth's surface.",
    units: "W/m²",
    column: "Instantaneous downwelling shortwave flux at bottom (W/m2)",
  },
  {
    value: "directNormal",
    label: "Direct normal irradiance",
    description: "Solar radiation received perpendicular to the sun.",
    units: "W/m²",
    column: "Shortwave surface downward direct normal irradiance (W/m2)",
  },
  {
    value: "diffuse",
    label: "Diffuse horizontal irradiance",
    description: "Solar radiation scattered by the atmosphere and clouds.",
    units: "W/m²",
    column: "Shortwave surface downward diffuse irradiance (W/m2)",
  },
  {
    value: "longwave",
    label: "Downwelling longwave radiation",
    description: "Longwave radiation from the atmosphere and clouds reaching the surface.",
    units: "W/m²",
    column: "Instantaneous downwelling longwave flux at bottom (W/m2)",
  },
  {
    value: "windSpeed",
    label: "Wind speed at 10m",
    description: "Wind speed 10m above Earth's surface.",
    units: "m/s",
    column: "Wind speed at 10m (m/s)",
  },
  {
    value: "pressure",
    label: "Surface pressure",
    description: "Air pressure at Earth's surface.",
    units: "hPa",
    column: "Surface pressure (Pa)",
    convert: pascalsToHectopascals,
  },
];

export const VARIABLE_OPTIONS: readonly SelectOption[] = VARIABLES.map(
  ({ value, label, description }) => ({ value, label, description })
);

export function getVariable(id: VariableId): VariableConfig {
  return VARIABLES.find((v) => v.value === id) ?? VARIABLES[0];
}

export const MONTH_LABELS = [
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
] as const;

export interface ClimateProfilesSelections {
  /** STAC `location` id of a HadISD station. */
  station: string;
  /** The profile shown. */
  profile: ProfileId;
  /** Advanced view: also draw the TMY behind an XMY. */
  compareTmy: boolean;
  /** Shade heat waves or cold snaps. See `eventType`. */
  showEvents: boolean;
  period: PeriodId;
  variable: VariableId;
  /** Advanced view. */
  timeStep: TimeStep;
  /** "all" needs a daily time step: four hourly lines are too dense to read. */
  model: ModelId | typeof ALL_MODELS_OPTION.value;
  hotPercentile: HotPercentile;
  coldPercentile: ColdPercentile;
}

/**
 * Defaults follow the white paper's figures: Sacramento, mid-century,
 * MPI-ESM1-2-HR, persistence at the 90th and 10th percentiles.
 */
export const DEFAULT_SELECTIONS: ClimateProfilesSelections = {
  station: "sacramento_executive_airport_ksac",
  profile: "tmy",
  compareTmy: false,
  showEvents: false,
  period: "mid-century",
  variable: "temperature",
  timeStep: "hourly",
  model: "mpi-esm1-2-hr",
  hotPercentile: "90ptile",
  coldPercentile: "10ptile",
};

/** Selections that live under Advanced view. */
const ADVANCED_KEYS = [
  "compareTmy",
  "showEvents",
  "timeStep",
  "model",
  "hotPercentile",
  "coldPercentile",
] as const;

export function usesAdvancedSelections(selections: ClimateProfilesSelections): boolean {
  return ADVANCED_KEYS.some((key) => selections[key] !== DEFAULT_SELECTIONS[key]);
}

export function withDefaultAdvanced(
  selections: ClimateProfilesSelections
): ClimateProfilesSelections {
  const next = { ...selections };
  for (const key of ADVANCED_KEYS) Object.assign(next, { [key]: DEFAULT_SELECTIONS[key] });
  return next;
}

function labelFor(options: readonly SelectOption[], value: string): string {
  return options.find((o) => o.value === value)?.label ?? value;
}

/** STAC `percentile` a persistence profile uses, or undefined for other profiles. */
export function percentileFor(
  id: ProfileId,
  selections: ClimateProfilesSelections
): string | undefined {
  const key = getProfile(id).percentileKey;
  return key ? selections[key] : undefined;
}

/** The white paper's Figure 4 hues, adjusted to stand out from both the black TMY and white background. */
const LINE_COLORS: Record<LineId, string> = {
  tmy: "#000000",
  "hot-shock": "#ff3b30",
  "cold-shock": "#1890f0",
  "hot-persistence": "#d97a00",
  "cold-persistence": "#c44dff",
  // Colorblind-friendly hues, for when every line is the same profile.
  "ec-earth3": "#0072b2",
  miroc6: "#d55e00",
  "mpi-esm1-2-hr": "#009e73",
  taiesm1: "#aa4499",
};

export function lineColor(id: LineId): string {
  return LINE_COLORS[id];
}

/** e.g. "Hot shock XMY" or "Hot persistence XMY (90th percentile)". */
export function profileLabel(id: ProfileId, selections: ClimateProfilesSelections): string {
  const { label } = getProfile(id);
  const percentile = percentileFor(id, selections);
  if (!percentile) return label;
  const options = id === "hot-persistence" ? HOT_PERCENTILE_OPTIONS : COLD_PERCENTILE_OPTIONS;
  return `${label} (${labelFor(options, percentile)} percentile)`;
}

export function modelLabel(model: string): string {
  return labelFor(MODEL_OPTIONS, model);
}

/** Key label for a line: the model when showing all models, otherwise the profile. */
export function lineLabel(id: LineId, selections: ClimateProfilesSelections): string {
  return selections.model === "all" ? modelLabel(id) : profileLabel(id as ProfileId, selections);
}

export function timeStepLabel(timeStep: TimeStep): string {
  return labelFor(TIME_STEP_OPTIONS, timeStep);
}

export function periodLabel(period: PeriodId): string {
  return labelFor(PERIOD_OPTIONS, period);
}

export interface EventType {
  extreme: "hot" | "cold";
  singular: string;
  plural: string;
}

// Persistence XMYs join hours from different years, so their events aren't real heat waves.
const EVENT_TYPES: Partial<Record<ProfileId, EventType>> = {
  "hot-shock": { extreme: "hot", singular: "Heat wave", plural: "heat waves" },
  "cold-shock": { extreme: "cold", singular: "Cold snap", plural: "cold snaps" },
  "hot-persistence": { extreme: "hot", singular: "Hot stretch", plural: "hot stretches" },
  "cold-persistence": { extreme: "cold", singular: "Cold stretch", plural: "cold stretches" },
};

/** The kind of event to look for in the profile, or null for the TMY and other variables. */
export function eventType({ profile, variable }: ClimateProfilesSelections): EventType | null {
  return variable === "temperature" ? (EVENT_TYPES[profile] ?? null) : null;
}
