"use client";

import { type CSSProperties, useId } from "react";

import ChartFrame, { type StacChartViewProps } from "@/components/common/charts/ChartFrame";
import { hasRenderableChartData, type HeatChartData } from "@/lib/extreme-heat-days/chart-data";
import {
  colorForGlobalWarmingLevel,
  formatGlobalWarmingLevel,
  formatGlobalWarmingLevelName,
  formatSeasonTableSubtitle,
  formatThresholdLabel,
  formatViewSubtitle,
  formatViewTitle,
} from "@/lib/extreme-heat-days/format";
import {
  type ExtremeHeatDaysSelections,
  getHeatMetric,
  regionLabelFor,
} from "@/lib/extreme-heat-days/options";
import { buildHeatTable, type HeatTable as HeatTableData } from "@/lib/extreme-heat-days/table";

import styles from "./TableView.module.scss";

export type TableViewProps = StacChartViewProps<ExtremeHeatDaysSelections, HeatChartData>;

export default function TableView({
  selections,
  series: { data, status, errorMessage, timedOut, retry },
  chartContainerRef,
  id,
  labelledBy,
}: TableViewProps) {
  const metric = getHeatMetric(selections.climateVariable);
  const locationLabel = regionLabelFor(selections);
  const thresholdLabel = formatThresholdLabel(selections.threshold);

  return (
    <ChartFrame
      status={status}
      hasData={hasRenderableChartData(data)}
      errorMessage={errorMessage}
      onRetry={retry}
      loadingLabel={`Loading ${metric.accessibleNoun} data`}
      errorContent={
        timedOut
          ? `Loading ${metric.accessibleNoun} data for ${locationLabel} is taking longer than expected. Try again.`
          : `We couldn't load ${metric.accessibleNoun} data for ${locationLabel}. Check your connection and try again.`
      }
      noDataContent={`No ${metric.accessibleNoun} data is available for ${locationLabel} at ${thresholdLabel}. Try a different location or threshold.`}
      chartContainerRef={chartContainerRef}
      id={id}
      labelledBy={labelledBy}
    >
      {/* Render from the loaded data's kind: for one render after a variable
          switch, `data` still belongs to the previous variable. */}
      {data && data.kind === metric.chartKind && (
        <HeatTable
          table={buildHeatTable(data, selections.climateVariable)}
          title={formatViewTitle(selections)}
          subtitle={
            data.kind === "heatmap"
              ? formatSeasonTableSubtitle(selections)
              : formatViewSubtitle(selections)
          }
        />
      )}
    </ChartFrame>
  );
}

interface HeatTableProps {
  table: HeatTableData;
  title: string;
  subtitle: string;
}

/** Tint for a global warming level's column, a light version of its bar color. */
function levelTint(globalWarmingLevel: number): CSSProperties {
  return {
    backgroundColor: `color-mix(in srgb, ${colorForGlobalWarmingLevel(globalWarmingLevel)} 12%, white)`,
  };
}

/** One column per global warming level, tinted with its bar chart color, and
 *  one row per measure, so each row reads left to right as warming increases. */
function HeatTable({ table, title, subtitle }: HeatTableProps) {
  const titleId = useId();
  const subtitleId = useId();

  // Title and subtitle sit outside the table, linked by aria, rather than in a
  // <caption>: the PNG export copies the table's on-screen height, which
  // includes a caption, and would add the caption's height again.
  return (
    <>
      <div className={styles.heading}>
        <span id={titleId} className={styles.title}>
          {title}
        </span>
        <span id={subtitleId} className={styles.subtitle}>
          {subtitle}
        </span>
      </div>
      {/* Narrow windows scroll the table sideways instead of overflowing. */}
      <div className={styles.scroller}>
        <table className={styles.table} aria-labelledby={titleId} aria-describedby={subtitleId}>
          <thead>
            <tr>
              <th scope="col">Global warming level</th>
              {table.rows.map((row) => (
                <th
                  key={row.globalWarmingLevel}
                  scope="col"
                  className={styles.value}
                  style={levelTint(row.globalWarmingLevel)}
                >
                  +{formatGlobalWarmingLevel(row.globalWarmingLevel)}
                  <span className={styles.detail}>
                    {formatGlobalWarmingLevelName(row.globalWarmingLevel)}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.measures.map((measure, i) => (
              <tr key={measure.label}>
                <th scope="row">
                  {measure.label}
                  {measure.detail && <span className={styles.detail}>{measure.detail}</span>}
                </th>
                {table.rows.map((row) => (
                  <td
                    key={row.globalWarmingLevel}
                    className={styles.value}
                    style={levelTint(row.globalWarmingLevel)}
                  >
                    {row.cells[i].value}
                    {row.cells[i].detail && (
                      <span className={styles.detail}>{row.cells[i].detail}</span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
