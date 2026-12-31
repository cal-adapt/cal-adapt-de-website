"use client";

import { type ReactNode, useCallback, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { maxIndex, minIndex } from "d3";
import type { MDXComponents, MDXContent } from "mdx/types";

import ChartFrame from "@/components/common/charts/ChartFrame";
import Callout from "@/components/common/content/Callout";
import CitationLinks from "@/components/common/content/CitationLinks";
import InterpretSection from "@/components/common/content/InterpretSection";
import Badge from "@/components/common/ui/Badge";
import DownloadMenu from "@/components/common/ui/DownloadMenu";
import Link from "@/components/common/ui/Link";
import PageLayout from "@/components/dashboard/PageLayout";
import GlossaryTerm from "@/components/glossary/GlossaryTerm";
import { navLinks } from "@/config/navigation";
import { useStacSeries } from "@/hooks/use-stac-series";
import {
  formatChartExportFilename,
  formatChartSubtitle,
  formatChartTitle,
  formatMonthDifference,
} from "@/lib/climate-profiles/format";
import {
  type ClimateProfilesSelections,
  getVariable,
  monthDifferencesShock,
  profileColor,
  type ProfileId,
  profileLabel,
  STATIONS_COLLECTION,
  usesAdvancedSelections,
  withDefaultAdvanced,
} from "@/lib/climate-profiles/options";
import {
  dailyValues,
  fetchProfiles,
  monthlyDifferences,
  type ProfileSet,
  searchFiltersKey,
} from "@/lib/climate-profiles/profiles";
import {
  selectionsFromSearchParams,
  selectionsToSearchParams,
} from "@/lib/climate-profiles/search-params";
import { fetchStationOptions, stationLabelFor } from "@/lib/climate-profiles/stations";
import { exportSvgAsPng } from "@/utils/export-chart";
import { downloadUrlAsFile, downloadUrlsAsZip } from "@/utils/file";

import PersistenceXmyCopy from "./copy/persistence-xmy.mdx";
import ShockXmyCopy from "./copy/shock-xmy.mdx";
import TmyCopy from "./copy/tmy.mdx";
import Controls from "./Controls";
import ProfileChart, { type ChartSeries, type MonthNotes } from "./ProfileChart";

import styles from "./ClimateProfiles.module.scss";

const CHART_SOURCE = "Source: Cal-Adapt\nData: Climate Profiles (Eagle Rock Analytics)";

function toSeries(
  set: ProfileSet,
  id: ProfileId,
  selections: ClimateProfilesSelections
): ChartSeries | null {
  const hourly = set.profiles[id]?.[selections.variable];
  if (!hourly) return null;
  const { timeStep } = selections;
  const values = timeStep === "hourly" ? hourly : dailyValues(hourly, timeStep);
  return { id, label: profileLabel(id, selections), color: profileColor(id), values };
}

/** Closes the XMY "About" sections. */
function ModelsNote() {
  return (
    <Callout kind="note" label="Note on models">
      <p>
        While averaging the data across simulations is okay for TMYs, it should be avoided for XMYs.
        Each simulation places its heat waves and cold snaps at different times, so an average
        smooths out the very events an XMY is built to capture.
      </p>
    </Callout>
  );
}

/**
 * "How to interpret this figure": a shared description of the chart, then
 * profile-specific content passed in from each profile's MDX copy.
 */
function ViewerInterpret({ children }: { children?: ReactNode }) {
  return (
    <InterpretSection title="How to interpret this figure">
      <p>
        Each chart line shows one year of hourly or daily values for the selected profile, model and
        warming level. Profiles are stitched together from different years, so the x-axis shows the
        time of year, not a specific year. Hover over the chart to see the value at a given time.
      </p>
      {children}
    </InterpretSection>
  );
}

/** "About" and "How to interpret" copy for the selected profile, based on the Analytics Engine guidance. */
const COPY_BY_PROFILE: Record<ProfileId, MDXContent> = {
  tmy: TmyCopy,
  "hot-shock": ShockXmyCopy,
  "cold-shock": ShockXmyCopy,
  "hot-persistence": PersistenceXmyCopy,
  "cold-persistence": PersistenceXmyCopy,
};

// Render the copy inline: skip the site-wide MDX wrapper (page container + article).
const COPY_MDX_COMPONENTS: MDXComponents = {
  wrapper: ({ children }) => <>{children}</>,
  InterpretSection,
  Callout,
  GlossaryTerm,
  Link,
  ViewerInterpret,
  ModelsNote,
};

const COPY_ID = "cp-profile-copy";

/** The selected profile, with the TMY behind it when "Compare with TMY" is on. */
function viewerProfileIds(selections: ClimateProfilesSelections): ProfileId[] {
  const { profile, compareTmy } = selections;
  return compareTmy && profile !== "tmy" ? ["tmy", profile] : [profile];
}

// Thinner lines when comparing, so the TMY shows through the XMY drawn on top of it.
const COMPARED_LINE_WIDTH = 0.5;
// Daily values don't overlap as densely, so they can use a thicker line.
const DAILY_LINE_WIDTH = 1.5;

function buildSeries(set: ProfileSet | null, selections: ClimateProfilesSelections): ChartSeries[] {
  if (!set) return [];
  const ids = viewerProfileIds(selections);
  const comparing = ids.length > 1;
  const daily = selections.timeStep !== "hourly";
  const width = daily ? DAILY_LINE_WIDTH : comparing ? COMPARED_LINE_WIDTH : undefined;
  return ids
    .map((id) => toSeries(set, id, selections))
    .filter((s): s is ChartSeries => s != null)
    .map((s) => ({ ...s, width }));
}

/** How far a shock XMY is from the TMY in each month, for the hovered month's tooltip. */
function buildMonthNotes(
  set: ProfileSet | null,
  selections: ClimateProfilesSelections
): MonthNotes | null {
  const { profile, monthDifferences } = selections;
  const shock = monthDifferencesShock(selections);
  if (!shock || !monthDifferences) return null;
  const xmy = set?.profiles[profile]?.temperature;
  const tmy = set?.profiles.tmy?.temperature;
  if (!xmy || !tmy) return null;

  const differences = monthlyDifferences(xmy, tmy, shock === "hot" ? "daily-max" : "daily-min");
  return {
    color: profileColor(profile),
    // Start on the biggest difference, so turning this on shows something right away.
    initialMonth: (shock === "hot" ? maxIndex(differences) : minIndex(differences)) + 1,
    notes: differences.map((difference, i) => formatMonthDifference(i + 1, difference, shock)),
  };
}

export default function ClimateProfiles() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const selections = useMemo(() => selectionsFromSearchParams(searchParams), [searchParams]);
  const handleSelectionsChange = useCallback(
    (next: ClimateProfilesSelections) => {
      const qs = selectionsToSearchParams(next).toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router]
  );

  // Advanced view starts open when a shared link already uses an advanced selection.
  const [advanced, setAdvanced] = useState(() => usesAdvancedSelections(selections));
  // Turning advanced view off returns its selections to their defaults.
  const handleAdvancedChange = useCallback(
    (on: boolean) => {
      setAdvanced(on);
      if (!on) handleSelectionsChange(withDefaultAdvanced(selections));
    },
    [handleSelectionsChange, selections]
  );

  const result = useStacSeries(searchFiltersKey(selections), (signal) =>
    fetchProfiles(selections, { signal })
  );
  const series = useMemo(() => buildSeries(result.data, selections), [result.data, selections]);
  const monthNotes = useMemo(
    () => buildMonthNotes(result.data, selections),
    [result.data, selections]
  );
  const variable = getVariable(selections.variable);
  const stations = useStacSeries(STATIONS_COLLECTION, () =>
    fetchStationOptions(STATIONS_COLLECTION)
  );
  const stationOptions = stations.data ?? [];
  const stationLabel = stationLabelFor(selections.station, stationOptions);
  const title = formatChartTitle(selections, stationLabel);
  const ProfileCopy = COPY_BY_PROFILE[selections.profile];

  const chartContainerRef = useRef<HTMLDivElement | null>(null);
  const canExportChart = result.status === "success" && series.length > 0;
  const handleExportChart = useCallback(() => {
    const svg = chartContainerRef.current?.querySelector<SVGSVGElement>("svg");
    if (!svg) return;
    const ids = viewerProfileIds(selections);
    const monthNote = svg.querySelector("desc")?.textContent;
    exportSvgAsPng(svg, formatChartExportFilename(selections, ids, stationLabel), {
      footnote: monthNote ? `${monthNote}\n${CHART_SOURCE}` : CHART_SOURCE,
    }).catch((error) => {
      console.error("[climate-profiles] chart export failed:", error);
    });
  }, [selections, stationLabel]);

  // "Data" downloads the source CSV of each profile on the chart, zipped when comparing.
  const handleDownloadData = useCallback(() => {
    const urls = result.data?.sourceUrls;
    if (!urls) return;
    const ids = viewerProfileIds(selections);
    const download =
      ids.length > 1
        ? downloadUrlsAsZip(
            ids.map((id) => urls[id]),
            formatChartExportFilename(selections, ids, stationLabel, new Date(), "zip")
          )
        : downloadUrlAsFile(urls[ids[0]], urls[ids[0]].split("/").pop() ?? `${ids[0]}.csv`);
    download.catch((error) => {
      console.error("[climate-profiles] data download failed:", error);
    });
  }, [result.data, selections, stationLabel]);

  return (
    <PageLayout
      title={
        <>
          {navLinks.climateProfiles.label}
          <Badge variant="blue" size="lg" className={styles.betaBadge}>
            Beta
          </Badge>
        </>
      }
      citationTitle={navLinks.climateProfiles.label}
    >
      <div className={styles.intro}>
        <p className={styles.introCopy}>
          Explore climate profile data and their energy-sector applications using this tool.
        </p>
        <p className={styles.introCopy}>
          A climate profile is one year of hour-by-hour weather (temperature, sunlight, wind, and
          more) for a single location. Energy planners use profiles to see how conditions change
          through the day and across seasons, which affects how much power people use and produce.
          These profiles are computer-simulated weather, not observations or forecasts. They show
          what a typical or extreme year could look like at different levels of global warming, from
          today&apos;s climate to mid-to-late century.{" "}
          <strong>
            To save the chart as an image or get the underlying data, select Download above the
            chart.
          </strong>
        </p>
        <p className={styles.introCopy}>Cal-Adapt offers two kinds of climate profiles:</p>
        <ul className={styles.introList}>
          <li>
            <GlossaryTerm id="typical-meteorological-year">
              Typical meteorological years (TMYs)
            </GlossaryTerm>{" "}
            represent median conditions and are widely used for energy modeling, simulating solar
            energy conversion systems, and evaluating building standards and energy efficiency.
          </li>
          <li>
            <GlossaryTerm id="extreme-meteorological-year">
              Extreme meteorological years (XMYs)
            </GlossaryTerm>{" "}
            provide the same weather variables but intentionally preserve extreme weather events,
            such as heat waves and cold snaps, within a one-year climate profile.
          </li>
        </ul>
      </div>

      <div className={styles.workspace}>
        <div className={styles.viewArea}>
          <div className={styles.chartActions}>
            <DownloadMenu
              items={[
                { id: "chart", label: "Figure (.png)", onSelect: handleExportChart },
                {
                  id: "data",
                  label: viewerProfileIds(selections).length > 1 ? "Data (.zip)" : "Data (.csv)",
                  onSelect: handleDownloadData,
                },
              ]}
              disabled={!canExportChart}
              disabledTitle="Download is available once the chart data loads"
            />
          </div>
          <ChartFrame
            status={result.status}
            hasData={series.length > 0}
            errorMessage={result.errorMessage}
            onRetry={result.retry}
            loadingLabel="Loading climate profiles"
            errorContent={
              result.timedOut
                ? `Loading climate profiles for ${stationLabel} is taking longer than expected. Try again.`
                : `We couldn't load climate profiles for ${stationLabel}. Check your connection and try again.`
            }
            noDataContent={`No ${variable.label.toLowerCase()} data is available for these selections.`}
            source={CHART_SOURCE}
            chartContainerRef={chartContainerRef}
            ariaLabel={title}
          >
            <ProfileChart
              series={series}
              monthNotes={monthNotes}
              units={variable.units}
              yAxisLabel={`${variable.label} (${variable.units})`}
              title={title}
              subtitle={formatChartSubtitle(selections)}
            />
          </ChartFrame>
        </div>
        <aside className={styles.controlsArea} aria-label="Chart controls">
          <Controls
            selections={selections}
            onChange={handleSelectionsChange}
            stationOptions={stationOptions}
            stationsFailed={stations.status === "error"}
            advanced={advanced}
            onAdvancedChange={handleAdvancedChange}
            disabled={result.status === "loading"}
          />
        </aside>
      </div>

      <div id={COPY_ID} className={styles.profileCopy}>
        <ProfileCopy components={COPY_MDX_COMPONENTS} />
      </div>
      {/* Keyed so it re-linkifies bibliography URLs after each profile switch. */}
      <CitationLinks key={selections.profile} articleId={COPY_ID} />
    </PageLayout>
  );
}
