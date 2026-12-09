"use client";

import { FormField, Select, type SelectOption } from "@/components/common/form";
import Divider from "@/components/common/ui/Divider";
import Switch from "@/components/common/ui/Switch";
import {
  type ClimateProfilesSelections,
  COLD_PERCENTILE_OPTIONS,
  type ColdPercentile,
  HOT_PERCENTILE_OPTIONS,
  type HotPercentile,
  MODEL_OPTIONS,
  type ModelId,
  PERIOD_OPTIONS,
  type PeriodId,
  PROFILE_OPTIONS,
  type ProfileId,
  VARIABLE_OPTIONS,
  type VariableId,
  XMY_OPTIONS,
  type XmyId,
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
  const { tab } = selections;
  // Percentiles only apply to persistence XMYs, so show each one only when its
  // profile is on screen. The degree-days tab plots every profile.
  const shownProfile = tab === "viewer" ? selections.profile : selections.xmy;
  const showHotPercentile = tab === "degree-days" || shownProfile === "hot-persistence";
  const showColdPercentile = tab === "degree-days" || shownProfile === "cold-persistence";

  return (
    <div className={styles.root}>
      <FormField label="Climate variable" hint={CONTROL_TOOLTIPS.variable} hintVariant="tooltip">
        <Select
          value={selections.variable}
          onChange={(variable) => set({ variable: variable as VariableId })}
          options={VARIABLE_OPTIONS}
        />
      </FormField>
      {tab === "viewer" && (
        <FormField label="Climate profile" hint={CONTROL_TOOLTIPS.profile} hintVariant="tooltip">
          <Select
            value={selections.profile}
            onChange={(profile) => set({ profile: profile as ProfileId })}
            options={PROFILE_OPTIONS}
          />
        </FormField>
      )}
      {tab === "viewer" && selections.profile !== "tmy" && (
        <Switch
          label="Compare with TMY"
          hint={CONTROL_TOOLTIPS.compareTmy}
          checked={selections.compareTmy}
          onChange={(compareTmy) => set({ compareTmy })}
          subtle
        />
      )}
      {tab === "distribution" && (
        <FormField label="Extreme profile" hint={CONTROL_TOOLTIPS.xmy} hintVariant="tooltip">
          <Select
            value={selections.xmy}
            onChange={(xmy) => set({ xmy: xmy as XmyId })}
            options={XMY_OPTIONS}
          />
        </FormField>
      )}
      {tab === "viewer" && (
        <FormField
          label="Global warming level"
          hint={CONTROL_TOOLTIPS.period}
          hintVariant="tooltip"
        >
          <Select
            value={selections.period}
            onChange={(period) => set({ period: period as PeriodId })}
            options={PERIOD_OPTIONS}
            disabled={disabled}
          />
        </FormField>
      )}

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
            <FormField label="Model" hint={CONTROL_TOOLTIPS.model} hintVariant="tooltip">
              <Select
                value={selections.model}
                onChange={(model) => set({ model: model as ModelId })}
                options={MODEL_OPTIONS}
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
          </>
        )}
      </div>
    </div>
  );
}
