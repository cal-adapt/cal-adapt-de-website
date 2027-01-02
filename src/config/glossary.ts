import { featureFlags } from "@/config/feature-flags";
import { dashboardResourceLinks, type NavLink, navLinks } from "@/config/navigation";
import { resolveSelections } from "@/lib/hdd-cdd/options";
import { selectionsToSearchParams } from "@/lib/hdd-cdd/search-params";
import { isExternalUrl } from "@/utils/url";

export const GLOSSARY_INTRO = "Definitions of the climate terms used across the Cal-Adapt tools.";

/**
 * A link to a tool or reference where the term is used; pages on this site
 * are listed under "Open in" and outside links under "Read more". Pass a
 * `navLinks` entry for pages on this site, so the link is dropped while that
 * page's feature flag is off.
 */
export type GlossaryLink = Pick<NavLink, "label" | "href" | "featureFlag"> & { id?: string };

export interface GlossaryEntry {
  /** URL-safe slug, also used as the entry's anchor on the glossary page. */
  id: string;
  term: string;
  abbreviation?: string;
  /** Plain text; link another entry with `[link text](#entry-id)`. */
  definition: string;
  /** Related tools or references. Keep to two or three. */
  links?: readonly GlossaryLink[];
}

/** Like `isNavLinkEnabled`, for links that are not full nav entries. */
export function isGlossaryLinkEnabled(link: GlossaryLink): boolean {
  return link.featureFlag == null || featureFlags[link.featureFlag];
}

/** Link to the Heating & Cooling Degree Days tool, opened on the given variable. */
export function hddCddToolLink(climateVariable: "cdd" | "hdd"): GlossaryLink {
  const query = selectionsToSearchParams(resolveSelections({ climateVariable })).toString();

  return {
    ...navLinks.hddCdd,
    href: query ? `${navLinks.hddCdd.href}?${query}` : navLinks.hddCdd.href,
  };
}

/** Link to the Data Methods page explaining how a term's data is calculated. */
function dataMethodsLink(page: "hdd-cdd" | "renewables"): GlossaryLink {
  return {
    id: navLinks.dataMethods.id,
    label: navLinks.dataMethods.label,
    href: `${dashboardResourceLinks.dataMethods.href}/${page}`,
  };
}

/** Link to a guidance page on the Cal-Adapt: Analytics Engine website. */
function analyticsEngineLink(href: string): GlossaryLink {
  return { label: "Cal-Adapt: Analytics Engine", href };
}

/** Link to a Cal-Adapt methods white paper (PDF). */
function whitePaperLink(href: string): GlossaryLink {
  return { label: "Cal-Adapt white paper", href };
}

const DEGREE_DAYS_GUIDANCE_LINK = analyticsEngineLink(
  "https://analytics.cal-adapt.org/scientific-guidance/heat-metrics.html#cooling-and-heating-degree-days"
);

