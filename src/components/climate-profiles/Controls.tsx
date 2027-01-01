"use client";

import { FormField, Select, type SelectOption } from "@/components/common/form";
import Divider from "@/components/common/ui/Divider";
import Switch from "@/components/common/ui/Switch";
import {
  ALL_MODELS_OPTION,
  type ClimateProfilesSelections,
  COLD_PERCENTILE_OPTIONS,
  type ColdPercentile,
  DEFAULT_SELECTIONS,
  eventType,
  HOT_PERCENTILE_OPTIONS,
  type HotPercentile,
  MODEL_OPTIONS,
  PERIOD_OPTIONS,
  type PeriodId,
  PROFILE_OPTIONS,
  type ProfileId,
  TIME_STEP_OPTIONS,
  type TimeStep,
  VARIABLE_OPTIONS,
  type VariableId,
} from "@/lib/climate-profiles/options";
import { CONTROL_TOOLTIPS } from "@/lib/climate-profiles/tooltips";

import styles from "./Controls.module.scss";

export interface ControlsProps {
  selections: ClimateProfilesSelections;
  onChange: (next: ClimateProfilesSelections) => void;
  /** Stations from STAC; empty while loading. */
  stationOptions: readonly SelectOption[];
  /** True when the station list request failed. */
  stationsFailed?: boolean;
  advanced: boolean;
  onAdvancedChange: (advanced: boolean) => void;
  /** Disables the controls that trigger a new download while data is loading. */
  disabled?: boolean;
}

export default function Controls({
  selections,
  onChange,
  stationOptions,
  stationsFailed = false,
  advanced,
  onAdvancedChange,
  disabled = false,
}: ControlsProps) {
  const set = (patch: Partial<ClimateProfilesSelections>) => onChange({ ...selections, ...patch });
  // Percentiles only apply to persistence XMYs, so show each one only for its profile.
  const showHotPercentile = selections.profile === "hot-persistence";
  const showColdPercentile = selections.profile === "cold-persistence";
  const event = eventType(selections);
  const hourly = selections.timeStep === "hourly";
  const allModels = selections.model === "all";
  const modelOptions: SelectOption[] = [
    {
      ...ALL_MODELS_OPTION,
      disabled: hourly,
      description: hourly ? "Not available for hourly data." : undefined,
    },
    ...MODEL_OPTIONS,
  ];

  return (
    <div className={styles.root}>
      <FormField label="Climate variable" hint={CONTROL_TOOLTIPS.variable} hintVariant="tooltip">
        <Select
          value={selections.variable}
          onChange={(variable) => set({ variable: variable as VariableId })}
          options={VARIABLE_OPTIONS}
        />
      </FormField>
      <FormField label="Climate profile" hint={CONTROL_TOOLTIPS.profile} hintVariant="tooltip">
        <Select
          value={selections.profile}
          onChange={(value) => {
            const profile = value as ProfileId;
            // TMY has nothing to compare with, so drop the comparison (and `tmy=on` from the URL).
            set({ profile, compareTmy: profile !== "tmy" && selections.compareTmy });
          }}
          options={PROFILE_OPTIONS}
        />
      </FormField>
      <FormField label="Global warming level" hint={CONTROL_TOOLTIPS.period} hintVariant="tooltip">
        <Select
          value={selections.period}
          onChange={(period) => set({ period: period as PeriodId })}
          options={PERIOD_OPTIONS}
          disabled={disabled}
        />
      </FormField>

      <FormField label="Location" hint={CONTROL_TOOLTIPS.location} hintVariant="tooltip">
        <Select
          value={selections.station}
          onChange={(station) => set({ station })}
          options={stationOptions}
          placeholder={stationsFailed ? "Couldn't load stations" : "Loading stations…"}
          disabled={disabled || stationOptions.length === 0}
        />
      </FormField>
      <Divider className={styles.divider} />

      <div className={styles.advanced}>
        <Switch
          label="Advanced view"
          hint={CONTROL_TOOLTIPS.advancedView}
          checked={advanced}
          onChange={onAdvancedChange}
        />

        {advanced && (
          <>
            <FormField label="Time step" hint={CONTROL_TOOLTIPS.timeStep} hintVariant="tooltip">
              <Select
                value={selections.timeStep}
                onChange={(value) => {
                  const timeStep = value as TimeStep;
                  // All models isn't available for hourly data, so go back to one model.
                  const model =
                    timeStep === "hourly" && allModels
                      ? DEFAULT_SELECTIONS.model
                      : selections.model;
                  set({ timeStep, model });
                }}
                options={TIME_STEP_OPTIONS}
              />
            </FormField>
            <FormField label="Model" hint={CONTROL_TOOLTIPS.model} hintVariant="tooltip">
              <Select
                value={selections.model}
                onChange={(model) => set({ model: model as ClimateProfilesSelections["model"] })}
                options={modelOptions}
                disabled={disabled}
              />
            </FormField>
            {showHotPercentile && (
              <FormField
                label="Hot percentile"
                hint={CONTROL_TOOLTIPS.hotPercentile}
                hintVariant="tooltip"
              >
                <Select
                  value={selections.hotPercentile}
                  onChange={(p) => set({ hotPercentile: p as HotPercentile })}
                  options={HOT_PERCENTILE_OPTIONS}
                  disabled={disabled}
                />
              </FormField>
            )}
            {showColdPercentile && (
              <FormField
                label="Cold percentile"
                hint={CONTROL_TOOLTIPS.coldPercentile}
                hintVariant="tooltip"
              >
                <Select
                  value={selections.coldPercentile}
                  onChange={(p) => set({ coldPercentile: p as ColdPercentile })}
                  options={COLD_PERCENTILE_OPTIONS}
                  disabled={disabled}
                />
              </FormField>
            )}
            {selections.profile !== "tmy" && (
              <Switch
                label="Compare with TMY"
                hint={
                  allModels ? CONTROL_TOOLTIPS.unavailableAllModels : CONTROL_TOOLTIPS.compareTmy
                }
                checked={selections.compareTmy && !allModels}
                disabled={allModels}
                onChange={(compareTmy) => set({ compareTmy })}
                subtle
              />
            )}
            {event && (
              <Switch
                label={`Show ${event.plural}`}
                hint={
                  allModels ? CONTROL_TOOLTIPS.unavailableAllModels : CONTROL_TOOLTIPS.showEvents
                }
                checked={selections.showEvents && !allModels}
                disabled={allModels}
                onChange={(showEvents) => set({ showEvents })}
                subtle
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
