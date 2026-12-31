import { formatLocalIsoDate } from "@/utils/date";
import { toKebabCase } from "@/utils/string";

import {
  type ClimateProfilesSelections,
  getVariable,
  modelLabel,
  MONTH_LABELS,
  periodLabel,
  type ProfileId,
  timeStepLabel,
} from "./options";
import { hourOfYear, monthOfHour } from "./profiles";

/** "Jul" for an hour of year. */
export function formatMonth(hour: number): string {
  return MONTH_LABELS[monthOfHour(hour) - 1];
}

/** e.g. "Typical March highs are 12°F above the TMY". `month` is 1-12. */
export function formatMonthDifference(
  month: number,
  difference: number,
  shock: "hot" | "cold"
): string {
  const name = new Date(2001, month - 1, 1).toLocaleString("en-US", { month: "long" });
  const subject = `Typical ${name} ${shock === "hot" ? "highs" : "lows"} are`;
  const degrees = Math.round(Math.abs(difference));
  if (degrees === 0) return `${subject} about the same as the TMY`;
  return `${subject} ${degrees}°F ${difference > 0 ? "above" : "below"} the TMY`;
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

/** e.g. "MPI-ESM1-2-HR, Mid-century (2.0°C)", starting with "Daily maximum" etc. for daily values. */
export function formatChartSubtitle(selections: ClimateProfilesSelections): string {
  const parts = [modelLabel(selections.model), periodLabel(selections.period)];
  if (selections.timeStep !== "hourly") parts.unshift(timeStepLabel(selections.timeStep));
  return parts.join(", ");
}

/**
 * File name for a download (the chart PNG, or a zip of the profile CSVs):
 * `<variable>[-<daily statistic>]_<profile>[-vs-<profile>]_<station-slug>_<YYYY-MM-DD>.<extension>`
 * (e.g. `temperature_tmy-vs-hot-shock_sacramento-executive-airport-ksac_2026-12-09.png`).
 * Only the PNG names the daily statistic, because the CSVs are always hourly.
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
  const { variable, timeStep } = selections;
  const variablePart =
    extension === "png" && timeStep !== "hourly" ? `${variable}-${timeStep}` : variable;
  return `${variablePart}_${profilePart}_${station}_${formatLocalIsoDate(date)}.${extension}`;
}
