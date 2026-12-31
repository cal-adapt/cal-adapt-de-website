"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import type { MDXComponents, MDXContent } from "mdx/types";

import { CHART_SOURCE } from "@/components/common/charts/ChartFrame";
import BetaFeedbackAlert from "@/components/common/content/BetaFeedbackAlert";
import CitationLinks from "@/components/common/content/CitationLinks";
import InterpretSection from "@/components/common/content/InterpretSection";
import Badge from "@/components/common/ui/Badge";
import CitationBox from "@/components/common/ui/CitationBox";
import DownloadMenu from "@/components/common/ui/DownloadMenu";
import Link from "@/components/common/ui/Link";
import Tabs, { type TabItem } from "@/components/common/ui/Tabs";
import PageLayout from "@/components/dashboard/PageLayout";
import { dataMethodsHref } from "@/config/data-methods";
import { type DataMethodsPageId, navLinks } from "@/config/navigation";
import { useStacSeries } from "@/hooks/use-stac-series";
import {
  fetchHeatChartData,
  hasRenderableChartData,
  sourceCsvUrlOf,
} from "@/lib/extreme-heat-days/chart-data";
import {
  formatChartExportFilename,
  formatDataExportFilename,
} from "@/lib/extreme-heat-days/format";
import { type ExtremeHeatDaysSelections, hasTableView } from "@/lib/extreme-heat-days/options";
import {
  selectionsFromSearchParams,
  selectionsToSearchParams,
  viewFromSearchParams,
  type ViewMode,
} from "@/lib/extreme-heat-days/search-params";
import { searchFiltersKey } from "@/lib/extreme-heat-days/series";
import { formatHeatTableCsv } from "@/lib/extreme-heat-days/table";
import { formatIsoDateLong } from "@/utils/date";
import { exportElementAsPng, exportSvgAsPng } from "@/utils/export-chart";
import { downloadFile, downloadUrlAsFile } from "@/utils/file";

import ExtremeHeatDaysCopy from "./copy/extreme-heat-days.mdx";
import ExtremeHeatSeasonCopy from "./copy/extreme-heat-season.mdx";
import HeatWaveFrequencyCopy from "./copy/heat-wave-frequency.mdx";
import HeatWaveLengthCopy from "./copy/heat-wave-length.mdx";
import WarmNightsCopy from "./copy/warm-nights.mdx";
import ChartView from "./ChartView";
import Controls from "./Controls";
import TableView from "./TableView";

import styles from "./ExtremeHeatDays.module.scss";

const CHART_TAB: TabItem<ViewMode> = {
  value: "chart",
  label: "Chart",
  tabId: "ehd-tab-chart",
  panelId: "ehd-panel-chart",
};

const TABLE_TAB: TabItem<ViewMode> = {
  value: "table",
  label: "Table",
  tabId: "ehd-tab-table",
  panelId: "ehd-panel-table",
};

const VIEW_TABS: readonly TabItem<ViewMode>[] = [CHART_TAB, TABLE_TAB];

/** Tabs for a variable that can't be shown as a table. */
const CHART_ONLY_TABS: readonly TabItem<ViewMode>[] = [
  CHART_TAB,
  { ...TABLE_TAB, disabled: true, hint: "Not available" },
];

/** Per-variable "About" and "How to interpret" copy, authored in MDX so
 *  `[@key]` citations resolve against `public/references.bib` at build time. */
const COPY_BY_VARIABLE: Record<string, MDXContent> = {
  "extreme-heat-days": ExtremeHeatDaysCopy,
  "warm-nights": WarmNightsCopy,
  "extreme-heat-season": ExtremeHeatSeasonCopy,
  "heat-wave-frequency": HeatWaveFrequencyCopy,
  "heat-wave-length": HeatWaveLengthCopy,
};

/** Closing line of a variable's copy, pointing to its data methods page.
 *  Renders nothing when that page is off in this environment. */
function DataMethodsNote({ page }: { page: DataMethodsPageId }) {
  const href = dataMethodsHref(page);
  if (!href) return null;

  return (
    <p>
      For details on how this metric is calculated, see the <Link href={href}>data methods</Link>.
    </p>
  );
}

// Render the copy inline: skip the site-wide MDX wrapper (page container + article).
const COPY_MDX_COMPONENTS: MDXComponents = {
  wrapper: ({ children }) => <>{children}</>,
  InterpretSection,
  DataMethodsNote,
};

const COPY_ID = "ehd-variable-copy";

// Manually bump date when the tool is meaningfully updated
const LAST_UPDATED_ISO = "2026-09-01";

