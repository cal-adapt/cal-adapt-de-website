import {
  CLIMATE_STORIES_HREF,
  climateStories,
  type ClimateStory,
  DASHBOARD_CLIMATE_STORIES_HREF,
} from "@/config/climate-stories";
import { climateVariables } from "@/config/climate-variables";
import { FEEDBACK_URL } from "@/config/constants";
import { featureFlags } from "@/config/feature-flags";

export const FOOTER_CONTACT_EMAIL = "support@cal-adapt.org";

type FeatureFlagKey = keyof typeof featureFlags;

export interface NavLink {
  id: string;
  label: string;
  href: string;
  external?: boolean;
  featureFlag?: FeatureFlagKey;
  children?: readonly NavLink[];
  supportsMobile?: boolean;
  description?: string;
  shortcuts?: readonly NavLink[];
  beta?: boolean;
}

export interface NavGroup {
  id: string;
  label: string;
  links: readonly NavLink[];
}

export function isNavLinkEnabled(link: NavLink): boolean {
  return link.featureFlag == null || featureFlags[link.featureFlag];
}

const CLIMATE_STORIES_FLAG = "__FF_CLIMATE_STORIES__" satisfies FeatureFlagKey;
const RESOURCES_HREF = "/resources";
const DATA_METHODS_HREF = `${RESOURCES_HREF}/data-methods`;
const DASHBOARD_DATA_METHODS_HREF = "/dashboard/data-methods";
const DATA_DOWNLOAD_HREF = "/dashboard/data-download-tool";
const ANALYTICS_GUIDANCE_URL = "https://analytics.cal-adapt.org/guidance/";

const dataDownloadPackages = [
  {
    id: "data-download-loca2-county",
    label: "LOCA2 county data",
    href: `${DATA_DOWNLOAD_HREF}/loca2-county`,
  },
  {
    id: "data-download-standard-year",
    label: "Standard year",
    href: `${DATA_DOWNLOAD_HREF}/standard-year`,
  },
  {
    id: "data-download-typical-met-year",
    label: "Typical meteorological year",
    href: `${DATA_DOWNLOAD_HREF}/typical-met-year`,
  },
  {
    id: "data-download-xmy-persist",
    label: "Extreme Year (Persistence)",
    href: `${DATA_DOWNLOAD_HREF}/xmy-persist`,
  },
  {
    id: "data-download-xmy-shock",
    label: "Extreme Year (Shock)",
    href: `${DATA_DOWNLOAD_HREF}/xmy-shock`,
  },
] as const satisfies readonly NavLink[];

const dataMethodsPages = [
  {
    id: "data-methods-annual-climate-projections",
    label: climateVariables["annual-temperature-and-precipitation"].label,
    href: `${DATA_METHODS_HREF}/annual-climate-projections`,
    featureFlag: "__FF_ANNUAL_CLIMATE_PROJECTIONS__",
  },
  {
    id: "data-methods-extreme-heat-days",
    label: climateVariables["extreme-heat-days-and-warm-nights"].label,
    href: `${DATA_METHODS_HREF}/extreme-heat-days`,
  },
  {
    id: "data-methods-extreme-heat-season",
    label: climateVariables["extreme-heat-season"].label,
    href: `${DATA_METHODS_HREF}/extreme-heat-season`,
  },
  {
    id: "data-methods-extreme-precipitation",
    label: climateVariables["extreme-precipitation"].label,
    href: `${DATA_METHODS_HREF}/extreme-precipitation`,
  },
  {
    id: "data-methods-fire-weather",
    label: climateVariables["fire-weather"].label,
    href: `${DATA_METHODS_HREF}/fire-weather`,
  },
  {
    id: "data-methods-heat-waves",
    label: climateVariables["heat-waves"].label,
    href: `${DATA_METHODS_HREF}/heat-waves`,
  },
  {
    id: "data-methods-hdd-cdd",
    label: climateVariables["heating-and-cooling-degree-days"].label,
    href: `${DATA_METHODS_HREF}/hdd-cdd`,
    featureFlag: "__FF_HDD_CDD__",
  },
  {
    id: "data-methods-renewables",
    label: climateVariables["solar-and-wind-resource-droughts"].label,
    href: `${DATA_METHODS_HREF}/renewables`,
  },
] as const satisfies readonly NavLink[];

const enabledDataMethodsPages = dataMethodsPages.filter(isNavLinkEnabled);

export type DataMethodsPageId = (typeof dataMethodsPages)[number]["id"];

