import { type ClimateVariableId, climateVariables } from "@/config/climate-variables";
import {
  dashboardResourceLinks,
  type DataMethodsPageId,
  isNavLinkEnabled,
  type NavLink,
  navLinks,
} from "@/config/navigation";

export const DATA_METHODS_INTRO =
  "Data methods explain how each climate variable in Cal-Adapt is calculated, from the original climate model output to the transformed data product that you see in our tools. Search for a variable or browse by topic to see the data used, the calculation steps, and what the results mean.";

/** Filter keywords, in the order their chips are shown. */
export const DATA_METHODS_TAGS = [
  "Energy demand",
  "Extreme heat",
  "Precipitation",
  "Renewable energy",
  "Temperature",
  "Wildfire",
] as const;

export type DataMethodsTag = (typeof DATA_METHODS_TAGS)[number];

interface DataMethodsDetails {
  /** The variable, or group of variables, the page covers. */
  variable: ClimateVariableId;
  /** Keywords shown on the row and as filter chips above the list. */
  tags: readonly DataMethodsTag[];
}

type DataMethodsPage = NavLink & { id: DataMethodsPageId };

export interface DataMethodsEntry {
  page: NavLink;
  /** One-line description of what the page's variables measure. */
  summary: string;
  tags: readonly DataMethodsTag[];
}

const DETAILS_BY_PAGE: Record<DataMethodsPageId, DataMethodsDetails> = {
  "data-methods-annual-climate-projections": {
    variable: "annual-temperature-and-precipitation",
    tags: ["Precipitation", "Temperature"],
  },
  "data-methods-extreme-heat-days": {
    variable: "extreme-heat-days-and-warm-nights",
    tags: ["Extreme heat"],
  },
  "data-methods-heat-waves": { variable: "heat-waves", tags: ["Extreme heat"] },
  "data-methods-extreme-heat-season": { variable: "extreme-heat-season", tags: ["Extreme heat"] },
  "data-methods-extreme-precipitation": {
    variable: "extreme-precipitation",
    tags: ["Precipitation"],
  },
  "data-methods-fire-weather": { variable: "fire-weather", tags: ["Wildfire"] },
  "data-methods-hdd-cdd": { variable: "heating-and-cooling-degree-days", tags: ["Energy demand"] },
  "data-methods-renewables": {
    variable: "solar-and-wind-resource-droughts",
    tags: ["Renewable energy"],
  },
};

function toEntry<Page extends DataMethodsPage>(page: Page) {
  const { variable, tags } = DETAILS_BY_PAGE[page.id];
  return { page, tags, summary: climateVariables[variable].description };
}

/** One entry per data methods page enabled in this environment, in display order. */
export const dataMethodsEntries = navLinks.dataMethods.children.map(toEntry);

/** The same entries, linking to the dashboard pages. */
export const dashboardDataMethodsEntries = dashboardResourceLinks.dataMethods.children.map(toEntry);

/** Href of a dashboard data methods page, or undefined when the section or that page is off. */
export function dataMethodsHref(id: DataMethodsPageId): string | undefined {
  if (!isNavLinkEnabled(dashboardResourceLinks.dataMethods)) return undefined;
  return dashboardDataMethodsEntries.find((entry) => entry.page.id === id)?.page.href;
}
