"use client";

import { useId, useMemo, useState } from "react";

import { AxisBottom, AxisLeft } from "@visx/axis";
import { GridColumns, GridRows } from "@visx/grid";
import { Group } from "@visx/group";
import { useParentSize } from "@visx/responsive";
import { scaleLinear } from "@visx/scale";
import { LinePath } from "@visx/shape";
import { getStringWidth, Text, useText } from "@visx/text";

import { extent } from "d3";

import { formatDay, formatHour, formatMonth, formatValue } from "@/lib/climate-profiles/format";
import { MONTH_LABELS } from "@/lib/climate-profiles/options";
import { hourOfYear, HOURS_PER_YEAR, monthHourRange } from "@/lib/climate-profiles/profiles";

import styles from "./ProfileChart.module.scss";

// Title, subtitle and key are drawn inside the SVG so the PNG export includes them.
const TITLE_BAND = 64; // with a one-line title; each extra line adds TITLE_LINE_HEIGHT
const TITLE_LINE_HEIGHT = 22;
const TITLE_PADDING_X = 24;
// Used to measure where the title wraps, so it must match the rendered font.
const TITLE_TEXT_STYLE = {
  fontFamily: "var(--font-family-base)",
  fontSize: "18px",
  fontWeight: 600,
};
const X_AXIS_HEIGHT = 44;
const KEY_HEIGHT = 28;
const MARGIN = {
  right: 24,
  bottom: X_AXIS_HEIGHT + KEY_HEIGHT,
  left: 76,
} as const;
const Y_TICK_COUNT = 6;
const LINE_WIDTH = 0.75;
const SWATCH_WIDTH = 16;
const KEY_GAP = 20;
const KEY_TEXT_STYLE = { fontSize: "12px", fontWeight: 600 };
const MONTH_STARTS = MONTH_LABELS.map((_, i) => hourOfYear(i + 1, 1, 0));
// Days labeled on the x-axis when showing one month.
const DAY_TICKS = [1, 8, 15, 22, 29];

export interface ChartSeries {
  id: string;
  label: string;
  color: string;
  /** One year of values: 8760 hourly or 365 daily. Drawn in array order, so the last is on top. */
  values: number[];
  /** Line width in pixels. Defaults to LINE_WIDTH. */
  width?: number;
}

export interface ProfileChartProps {
  series: ChartSeries[];
  /** Show only this month (1-12). The whole year if omitted. */
  month?: number;
  units: string;
  yAxisLabel: string;
  title: string;
  subtitle: string;
}