export const navLinks = {
  home: {
    id: "home",
    label: "Home",
    href: "/",
  },
  climateStories: {
    id: "climate-stories",
    label: "Climate Stories",
    href: CLIMATE_STORIES_HREF,
    featureFlag: CLIMATE_STORIES_FLAG,
    children: climateStories.map((story) => ({
      id: story.id,
      label: story.label ?? story.title,
      href: story.href,
      featureFlag: CLIMATE_STORIES_FLAG,
    })),
  },
  allClimateStories: {
    id: "all-climate-stories",
    label: "All Stories",
    href: CLIMATE_STORIES_HREF,
    featureFlag: CLIMATE_STORIES_FLAG,
  },
  allTools: {
    id: "all-tools",
    label: "All Tools",
    href: "/tools",
  },
  allResources: {
    id: "all-resources",
    label: "All Resources",
    href: RESOURCES_HREF,
  },
  climateMetricsMap: {
    id: "climate-metrics-map",
    label: "Climate Metrics Map",
    href: "/dashboard/climate-metrics-map",
    description:
      "Explore maps of projected temperature, precipitation, and other climate metrics across California.",
  },
  dataDownload: {
    id: "data-download-tool",
    label: "Data Download Tool",
    href: DATA_DOWNLOAD_HREF,
    description:
      "Download climate projection data by county and region in formats ready for analysis.",
    shortcuts: dataDownloadPackages,
  },
  extremeHeatDays: {
    id: "extreme-heat-days",
    label: "Extreme Heat",
    href: "/dashboard/extreme-heat-days",
    featureFlag: "__FF_EXTREME_HEAT_DAYS__",
    description: "See how often and how intensely extreme heat is projected to affect your area.",
    beta: true,
  },
  hddCdd: {
    id: "hdd-cdd",
    label: "Heating & Cooling Degree Days",
    href: "/dashboard/hdd-cdd",
    featureFlag: "__FF_HDD_CDD__",
    description:
      "See how indoor heating and cooling needs are projected to change through 2099 in your area.",
    beta: true,
  },
  annualClimateProjections: {
    id: "annual-climate-projections",
    label: "Annual Climate Projections",
    href: "/dashboard/annual-climate-projections",
    featureFlag: "__FF_ANNUAL_CLIMATE_PROJECTIONS__",
    beta: true,
  },
  renewablesVisualizer: {
    id: "renewables-visualizer",
    label: "Renewables Visualizer",
    href: "/dashboard/renewables-visualizer",
    description:
      "See when solar and wind energy availability is projected to drop, shown as resource drought days per month.",
    beta: true,
  },
  dataMethods: {
    id: "data-methods",
    label: "Data Methods",
    href: DATA_METHODS_HREF,
    featureFlag: "__FF_DATA_METHODS__",
    children: enabledDataMethodsPages,
    description:
      "Learn how Cal-Adapt's climate data and metrics are produced, calculated, and defined for our tools.",
    shortcuts: (
      [
        "data-methods-extreme-heat-days",
        "data-methods-extreme-precipitation",
        "data-methods-fire-weather",
        "data-methods-extreme-heat-season",
        "data-methods-heat-waves",
        "data-methods-hdd-cdd",
        "data-methods-renewables",
      ] as const
    ).flatMap((id) => enabledDataMethodsPages.filter((page) => page.id === id)),
  },
  about: {
    id: "about",
    label: "About",
    href: "/about",
  },
  glossary: {
    id: "glossary",
    label: "Glossary",
    href: `${RESOURCES_HREF}/glossary`,
    featureFlag: "__FF_GLOSSARY__",
    supportsMobile: true,
    description:
      "Definitions of climate science and data terms used throughout the Cal-Adapt tools.",
  },
  fourthAssessment: {
    id: "fourth-assessment",
    label: "4th Assessment Cal-Adapt",
    href: "https://cmip5.cal-adapt.org",
    external: true,
  },
  guidance: {
    id: "guidance",
    label: "Guidance",
    href: ANALYTICS_GUIDANCE_URL,
    external: true,
  },
  moreGuidance: {
    id: "more-guidance",
    label: "Scientific Guidance",
    href: ANALYTICS_GUIDANCE_URL,
    external: true,
    description:
      "Guidance on selecting and applying climate projections for planning and research.",
  },
  data: {
    id: "data",
    label: "Data Docs",
    href: "https://analytics.cal-adapt.org/data/",
    external: true,
    description: "Technical documentation for accessing and working with Cal-Adapt data.",
  },
  contact: {
    id: "contact",
    label: "Contact Us",
    href: `mailto:${FOOTER_CONTACT_EMAIL}`,
    external: true,
  },
  giveFeedback: {
    id: "give-feedback",
    label: "Give Feedback",
    href: FEEDBACK_URL,
    external: true,
  },
} as const satisfies Record<string, NavLink>;

/** The dashboard copy of the Climate Stories pages, which stays live for existing links. */
export const dashboardStoriesLink: NavLink = {
  ...navLinks.allClimateStories,
  href: DASHBOARD_CLIMATE_STORIES_HREF,
  supportsMobile: true,
};

/** The dashboard copies of the Resources pages, which the tools and the old stories link to. */
export const dashboardResourceLinks = {
  dataMethods: {
    id: navLinks.dataMethods.id,
    label: navLinks.dataMethods.label,
    href: DASHBOARD_DATA_METHODS_HREF,
    featureFlag: navLinks.dataMethods.featureFlag,
    children: enabledDataMethodsPages.map((page) => ({
      ...page,
      href: page.href.replace(DATA_METHODS_HREF, DASHBOARD_DATA_METHODS_HREF),
    })),
  },
  glossary: { ...navLinks.glossary, href: "/dashboard/glossary" },
} as const satisfies Record<string, NavLink>;

