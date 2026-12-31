import { formatLocalIsoDate } from "@/utils/date";
import { toKebabCase } from "@/utils/string";

import {
  type ClimateProfilesSelections,
  getVariable,
  modelLabel,
  MONTH_LABELS,
  monthLabel,
  periodLabel,
  type ProfileId,
  timeStepLabel,
} from "./options";
import { hourOfYear, monthOfHour } from "./profiles";

/** "Jul" for an hour of year. */
export function formatMonth(hour: number): string {
  return MONTH_LABELS[monthOfHour(hour) - 1];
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
 * e.g. "MPI-ESM1-2-HR, Mid-century (2.0°C)", starting with "Daily maximum" etc. for daily values
 * and ending with the month when zoomed in on one.
 */
export function formatChartSubtitle(selections: ClimateProfilesSelections): string {
  const parts = [modelLabel(selections.model), periodLabel(selections.period)];
  if (selections.timeStep !== "hourly") parts.unshift(timeStepLabel(selections.timeStep));
  if (selections.month !== "all") parts.push(monthLabel(selections.month));
  return parts.join(", ");
}

/**
 * File name for a download (the chart PNG, or a zip of the profile CSVs):
 * `<variable>[-<daily statistic>][-<month>]_<profile>[-vs-<profile>]_<station-slug>_<YYYY-MM-DD>.<extension>`
 * (e.g. `temperature_tmy-vs-hot-shock_sacramento-executive-airport-ksac_2026-12-09.png`).
 * Only the PNG names the daily statistic and month, because the CSVs are always the full hourly year.
 */
export function formatChartExportFilename(
  selections: ClimateProfilesSelections,
  profiles: readonly ProfileId[],
  stationLabel: string,
  date: Date = new Date(),
  extension = "png"
): string {
  const station = toKebabCase(stationLabel) || "unknown";
  const profilePart = profiles.join("-vs-");
  const { variable, timeStep, month } = selections;
  const variableParts: string[] = [variable];
  if (extension === "png" && timeStep !== "hourly") variableParts.push(timeStep);
  if (extension === "png" && month !== "all") variableParts.push(month);
  return `${variableParts.join("-")}_${profilePart}_${station}_${formatLocalIsoDate(date)}.${extension}`;
}
