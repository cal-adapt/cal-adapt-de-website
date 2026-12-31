"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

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
import {
  formatChartExportFilename,
  formatDataExportFilename,
} from "@/lib/annual-climate-projections/format";
import {
  type AnnualClimateProjectionsSelections,
  DEFAULT_SELECTIONS,
  ENSEMBLES,
  regionLabelFor,
  withEnsemble,
} from "@/lib/annual-climate-projections/options";
import {
  selectionsFromSearchParams,
  selectionsToSearchParams,
} from "@/lib/annual-climate-projections/search-params";
import {
  fetchAnnualSeries,
  hasRenderableSeries,
  searchFiltersKey,
} from "@/lib/annual-climate-projections/series";
import { exportSvgAsPng } from "@/utils/export-chart";
import { downloadUrlAsFile, downloadUrlsAsZip } from "@/utils/file";

import ChartView from "./ChartView";
import Controls from "./Controls";

import styles from "./AnnualClimateProjections.module.scss";

const METHODS_HREF = dataMethodsHref("data-methods-annual-climate-projections");
const WRF_VS_LOCA2_GUIDANCE_URL =
  "https://analytics.cal-adapt.org/scientific-guidance/WRF-vs-LOCA2-Hybrid.html";
const EMISSIONS_SCENARIOS_GUIDANCE_URL =
  "https://analytics.cal-adapt.org/scientific-guidance/general-climate-guidance/#sec-about-emissions-scenarios";

