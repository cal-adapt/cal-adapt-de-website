"use client";

import { useCallback, useMemo, useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { CHART_SOURCE } from "@/components/common/charts/ChartFrame";
import BetaFeedbackAlert from "@/components/common/content/BetaFeedbackAlert";
import Callout from "@/components/common/content/Callout";
import InterpretSection from "@/components/common/content/InterpretSection";
import Badge from "@/components/common/ui/Badge";
import DownloadMenu from "@/components/common/ui/DownloadMenu";
import Link from "@/components/common/ui/Link";
import PageLayout from "@/components/dashboard/PageLayout";
import GlossaryTerm from "@/components/glossary/GlossaryTerm";
import { dataMethodsHref } from "@/config/data-methods";
import { navLinks } from "@/config/navigation";
import { useStacSeries } from "@/hooks/use-stac-series";
import { formatChartExportFilename, formatDataExportFilename } from "@/lib/hdd-cdd/format";
import { type HddCddSelections, regionLabelFor } from "@/lib/hdd-cdd/options";
import { selectionsFromSearchParams, selectionsToSearchParams } from "@/lib/hdd-cdd/search-params";
import { fetchHddCddSeries, hasRenderableSeries, searchFiltersKey } from "@/lib/hdd-cdd/series";
import { exportSvgAsPng } from "@/utils/export-chart";
import { downloadUrlAsFile } from "@/utils/file";

import ChartView from "./ChartView";
import Controls from "./Controls";

import styles from "./HddCdd.module.scss";

const METHODS_HREF = dataMethodsHref("data-methods-hdd-cdd");

const CHART_INFO = (
  <>
    <p>
      This time series chart shows how annual cooling degree days (CDD) or heating degree days
      (HDD), calculated from climate model simulations, are projected to change through the
      twenty-first century, based on the location selected. Looking from left to right, the axis
      shows time increasing from 1981 to 2099. The shaded area shows the range in values modeled for
      each year to visualize the uncertainty in these HDD/CDD estimates.
    </p>
    <Callout kind="example" label="Example interpretation">
      <p>
        In a selected region, the average number of CDDs per year is 1,400 historically, and it
        increases to around 2,000 CDDs per year on average in 2040-2060. This is roughly a 40%
        increase in CDDs and shows how rising temperatures can be linked to greater demand for
        electricity to meet indoor cooling needs.
      </p>
    </Callout>
    {METHODS_HREF && (
      <p>
        For details on how these metrics are calculated, see the{" "}
        <Link href={METHODS_HREF}>data methods</Link>.
      </p>
    )}
  </>
);

export default function HddCdd() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const selections = useMemo(() => selectionsFromSearchParams(searchParams), [searchParams]);
  const locationLabel = regionLabelFor(selections);

  const handleSelectionsChange = useCallback(
    (next: HddCddSelections) => {
      const qs = selectionsToSearchParams(next).toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router]
  );

  const seriesResult = useStacSeries(searchFiltersKey(selections), (signal) =>
    fetchHddCddSeries(selections, { signal })
  );
  const isLoading = seriesResult.status === "loading";

  const chartContainerRef = useRef<HTMLDivElement | null>(null);
  const canExportChart = hasRenderableSeries(seriesResult.data, selections.climateVariable);
  const handleExportChart = useCallback(() => {
    const svg = chartContainerRef.current?.querySelector<SVGSVGElement>("svg");
    if (!svg) return;
    exportSvgAsPng(svg, formatChartExportFilename(selections.climateVariable, locationLabel), {
      footnote: CHART_SOURCE,
    }).catch((error) => {
      console.error("[hdd-cdd] chart export failed:", error);
    });
  }, [selections.climateVariable, locationLabel]);

  const seriesData = seriesResult.data;
  const handleDownloadData = useCallback(() => {
    if (!seriesData) return;
    downloadUrlAsFile(
      seriesData.sourceCsvUrl,
      formatDataExportFilename(selections.climateVariable, locationLabel)
    ).catch((error) => {
      console.error("[hdd-cdd] data download failed:", error);
    });
  }, [seriesData, selections.climateVariable, locationLabel]);

  return (
    <PageLayout
      title={
        <>
          {navLinks.hddCdd.label}
          <Badge variant="blue" size="lg" className={styles.betaBadge}>
            Beta
          </Badge>
        </>
      }
      citationTitle={navLinks.hddCdd.label}
    >
      <BetaFeedbackAlert />

      <div className={styles.intro}>
        <p className={styles.introCopy}>
          <GlossaryTerm id="heating-degree-days">Heating Degree Days (HDDs)</GlossaryTerm> and{" "}
          <GlossaryTerm id="cooling-degree-days">Cooling Degree Days (CDDs)</GlossaryTerm> are
          measures of the average daily temperature departure from a 65°F threshold. These metrics
          are used to translate outdoor temperatures into estimated energy demand from indoor
          heating and cooling. HDDs quantify how much and how long outdoor temperatures fall below
          65°F, reflecting demand for indoor heating. CDDs quantify how much and how long outdoor
          temperatures exceed 65°F, reflecting demand for indoor cooling.
        </p>
        <p className={styles.introCopy}>
          Cooling is a major driver of peak electricity demand in California, so looking at
          projected HDD and CDD values can help energy utilities understand how peak demand will
          change in the future.
        </p>
      </div>

      <div className={styles.workspace}>
        <div className={styles.viewArea}>
          <div className={styles.chartActions}>
            <DownloadMenu
              items={[
                { id: "chart", label: "Figure (.png)", onSelect: handleExportChart },
                { id: "data", label: "Data (.csv)", onSelect: handleDownloadData },
              ]}
              disabled={isLoading || !canExportChart}
              disabledTitle="Download is available once the chart data loads"
            />
          </div>
          <ChartView
            selections={selections}
            series={seriesResult}
            chartContainerRef={chartContainerRef}
          />
        </div>
        <aside className={styles.controlsArea} aria-label="Chart controls">
          <Controls
            selections={selections}
            onChange={handleSelectionsChange}
            disabled={isLoading}
          />
        </aside>
      </div>

      <InterpretSection title="How to interpret this figure">{CHART_INFO}</InterpretSection>
    </PageLayout>
  );
}