const entries = [
  {
    id: "bias-adjustment",
    term: "Bias adjustment",
    definition:
      "Various techniques applied to global climate model output to adjust for systematic errors (or biases). For example, a bias adjustment can be applied to model output which underestimates extreme precipitation events, or temperatures that are consistently too high. There are several sources of model biases that bias adjustment can adjust for, including spatial resolutions that are not fine enough to resolve all types of weather phenomena, or because model formulations rely on simplifications of physical processes.",
    links: [
      analyticsEngineLink(
        "https://analytics.cal-adapt.org/scientific-guidance/general-climate-guidance/#what-is-bias-correction"
      ),
    ],
  },
  {
    id: "climakitae",
    term: "climakitae",
    definition:
      "An open-source Python library that contains functionality to work with cloud-optimized gridded climate data. It includes basic tools for creating data objects and visualizations, as well as more advanced tools that support various applications of climate data including analyzing extreme events, understanding regional responses at different global warming levels, and describing uncertainty across different simulations. climakitae stands for “climate toolkit Analytics Engine”.",
    links: [
      { label: "climakitae on GitHub", href: "https://github.com/cal-adapt/climakitae" },
      {
        label: "climakitae documentation",
        href: "https://cal-adapt.github.io/climakitae/dev/",
      },
      analyticsEngineLink("https://analytics.cal-adapt.org/data-tools/python-tools.html"),
    ],
  },
  {
    id: "cmip6",
    term: "CMIP6",
    definition:
      "The Coupled Model Intercomparison Project, Phase 6 is a coordinated international effort to produce climate model output with consistent standards in areas such as variable naming and experimental design. This consistency allows different models to be compared to each other more easily. CMIP6 is the latest generation of global climate models (ca. 2020), used in the Intergovernmental Panel on Climate Change Sixth Assessment Report (IPCC AR6), and in California’s Fifth Climate Change Assessment.",
    links: [
      { label: "CMIP6 (WCRP)", href: "https://wcrp-cmip.org/cmip-phases/cmip6/" },
      {
        label: "IPCC Sixth Assessment Report",
        href: "https://www.ipcc.ch/report/sixth-assessment-report-cycle/",
      },
    ],
  },
  {
    id: "cooling-degree-days",
    term: "Cooling degree days",
    abbreviation: "CDDs",
    definition:
      "Cooling degree days (CDDs) measure how much and for how long outdoor temperatures exceed a specific threshold, indicating the need for indoor cooling. For each day, CDDs are calculated as the number of degrees the day’s temperature is above the chosen base temperature; days that do not exceed the threshold are assigned zero. The threshold (commonly 65°F) represents the temperature above which cooling is typically required.",
    links: [hddCddToolLink("cdd"), dataMethodsLink("hdd-cdd"), DEGREE_DAYS_GUIDANCE_LINK],
  },
  {
    id: "dynamical-downscaling",
    term: "Dynamical downscaling",
    definition:
      "A method to generate fine scale spatial resolution data from coarse scale global climate models using a dynamical regional weather model. The regional model uses the global climate model output as the inputs to generate additional projections. Cal-Adapt hosts dynamically downscaled model output created using the Weather Research and Forecasting (WRF) model.",
    links: [
      {
        label: "CMIP6 downscaling using WRF (UCLA)",
        href: "https://atmos.ucla.edu/alexhall/cmip6-downscaling-using-wrf/",
      },
    ],
  },
  {
    id: "era5-reanalysis",
    term: "ERA5 reanalysis",
    definition:
      "A global atmospheric reanalysis produced by the European Centre for Medium-Range Weather Forecasts (ECMWF) as part of the Copernicus Climate Change Service. A reanalysis blends historical observations (from weather stations, satellites, weather balloons, and other sources) with a numerical weather model to create a consistent, gridded record of past atmospheric conditions. ERA5 provides hourly estimates of many variables at roughly 31 km resolution from 1940 to the present, and is widely used as an observation-based reference for evaluating climate models. Because ERA5 represents what the weather was, rather than a simulated climate, it is also used as the input to regional models like WRF to produce historical downscaled data that can be compared with GCM-driven simulations.",
    links: [
      {
        label: "ERA5 dataset (Copernicus)",
        href: "https://cds.climate.copernicus.eu/datasets/reanalysis-era5-single-levels?tab=overview",
      },
      {
        label: "ERA5 reference paper (Hersbach et al., 2020)",
        href: "https://rmets.onlinelibrary.wiley.com/doi/10.1002/qj.3803",
      },
    ],
  },
  {
    id: "extreme-meteorological-year",
    term: "Extreme meteorological year",
    abbreviation: "XMY",
    definition:
      "A one-year climate profile that provides the same set of weather variables as a Typical Meteorological Year (TMY), but intentionally preserves or characterizes extreme weather conditions rather than median ones. The Analytics Engine provides two standardized XMY approaches, a Shock XMY and a Persistence XMY, tailored to different planning use cases.",
    links: [
      whitePaperLink(
        "https://analytics.cal-adapt.org/assets/pdfs/Cal-Adapt-XMY-Methods-White-Paper.pdf"
      ),
      analyticsEngineLink(
        "https://analytics.cal-adapt.org/scientific-guidance/climate_profiles/extreme-met-year.html"
      ),
    ],
  },
  {
    id: "global-warming-level",
    term: "Global warming level",
    abbreviation: "GWL",
    definition:
      "A global warming level (GWL) is defined as the difference in the global mean air temperature from the historical period (defined by Cal-Adapt as the pre-industrial period 1850-1900). Global warming levels are frequently used in international policy discussions (for example, goals to constrain global warming to 1.5 or 2 degrees Celsius). The standard global warming levels are 1.5°C, 2°C, 3°C, and 4°C.",
    links: [
      whitePaperLink("https://analytics.cal-adapt.org/assets/pdfs/Cal-Adapt-GWL-White-Paper.pdf"),
      analyticsEngineLink(
        "https://analytics.cal-adapt.org/scientific-guidance/global-warming-levels.html"
      ),
    ],
  },
  {
    id: "heating-degree-days",
    term: "Heating degree days",
    abbreviation: "HDDs",
    definition:
      "Heating degree days (HDDs) quantify how much and for how long outdoor temperatures fall below a specific threshold, reflecting demand for indoor heating. The base temperature (commonly 65°F) approximates the point at which heating becomes necessary.",
    links: [hddCddToolLink("hdd"), dataMethodsLink("hdd-cdd"), DEGREE_DAYS_GUIDANCE_LINK],
  },
  {
    id: "internal-variability",
    term: "Internal variability",
    definition:
      "Internal variability represents the natural (stochastic) variations in the Earth’s climate, due to interactions between the atmosphere, ocean, land surface, and sea ice. In global climate models with multiple simulations, this uncertainty can result in slightly different outputs based on small differences in the model’s physical processes design.",
  },
  {
    id: "loca2",
    term: "LOCA2",
    definition:
      "Localized Constructed Analogs, version 2 (LOCA2), is a [statistical downscaling](#statistical-downscaling) method developed at Scripps Institution of Oceanography, UC San Diego. LOCA2 produces fine-scale daily climate data from coarser global climate model output by identifying historical weather patterns in observations that best match each day of a model’s output, then using them to construct the downscaled field. The method is applied to CMIP6 global climate models (GCMs). Cal-Adapt hosts a California-specific implementation, LOCA2-Hybrid, which applies the LOCA2 statistical downscaling method to the dynamically-downscaled WRF simulations.",
    links: [
      analyticsEngineLink(
        "https://analytics.cal-adapt.org/scientific-guidance/WRF-vs-LOCA2-Hybrid.html"
      ),
      {
        label: "LOCA2-Hybrid for California (UCSD)",
        href: "https://loca.ucsd.edu/loca-version-2-for-california-ca-may-2023/",
      },
    ],
  },
  {
    id: "resource-drought",
    term: "Resource drought",
    definition:
      "A period during which the generation potential of a renewable energy source falls well below what is typical for that time of year. A solar resource drought refers to reduced photovoltaic generation; causes can include cloudiness, wildfire smoke, and/or high temperatures. A wind resource drought refers to reduced wind power generation caused by still or calm conditions. Resource droughts are identified relative to a location’s reference production.",
    links: [navLinks.renewablesVisualizer, dataMethodsLink("renewables")],
  },
  {
    id: "shared-socioeconomic-pathways",
    term: "Shared socioeconomic pathways",
    abbreviation: "SSPs",
    definition:
      "Shared socioeconomic pathways are inputs into the latest generation of IPCC reports which describe potential pathways the world could take in terms of features such as political, economic, and other societal dynamics and choices which impact greenhouse gas emissions. Cal-Adapt has multiple data sources with several SSPs, including SSP2-4.5, SSP3-7.0, and SSP5-8.5.",
    links: [
      {
        label: "Carbon Brief explainer",
        href: "https://www.carbonbrief.org/explainer-how-shared-socioeconomic-pathways-explore-future-climate-change/",
      },
    ],
  },
  {
    id: "standard-year",
    term: "Standard year",
    definition:
      "A standard year is one year of hourly data that represents a statistical percentile of meteorological conditions for a location over a set amount of time (30 years). For example, for each hour of the year, the 90th percentile is taken across the same hour of the year from each of the 30 years of data. A standard year can be generated for any climate variable (temperature, solar radiation, etc.), any desired percentile (median and extremes), and for any location of interest.",
    links: [
      analyticsEngineLink(
        "https://analytics.cal-adapt.org/scientific-guidance/climate_profiles/standard-year.html"
      ),
    ],
  },
  {
    id: "statistical-downscaling",
    term: "Statistical downscaling",
    definition:
      "A method to generate fine scale spatial resolution data outputs from coarser scale global climate models using statistical relationships between the coarse global climate model output and observed climatological conditions. Cal-Adapt hosts statistically downscaled model output from LOCA2-Hybrid.",
    links: [
      {
        label: "LOCA2-Hybrid for California (UCSD)",
        href: "https://loca.ucsd.edu/loca-version-2-for-california-ca-may-2023/",
      },
    ],
  },
  {
    id: "typical-meteorological-year",
    term: "Typical meteorological year",
    abbreviation: "TMY",
    definition:
      "A typical meteorological year (TMY) is a complete set of meteorological variables at a given location for every hour in a year. TMYs are used in some building and energy system modeling applications to describe typical annual weather conditions at a specific location.",
    links: [
      analyticsEngineLink(
        "https://analytics.cal-adapt.org/scientific-guidance/climate_profiles/typical-met-year.html"
      ),
    ],
  },
  {
    id: "wrf",
    term: "WRF",
    definition:
      "The Weather Research and Forecasting (WRF) model is an open-source regional weather and climate model developed by the National Center for Atmospheric Research and partner institutions. WRF is a physics-based model that simulates atmospheric processes at fine spatial scales over a limited area. Cal-Adapt’s hourly, high-resolution data for California and surrounding regions were [dynamically downscaled](#dynamical-downscaling) from CMIP6 global climate models (GCMs) using the WRF model.",
    links: [
      analyticsEngineLink(
        "https://analytics.cal-adapt.org/scientific-guidance/WRF-vs-LOCA2-Hybrid.html"
      ),
      { label: "WRF model (NCAR)", href: "https://www.mmm.ucar.edu/models/wrf" },
    ],
  },
] as const satisfies readonly GlossaryEntry[];