export default function AnnualClimateProjections() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const selections = useMemo(() => selectionsFromSearchParams(searchParams), [searchParams]);
  const locationLabel = regionLabelFor(selections);

  // Advanced view starts open when a shared link already uses an advanced selection.
  const [advanced, setAdvanced] = useState(
    selections.ensemble !== DEFAULT_SELECTIONS.ensemble ||
      selections.scenario !== DEFAULT_SELECTIONS.scenario
  );
  const [showSimulations, setShowSimulations] = useState(false);

  const handleSelectionsChange = useCallback(
    (next: AnnualClimateProjectionsSelections) => {
      const qs = selectionsToSearchParams(next).toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router]
  );

  // Turning advanced view off returns to the default ensemble and scenario.
  const handleAdvancedChange = useCallback(
    (on: boolean) => {
      setAdvanced(on);
      if (!on) {
        setShowSimulations(false);
        handleSelectionsChange(withEnsemble(selections, DEFAULT_SELECTIONS.ensemble));
      }
    },
    [handleSelectionsChange, selections]
  );

  const seriesResult = useStacSeries(searchFiltersKey(selections), (signal) =>
    fetchAnnualSeries(selections, { signal })
  );
  const isLoading = seriesResult.status === "loading";

  const chartContainerRef = useRef<HTMLDivElement | null>(null);
  const canExportChart = hasRenderableSeries(seriesResult.data);
  const handleExportChart = useCallback(() => {
    const svg = chartContainerRef.current?.querySelector<SVGSVGElement>("svg");
    if (!svg) return;
    exportSvgAsPng(svg, formatChartExportFilename(selections.climateVariable, locationLabel), {
      footnote: ENSEMBLES[selections.ensemble].chartSource,
    }).catch((error) => {
      console.error("[annual-climate-projections] chart export failed:", error);
    });
  }, [selections.climateVariable, selections.ensemble, locationLabel]);

  // The source CSV behind the chart. For WRF the historical reconstruction is a second CSV, so
  // both go in one zip.
  const seriesData = seriesResult.data;
  const handleDownloadData = useCallback(() => {
    if (!seriesData) return;
    const { sourceCsvUrl, observedCsvUrl } = seriesData;
    const { climateVariable } = selections;
    const download = observedCsvUrl
      ? downloadUrlsAsZip(
          [sourceCsvUrl, observedCsvUrl],
          formatDataExportFilename(climateVariable, locationLabel, "zip")
        )
      : downloadUrlAsFile(
          sourceCsvUrl,
          formatDataExportFilename(climateVariable, locationLabel, "csv")
        );
    download.catch((error) => {
      console.error("[annual-climate-projections] data download failed:", error);
    });
  }, [seriesData, selections, locationLabel]);

  return (
    <PageLayout
      title={
        <>
          {navLinks.annualClimateProjections.label}
          <Badge variant="blue" size="lg" className={styles.betaBadge}>
            Beta
          </Badge>
        </>
      }
      citationTitle={navLinks.annualClimateProjections.label}
    >
      <BetaFeedbackAlert />

      <div className={styles.intro}>
        <p className={styles.introCopy}>
          Explore how annual temperature and precipitation in California are projected to change
          through the end of this century.
        </p>
      </div>

      <div className={styles.workspace}>
        <div className={styles.viewArea}>
          <div className={styles.chartActions}>
            <DownloadMenu
              items={[
                { id: "chart", label: "Figure (.png)", onSelect: handleExportChart },
                {
                  id: "data",
                  label: seriesData?.observedCsvUrl ? "Data (.zip)" : "Data (.csv)",
                  onSelect: handleDownloadData,
                },
              ]}
              disabled={isLoading || !canExportChart}
              disabledTitle="Download is available once the chart data loads"
            />
          </div>
          <ChartView
            selections={selections}
            series={seriesResult}
            chartContainerRef={chartContainerRef}
            showSimulations={showSimulations}
          />
        </div>
        <aside className={styles.controlsArea} aria-label="Chart controls">
          <Controls
            selections={selections}
            onChange={handleSelectionsChange}
            advanced={advanced}
            onAdvancedChange={handleAdvancedChange}
            showSimulations={showSimulations}
            onShowSimulationsChange={setShowSimulations}
            disabled={isLoading}
          />
        </aside>
      </div>

      <InterpretSection title="How to interpret this figure">
        <p>
          This time series chart shows annual average temperature or total annual precipitation for
          the selected location, calculated from climate model simulations. The dark blue line shows
          the model mean, and the shaded light blue area shows the range between the lowest and
          highest simulation in each year, which reflects uncertainty in the projections. The dark
          orange line shows the historical reconstruction data for comparison. Each simulation
          produces its own interannual variability, so warm, cool, wet and dry years fall at
          different times in each model. Looking across many simulations, through the mean and the
          range around it, gives a fuller picture of possible future conditions.
        </p>
        <Callout kind="example" label="Example interpretation">
          <p>
            With average daily high temperature selected, a value of 70°F means that over the course
            of that year, daily highs averaged 70°F. Individual days, especially in summer, may be
            much hotter.
          </p>
        </Callout>
        {METHODS_HREF && (
          <p>
            For details on how these values are calculated, see the{" "}
            <Link href={METHODS_HREF}>data methods</Link>.
          </p>
        )}
      </InterpretSection>

      <InterpretSection title="Comparing with historical data">
        <p>
          Climate models are designed to capture long-term trends and the range of conditions a
          place may experience. They do not produce forecasts of the weather in any specific future
          year. Simulated values from climate models for historical years may not match observed
          weather in those years.
        </p>
        <p>
          The historical reconstruction line shows past weather from 1981 to 2019. This data is
          produced by combining observations with a weather model (
          <GlossaryTerm id="era5-reanalysis" punctuation=").">
            ERA5 reanalysis
          </GlossaryTerm>{" "}
          It can be used to check whether past conditions fall within the range of the simulations.
        </p>
      </InterpretSection>

      <InterpretSection title="Using the advanced view">
        <p>
          The advanced view lets you choose the ensemble type and emissions scenario, and show or
          hide individual simulations. These options are meant for users familiar with climate model
          simulations.
        </p>
        <p>
          The <GlossaryTerm id="statistical-downscaling">statistically downscaled</GlossaryTerm>{" "}
          ensemble includes many more simulations, so its range gives a fuller picture of possible
          outcomes, and it offers three scenarios: SSP2-4.5, SSP3-7.0 and SSP5-8.5. The{" "}
          <GlossaryTerm id="dynamical-downscaling">dynamically downscaled</GlossaryTerm> ensemble
          has 5 bias-adjusted simulations and only SSP3-7.0, but includes more variables and the
          historical reconstruction line. For a simple time series like this one, the choice of
          ensemble matters less, which is why it sits in the advanced view. For more information,
          see the <Link href={WRF_VS_LOCA2_GUIDANCE_URL}>Analytics Engine guidance</Link> on
          choosing between them.
        </p>
        <p>
          <GlossaryTerm id="shared-socioeconomic-pathways">Emissions scenarios</GlossaryTerm>{" "}
          describe possible futures for greenhouse gas emissions, depending on how society, policy
          and the economy change. To learn more, see the{" "}
          <Link href={EMISSIONS_SCENARIOS_GUIDANCE_URL}>Analytics Engine guidance</Link> on
          emissions scenarios.
        </p>
        <p>
          Turning on “Show individual models” draws a line for each simulation. Simulations aren’t
          labeled, because comparing them is an advanced analysis beyond the scope of this tool. To
          access the underlying data, see the{" "}
          {METHODS_HREF ? <Link href={METHODS_HREF}>data methods page</Link> : "data methods page"}.
        </p>
      </InterpretSection>
    </PageLayout>
  );
}
