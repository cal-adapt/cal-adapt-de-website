import { ANALYTICS_ENGINE_NAME, ANALYTICS_ENGINE_URL } from "@/config/constants";
import { isNavLinkEnabled, type NavLink, navLinks, type ToolId } from "@/config/navigation";

export const TOOLS_HEADLINE =
  "Cal-Adapt tools help you explore California’s climate projections without writing code or handling large datasets.";

export const TOOLS_INTRO =
  "You can look at the climate metrics that matter to you, from the whole state down to counties, watersheds, and individual locations. Use them to compare how different regions may be affected, and to take the data into your own reports, analyses, and applications.";

export const TOOLS_IMAGE = {
  webp: "/img/tools/wind-speed-at-100m.webp",
  fallback: "/img/tools/wind-speed-at-100m.png",
  alt: "Map of wind speed over California and the Pacific coast, with stronger winds in darker blue",
  width: 1155,
  height: 632,
  caption: "Wind speed at 100 m",
};

export const TOOLS_EXPLORE = {
  heading: "Explore the tools",
  text: "Our tools are designed for different needs. Some let you visualize projected changes on a map or for a specific place. Others focus on a particular topic, such as extreme heat, energy demand, or renewable energy availability. Others let you download climate data for your area of interest. Choose a tool from the menu to get started, or begin with a climate story for a guided introduction to a topic.",
};

export type ToolPage = NavLink & { id: ToolId };

/** Tools that the page shows together, under one heading. */
export interface ToolGroup {
  heading: string;
  text?: string;
  tools: readonly ToolPage[];
}

export const TOOLS_STANDALONE: ToolGroup = {
  heading: "Standalone tools",
  tools: [
    navLinks.climateMetricsMap,
    navLinks.annualClimateProjections,
    navLinks.renewablesVisualizer,
    navLinks.dataDownload,
  ].filter(isNavLinkEnabled),
};

export const TOOLS_HAZARD: ToolGroup = {
  heading: "Hazard insights",
  text: "Visualize hazard metrics with related tools. Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
  tools: [navLinks.extremeHeatDays, navLinks.hddCdd].filter(isNavLinkEnabled),
};

/** Stands in for a tool that has no description in the navigation yet. */
export const TOOL_PLACEHOLDER = "Lorem ipsum dolor sit amet, consectetur adipiscing elit";

export const TOOLS_COMING = {
  heading: "More tools are on the way",
  text: "We’re developing new tools and bringing over popular tools from the previous Cal-Adapt site. Check back often to see what’s new.",
};

export const TOOLS_BETA = {
  heading: "About beta tools",
  text: "Tools labeled Beta are new Cal-Adapt tools that are still being tested by our users and refined by our scientists and developers. They give you an early look at new ways to explore climate projections, but they may change as we learn what works best.",
  feedback:
    "If something is unclear, doesn’t work the way you expected, or could be more useful for your work, we want to hear about it.",
};

export const TOOLS_ANALYTICS = {
  heading: "Need in-depth guidance or analytics?",
  name: ANALYTICS_ENGINE_NAME,
  href: ANALYTICS_ENGINE_URL,
};