export type GlossaryId = (typeof entries)[number]["id"];

/** All glossary entries, alphabetical by term, with only the links enabled in this environment. */
export const glossaryEntries: readonly GlossaryEntry[] = entries
  .map(
    (entry: GlossaryEntry): GlossaryEntry => ({
      ...entry,
      links: entry.links?.filter(isGlossaryLinkEnabled),
    })
  )
  .sort((a, b) => a.term.localeCompare(b.term));

/** The same entries, with their Data Methods links pointing at the Resources pages. */
export const resourcesGlossaryEntries: readonly GlossaryEntry[] = glossaryEntries.map((entry) => ({
  ...entry,
  links: entry.links?.map((link) => ({
    ...link,
    href: link.href.replace(dashboardResourceLinks.dataMethods.href, navLinks.dataMethods.href),
  })),
}));

/** An entry's links, with pages on this site apart from outside reading. */
export function splitGlossaryLinks({ links = [] }: GlossaryEntry) {
  return {
    siteLinks: links.filter((link) => !isExternalUrl(link.href)),
    outsideLinks: links.filter((link) => isExternalUrl(link.href)),
  };
}

/** A link to another entry inside a definition, written `[link text](#entry-id)`. */
const DEFINITION_LINK = /\[([^\]]+)\]\(#([a-z0-9-]+)\)/g;

/** A run of definition text, linking to another entry when `id` is set. */
export interface DefinitionPart {
  text: string;
  /** Checked against the entry ids by a test, since definitions are plain strings. */
  id?: GlossaryId;
}

/** Splits a definition into plain text and links to other entries. */
export function definitionParts(definition: string): DefinitionPart[] {
  const parts: DefinitionPart[] = [];
  let last = 0;

  for (const match of definition.matchAll(DEFINITION_LINK)) {
    if (match.index > last) parts.push({ text: definition.slice(last, match.index) });
    parts.push({ text: match[1], id: match[2] as GlossaryId });
    last = match.index + match[0].length;
  }
  if (last < definition.length) parts.push({ text: definition.slice(last) });

  return parts;
}

/** The definition as plain text, with link markup removed. */
export function plainDefinition(entry: GlossaryEntry): string {
  return entry.definition.replace(DEFINITION_LINK, "$1");
}

/** The definition's first sentence, for short previews like story popups. */
export function glossaryEntrySummary(entry: GlossaryEntry): string {
  const definition = plainDefinition(entry);
  return definition.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? definition;
}

/** Term with its abbreviation, e.g. "Cooling degree days (CDDs)". */
export function glossaryEntryLabel(entry: GlossaryEntry): string {
  return entry.abbreviation ? `${entry.term} (${entry.abbreviation})` : entry.term;
}

function normalize(text: string): string {
  return text.toLowerCase().replace(/\s+/g, " ").trim();
}

/**
 * Entries matching every whitespace-separated word in `query` (case-insensitive
 * substring match against the term, abbreviation and definition text).
 */
export function filterGlossaryEntries(
  all: readonly GlossaryEntry[],
  query: string
): readonly GlossaryEntry[] {
  const words = normalize(query).split(" ").filter(Boolean);

  return all.filter((entry) => {
    const text = normalize(`${glossaryEntryLabel(entry)} ${plainDefinition(entry)}`);
    return words.every((word) => text.includes(word));
  });
}

export interface GlossaryLetterGroup {
  letter: string;
  entries: readonly GlossaryEntry[];
}

/** Groups entries (already alphabetical) under the first letter of their term. */
export function groupGlossaryEntriesByLetter(
  all: readonly GlossaryEntry[]
): readonly GlossaryLetterGroup[] {
  const groups: { letter: string; entries: GlossaryEntry[] }[] = [];

  for (const entry of all) {
    const letter = entry.term.charAt(0).toUpperCase();
    const last = groups.at(-1);

    if (last?.letter === letter) {
      last.entries.push(entry);
    } else {
      groups.push({ letter, entries: [entry] });
    }
  }

  return groups;
}