export default function ProfileChart({
  series,
  month,
  units,
  yAxisLabel,
  title,
  subtitle,
}: ProfileChartProps) {
  const titleId = useId();
  const { parentRef, width, height } = useParentSize({ debounceTime: 0 });
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  // The x-axis is in hours of the year, so daily values are 24 apart.
  const pointCount = series[0]?.values.length ?? HOURS_PER_YEAR;
  const hoursPerPoint = HOURS_PER_YEAR / pointCount;
  const isDaily = hoursPerPoint === 24;
  const [startHour, endHour] = monthHourRange(month);
  const firstIndex = startHour / hoursPerPoint;
  const lastIndex = endHour / hoursPerPoint - 1;
  const xTicks =
    month == null
      ? MONTH_STARTS
      : DAY_TICKS.map((day) => hourOfYear(month, day, 0)).filter((hour) => hour < endHour);

  const plotWidth = Math.max(0, width - MARGIN.left - MARGIN.right);
  const titleWidth = Math.max(0, width - 2 * TITLE_PADDING_X);
  const titleLines = useText({ children: title, width: titleWidth, style: TITLE_TEXT_STYLE })
    .wordsByLines.length;
  const extraTitleHeight = Math.max(0, titleLines - 1) * TITLE_LINE_HEIGHT;
  const marginTop = TITLE_BAND + extraTitleHeight;
  const plotHeight = Math.max(0, height - marginTop - MARGIN.bottom);

  const { xScale, yScale } = useMemo(() => {
    const shown = series.flatMap((s) => s.values.slice(firstIndex, lastIndex + 1));
    const values = extent(shown.filter(Number.isFinite)) as [number, number];
    return {
      xScale: scaleLinear<number>({
        domain: [startHour, lastIndex * hoursPerPoint],
        range: [0, plotWidth],
      }),
      yScale: scaleLinear<number>({
        domain: values[0] == null ? [0, 1] : values,
        range: [plotHeight, 0],
        nice: true,
      }),
    };
  }, [series, startHour, firstIndex, lastIndex, hoursPerPoint, plotWidth, plotHeight]);

  const handlePointerMove = (event: React.PointerEvent<SVGRectElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const index = Math.round(xScale.invert(event.clientX - rect.left) / hoursPerPoint);
    setHoverIndex(Math.min(Math.max(index, firstIndex), lastIndex));
  };

  const hoverHour = hoverIndex != null ? hoverIndex * hoursPerPoint : null;
  const hoverX = hoverHour != null ? xScale(hoverHour) : 0;
  // Left edge of each key item (swatch, gap, label, gap), centered under the plot.
  const keyOffsets = useMemo(() => {
    const widths = series.map(
      (s) => SWATCH_WIDTH + 6 + (getStringWidth(s.label, KEY_TEXT_STYLE) ?? 80) + KEY_GAP
    );
    const total = widths.reduce((sum, w) => sum + w, 0) - KEY_GAP;
    const start = Math.max(0, (plotWidth - total) / 2);
    return widths.map((_, i) => start + widths.slice(0, i).reduce((sum, w) => sum + w, 0));
  }, [series, plotWidth]);
  const keyY = plotHeight + X_AXIS_HEIGHT + KEY_HEIGHT / 2;

  return (
    <div className={styles.root}>
      <div ref={parentRef} className={styles.chartContainer}>
        {width > 0 && height > 0 && (
          <svg width={width} height={height} role="img" aria-labelledby={titleId}>
            <title id={titleId}>{`${title}. ${subtitle}`}</title>
            <Text
              className={styles.title}
              x={width / 2}
              y={12}
              width={titleWidth}
              lineHeight={TITLE_LINE_HEIGHT}
              textAnchor="middle"
              verticalAnchor="start"
              style={TITLE_TEXT_STYLE}
            >
              {title}
            </Text>
            <text
              className={styles.subtitle}
              x={width / 2}
              y={46 + extraTitleHeight}
              textAnchor="middle"
            >
              {subtitle}
            </text>
            <Group left={MARGIN.left} top={marginTop}>
              {series.map((s, i) => {
                return (
                  <g key={s.id} transform={`translate(${keyOffsets[i]}, ${keyY})`}>
                    <line x1={0} x2={SWATCH_WIDTH} stroke={s.color} strokeWidth={3} />
                    <text
                      className={styles.keyLabel}
                      x={SWATCH_WIDTH + 6}
                      dy="0.35em"
                      style={KEY_TEXT_STYLE}
                    >
                      {s.label}
                    </text>
                  </g>
                );
              })}

              <GridRows
                className={styles.grid}
                scale={yScale}
                width={plotWidth}
                numTicks={Y_TICK_COUNT}
              />
              {/* A line at each label except the first, which the y-axis already marks. */}
              <GridColumns
                className={styles.grid}
                scale={xScale}
                height={plotHeight}
                tickValues={xTicks.slice(1)}
              />
              <AxisLeft
                scale={yScale}
                numTicks={Y_TICK_COUNT}
                hideAxisLine
                hideTicks
                label={yAxisLabel}
                labelClassName={styles.axisLabel}
                labelOffset={48}
                tickLabelProps={() => ({
                  className: styles.tickLabel,
                  dx: -6,
                  dy: "0.32em",
                  textAnchor: "end",
                })}
              />
              <AxisBottom
                top={plotHeight}
                scale={xScale}
                tickValues={xTicks}
                tickFormat={(h) => (month == null ? formatMonth(Number(h)) : formatDay(Number(h)))}
                axisLineClassName={styles.axisLine}
                hideTicks
                tickLabelProps={() => ({
                  className: styles.tickLabel,
                  textAnchor: "start",
                  dy: "0.9em",
                })}
              />

              {series.map((s) => (
                <LinePath
                  key={s.id}
                  data={s.values.slice(firstIndex, lastIndex + 1)}
                  x={(_, i) => xScale((firstIndex + i) * hoursPerPoint)}
                  y={(v) => yScale(v)}
                  defined={(v) => Number.isFinite(v)}
                  stroke={s.color}
                  strokeWidth={s.width ?? LINE_WIDTH}
                  className={styles.line}
                />
              ))}

              {hoverHour != null && (
                <line
                  className={styles.hoverGuide}
                  x1={hoverX}
                  x2={hoverX}
                  y1={0}
                  y2={plotHeight}
                />
              )}
              <rect
                width={plotWidth}
                height={plotHeight}
                fill="transparent"
                onPointerMove={handlePointerMove}
                onPointerLeave={() => setHoverIndex(null)}
              />
            </Group>
          </svg>
        )}

        {hoverIndex != null && hoverHour != null && (
          <div
            className={styles.tooltip}
            style={{
              top: marginTop,
              left: MARGIN.left + hoverX,
              transform:
                hoverX > plotWidth / 2 ? "translateX(calc(-100% - 12px))" : "translateX(12px)",
            }}
          >
            <div className={styles.tooltipTitle}>
              {isDaily ? formatDay(hoverHour) : formatHour(hoverHour)}
            </div>
            {series.map((s) => (
              <div key={s.id} className={styles.tooltipRow}>
                <span className={styles.swatch} style={{ background: s.color }} aria-hidden />
                <span className={styles.tooltipLabel}>{s.label}</span>
                <span className={styles.tooltipValue}>
                  {formatValue(s.values[hoverIndex] ?? NaN, units)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
