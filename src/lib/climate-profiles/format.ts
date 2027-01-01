import { formatLocalIsoDate } from "@/utils/date";
import { toKebabCase } from "@/utils/string";

import {
  type ClimateProfilesSelections,
  getVariable,
  modelLabel,
  MONTH_LABELS,
  periodLabel,
  type ProfileId,
  profileLabel,
  timeStepLabel,
} from "./options";
import { hourOfYear, monthOfHour } from "./profiles";

/** "Jul" for an hour of year. */
export function formatMonth(hour: number): string {
  return MONTH_LABELS[monthOfHour(hour) - 1];
}

/** e.g. "Aug 14–20" or "Aug 29–Sep 2". */
export function formatDayRange(startDay: number, days: number): string {
  const start = formatDay(startDay * 24);
  const end = formatDay((startDay + days - 1) * 24);
  const [startMonth] = start.split(" ");
  const [endMonth, endDate] = end.split(" ");
  return `${start}–${startMonth === endMonth ? endDate : end}`;
}

/** "Jul 16" for an hour of year. */
export function formatDay(hour: number): string {
  const month = monthOfHour(hour);
  const day = Math.floor(hour / 24) - Math.floor(hourOfYear(month, 1, 0) / 24) + 1;
  return `${MONTH_LABELS[month - 1]} ${day}`;
}

/** "Jul 16, 14:00" for an hour of year. */
export function formatHour(hour: number): string {
  return `${formatDay(hour)}, ${String(hour % 24).padStart(2, "0")}:00`;
}

export function formatValue(value: number, units: string): string {
  if (!Number.isFinite(value)) return "No data";
  const separator = units === "%" || units.startsWith("°") ? "" : " ";
  // `|| 0` turns -0 (from rounding e.g. -0.4) into 0.
  const number = (Math.round(value) || 0).toLocaleString("en-US");
  return `${number}${separator}${units}`;
}

/** e.g. "Air temperature at Sacramento Executive Airport (KSAC)". */
export function formatChartTitle(
  selections: ClimateProfilesSelections,
  stationLabel: string
): string {
  return `${getVariable(selections.variable).label} at ${stationLabel}`;
}

/**
 * e.g. "MPI-ESM1-2-HR, Mid-century (2.0°C)", starting with "Daily maximum" etc. for daily values.
 * With all models the key lists the models, so the profile is named here instead.
 */
export function formatChartSubtitle(selections: ClimateProfilesSelections): string {
  const parts = [periodLabel(selections.period)];
  if (selections.model !== "all") parts.unshift(modelLabel(selections.model));
  if (selections.timeStep !== "hourly") parts.unshift(timeStepLabel(selections.timeStep));
  if (selections.model === "all") parts.unshift(profileLabel(selections.profile, selections));
  return parts.join(", ");
}

/**
 * File name for a download (the chart PNG, or a zip of the profile CSVs):
 * `<variable>[-<daily statistic>]_<profile>[-vs-<profile>]_<station-slug>_<YYYY-MM-DD>.<extension>`
 * (e.g. `temperature_tmy-vs-hot-shock_sacramento-executive-airport-ksac_2026-12-09.png`).
 * `-all-models` follows the profile when showing all models. Only the PNG names the daily statistic, because the CSVs are always hourly.
 */
export function formatChartExportFilename(
  selections: ClimateProfilesSelections,
  profiles: readonly ProfileId[],
  stationLabel: string,
  date: Date = new Date(),
  extension = "png"
): string {
  const station = toKebabCase(stationLabel) || "unknown";
  const { variable, timeStep, model } = selections;
  const profilePart = profiles.join("-vs-") + (model === "all" ? "-all-models" : "");
  const variablePart =
    extension === "png" && timeStep !== "hourly" ? `${variable}-${timeStep}` : variable;
  return `${variablePart}_${profilePart}_${station}_${formatLocalIsoDate(date)}.${extension}`;
}