const enabledTools = [
  navLinks.climateMetricsMap,
  navLinks.dataDownload,
  navLinks.extremeHeatDays,
  navLinks.hddCdd,
  navLinks.renewablesVisualizer,
].filter(isNavLinkEnabled);

export const navSections = {
  tools: {
    id: "tools",
    label: "Tools",
    links: [navLinks.allTools, ...enabledTools],
  },
  climateStories: {
    id: "climate-stories",
    label: "Climate Stories",
    links: [navLinks.allClimateStories, ...navLinks.climateStories.children].filter(
      isNavLinkEnabled
    ),
  },
  resources: {
    id: "resources",
    label: "Resources",
    links: [
      navLinks.allResources,
      navLinks.dataMethods,
      navLinks.glossary,
      navLinks.moreGuidance,
      navLinks.data,
    ].filter(isNavLinkEnabled),
  },
} as const satisfies Record<string, NavGroup>;

export type NavSectionId = (typeof navSections)[keyof typeof navSections]["id"];

export interface NavSection extends NavGroup {
  id: NavSectionId;
}

export const enabledNavSections: readonly NavSection[] = Object.values(navSections).filter(
  (section) => section.links.length > 0
);

export interface NavMenu extends NavSection {
  landing?: NavLink;
  phoneNote?: string;
  mega?: NavMega;
}

export interface NavMegaColumn {
  id: string;
  heading: string;
  links: readonly NavLink[];
}

export interface NavMega {
  columns: readonly NavMegaColumn[];
  featuredStory?: ClimateStory;
  allLink?: NavLink;
  trailingLinks?: readonly NavLink[];
}

function navMenu(
  section: NavSection,
  {
    landing,
    phoneNote,
    mega,
  }: {
    landing?: NavLink;
    phoneNote?: string;
    mega?: NavMega;
  } = {}
): NavMenu {
  return {
    ...section,
    landing,
    phoneNote,
    mega,
  };
}

export function isBetaLink(link: NavLink): boolean {
  return link.beta === true;
}

function featuredClimateStory(): ClimateStory | undefined {
  if (!isNavLinkEnabled(navLinks.climateStories)) return undefined;
  return climateStories.find((story) => story.isNew) ?? climateStories[0];
}

const toolsMega: NavMega = {
  columns: [
    {
      id: "explore-tools",
      heading: "Visualize & explore",
      links: [
        navLinks.climateMetricsMap,
        navLinks.extremeHeatDays,
        navLinks.hddCdd,
        navLinks.renewablesVisualizer,
      ].filter(isNavLinkEnabled),
    },
    {
      id: "download-data",
      heading: "Download data",
      links: [navLinks.dataDownload].filter(isNavLinkEnabled),
    },
  ].filter((column) => column.links.length > 0),
  featuredStory: featuredClimateStory(),
  allLink: navLinks.allTools,
};

const resourcesMega: NavMega = {
  columns: [
    {
      id: "methods",
      heading: "Methods",
      links: [navLinks.dataMethods].filter(isNavLinkEnabled),
    },
    {
      id: "guidance-reference",
      heading: "Guidance & reference",
      links: [navLinks.moreGuidance, navLinks.data, navLinks.glossary].filter(isNavLinkEnabled),
    },
  ].filter((column) => column.links.length > 0),
  allLink: navLinks.allResources,
  trailingLinks: [navLinks.fourthAssessment],
};

export const navMenus: readonly NavMenu[] = [
  navMenu(navSections.tools, {
    phoneNote: "Open the tools on a tablet or computer.",
    mega: toolsMega,
  }),
  navMenu(navSections.climateStories, { landing: navLinks.allClimateStories }),
  navMenu(navSections.resources, { mega: resourcesMega }),
].filter((menu) => menu.links.length > 0);

export const standaloneNavLinks: readonly NavLink[] = [navLinks.about].filter(isNavLinkEnabled);

export interface SiteMapColumn {
  id: string;
  label: string;
  links: readonly NavLink[];
}

export const siteMapColumns: readonly SiteMapColumn[] = [
  {
    id: "tools",
    label: navSections.tools.label,
    links: navSections.tools.links,
  },
  {
    id: "climate-stories",
    label: navSections.climateStories.label,
    links: navSections.climateStories.links,
  },
  {
    id: "resources",
    label: navSections.resources.label,
    links: navSections.resources.links,
  },
  {
    id: "about",
    label: navLinks.about.label,
    links: [navLinks.about, navLinks.contact, navLinks.giveFeedback, navLinks.fourthAssessment],
  },
].filter((column) => column.links.length > 0);

export type ToolId =
  | (typeof enabledTools)[number]["id"]
  | (typeof navLinks.annualClimateProjections)["id"];

export const toolLinks: readonly NavLink[] = enabledTools;

export const dashboardPages: readonly NavLink[] = [
  dashboardStoriesLink,
  ...toolLinks,
  navLinks.annualClimateProjections,
  dashboardResourceLinks.dataMethods,
  dashboardResourceLinks.glossary,
].filter(isNavLinkEnabled);
