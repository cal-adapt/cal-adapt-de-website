import type { MDXProps } from "mdx/types";
import type { ComponentType } from "react";

import AnnualClimateProjections from "@/app/dashboard/data-methods/annual-climate-projections/page.mdx";
import ExtremeHeatDays from "@/app/dashboard/data-methods/extreme-heat-days/page.mdx";
import ExtremeHeatSeason from "@/app/dashboard/data-methods/extreme-heat-season/page.mdx";
import ExtremePrecipitation from "@/app/dashboard/data-methods/extreme-precipitation/page.mdx";
import FireWeather from "@/app/dashboard/data-methods/fire-weather/page.mdx";
import HddCdd from "@/app/dashboard/data-methods/hdd-cdd/page.mdx";
import HeatWaves from "@/app/dashboard/data-methods/heat-waves/page.mdx";
import Renewables from "@/app/dashboard/data-methods/renewables/page.mdx";
import type { DataMethodsPageId } from "@/config/navigation";

/** The dashboard's data methods pages, whose content the Resources pages share. */
export const METHOD_PAGES: Readonly<Record<DataMethodsPageId, ComponentType<MDXProps>>> = {
  "data-methods-annual-climate-projections": AnnualClimateProjections,
  "data-methods-extreme-heat-days": ExtremeHeatDays,
  "data-methods-extreme-heat-season": ExtremeHeatSeason,
  "data-methods-extreme-precipitation": ExtremePrecipitation,
  "data-methods-fire-weather": FireWeather,
  "data-methods-heat-waves": HeatWaves,
  "data-methods-hdd-cdd": HddCdd,
  "data-methods-renewables": Renewables,
};