export default function ExtremeHeatDays() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const selections = useMemo(() => selectionsFromSearchParams(searchParams), [searchParams]);
  const selectedView = viewFromSearchParams(searchParams);
  const VariableCopy =
    COPY_BY_VARIABLE[selections.climateVariable] ?? COPY_BY_VARIABLE["extreme-heat-days"];

  const updateUrl = (nextSelections: ExtremeHeatDaysSelections, nextView: ViewMode) => {
    const qs = selectionsToSearchParams(nextSelections, nextView).toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  // A chart-only variable keeps `view=table` in the URL, so the table comes back with the next one.
  const canShowTable = hasTableView(selections.climateVariable);
  const view = canShowTable ? selectedView : "chart";

  const seriesResult = useStacSeries(searchFiltersKey(selections), (signal) =>
    fetchHeatChartData(selections, { signal })
  );
  const isLoading = seriesResult.status === "loading";

  // Download plumbing; the menu lives in the tabs row here, but what it
  // exports is rendered by `ChartView` or `TableView` into this container.
  const chartContainerRef = useRef<HTMLDivElement | null>(null);
  const canExportChart = hasRenderableChartData(seriesResult.data);
  const handleExportFigure = useCallback(() => {
    const container = chartContainerRef.current;
    if (!container) return;
    const filename = formatChartExportFilename(selections);
    let exported: Promise<void>;
    if (view === "table") {
      exported = exportElementAsPng(container, filename);
    } else {
      const svg = container.querySelector<SVGSVGElement>("svg");
      if (!svg) return;
      exported = exportSvgAsPng(svg, filename, { footnote: CHART_SOURCE });
    }
    exported.catch((error) => {
      console.error("[extreme-heat-days] figure export failed:", error);
    });
  }, [view, selections]);

  const chartData = seriesResult.data;
  const handleDownloadData = useCallback(() => {
    if (!chartData) return;
    const filename = formatDataExportFilename(selections);
    // The table view downloads the table as shown; the chart view, its source CSV.
    if (view === "table" && chartData.kind === "bar") {
      const csv = formatHeatTableCsv(chartData.series, selections.climateVariable);
      downloadFile(URL.createObjectURL(new Blob([csv], { type: "text/csv" })), filename);
      return;
    }
    downloadUrlAsFile(sourceCsvUrlOf(chartData), filename).catch((error) => {
      console.error("[extreme-heat-days] data download failed:", error);
    });
  }, [view, chartData, selections]);

  return (
    <PageLayout
      title={
        <>
          {navLinks.extremeHeatDays.label}
          <Badge variant="blue" size="lg" className={styles.betaBadge}>
            Beta
          </Badge>
        </>
      }
    >
      <BetaFeedbackAlert />

      <div className={styles.intro}>
        <p className={styles.introCopy}>
          Explore how extreme heat in California is projected to change as the climate warms. Choose
          a climate variable, a temperature threshold, and a location to see how often extreme heat
          is projected to occur, when in the year it tends to occur, or how long heat waves are
          projected to last, at different levels of global warming.
        </p>
      </div>

      <div className={styles.workspace}>
        <div className={styles.viewArea}>
          <div className={styles.tabsRow}>
            <Tabs
              value={view}
              onChange={(nextView) => updateUrl(selections, nextView)}
              tabs={canShowTable ? VIEW_TABS : CHART_ONLY_TABS}
              label="View"
            />
            <div className={styles.tabsRowActions}>
              <DownloadMenu
                items={[
                  { id: "chart", label: "Figure (.png)", onSelect: handleExportFigure },
                  { id: "data", label: "Data (.csv)", onSelect: handleDownloadData },
                ]}
                disabled={isLoading || !canExportChart}
                disabledTitle="Download is available once the chart data loads"
              />
            </div>
          </div>
          {view === "chart" ? (
            <ChartView
              id={CHART_TAB.panelId}
              labelledBy={CHART_TAB.tabId}
              selections={selections}
              series={seriesResult}
              chartContainerRef={chartContainerRef}
            />
          ) : (
            <TableView
              id={TABLE_TAB.panelId}
              labelledBy={TABLE_TAB.tabId}
              selections={selections}
              series={seriesResult}
              chartContainerRef={chartContainerRef}
            />
          )}
        </div>
        <aside className={styles.controlsArea} aria-label="Chart controls">
          <Controls
            selections={selections}
            onChange={(next) => updateUrl(next, selectedView)}
            disabled={isLoading}
            isTableView={view === "table"}
          />
        </aside>
      </div>

      <div id={COPY_ID} className={styles.variableCopy}>
        <VariableCopy components={COPY_MDX_COMPONENTS} />
      </div>
      {/* Keyed so it re-linkifies bibliography URLs after each variable switch. */}
      <CitationLinks key={selections.climateVariable} articleId={COPY_ID} />

      <footer className={styles.pageFooter}>
        <CitationBox title={navLinks.extremeHeatDays.label} bordered={false} />
        <p className={styles.lastUpdated}>
          Last updated:{" "}
          <time dateTime={LAST_UPDATED_ISO}>{formatIsoDateLong(LAST_UPDATED_ISO)}</time>
        </p>
      </footer>
    </PageLayout>
  );
}
