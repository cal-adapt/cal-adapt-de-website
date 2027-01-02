export const CLIMATE_STORIES_HREF = "/climate-stories";

/** The old pages, which stay live for existing links. */
export const DASHBOARD_CLIMATE_STORIES_HREF = "/dashboard/climate-stories";

interface ClimateStoryBase {
  /** Reserved URL segment; only published stories get a route. */
  slug: string;
  id: string;
  title: string;
  hazard: string;
  summary: string;
  /** The text on the story's card at `/climate-stories`. */
  teaser: string;
  /** The story's photo, as paths under `public/`. Decorative, so no alt text. */
  image?: { webp: string; fallback: string };
}

export interface ClimateStory extends ClimateStoryBase {
  status: "published";
  /** Short name for sidebar/nav. Falls back to `title` when omitted. */
  label?: string;
  href: string;
  /** Shown on the story's page once it is set. */
  published?: string;
  lastUpdated: string;
  isNew?: boolean;
  /** Opens the story, before its sections. */
  intro: string;
}

/** Catalog-only teaser: no route, nav entry, or sitemap entry. */
export interface UpcomingClimateStory extends ClimateStoryBase {
  status: "coming-soon";
}

export type ClimateStoryEntry = ClimateStory | UpcomingClimateStory;

type ClimateStoryDefinition = Omit<ClimateStory, "href"> | UpcomingClimateStory;

/** Catalog display order. */
const climateStoryDefinitions = [
  {
    status: "published",
    slug: "extreme-heat",
    id: "climate-story-extreme-heat",
    title: "Extreme Heat in California",
    label: "Extreme Heat",
    hazard: "Heat",
    lastUpdated: "October 16, 2026",
    isNew: true,
    image: {
      webp: "/img/climate-stories/extreme-heat.webp",
      fallback: "/img/climate-stories/extreme-heat.jpg",
    },
    summary:
      "An overview of how extreme heat is projected to impact California in the coming decades, and how Cal-Adapt data and tools can be used to explore these changes.",
    teaser:
      "It shows how extreme heat days, heat waves, warm nights, and the extreme heat season are projected to change, and what those changes could mean for electricity demand and public safety.",
    intro:
      "This climate story provides an overview of some of the ways that extreme heat is projected to impact California in the coming decades, and highlights how the data and tools on Cal-Adapt can be used to learn about these projected changes. As you move through the page, explore the interactive visualizations to see how extreme heat will impact your community.",
  },
  {
    status: "coming-soon",
    slug: "precipitation",
    id: "climate-story-precipitation",
    title: "Extreme Precipitation in California",
    hazard: "Precipitation",
    image: {
      webp: "/img/climate-stories/precipitation.webp",
      fallback: "/img/climate-stories/precipitation.jpg",
    },
    summary:
      "Explore present-day and future extreme precipitation events with Cal-Adapt’s projections and learn how these changes impact California.",
    teaser:
      "It will explore present-day and future extreme precipitation events and how those changes could affect communities and infrastructure.",
  },
] as const satisfies readonly ClimateStoryDefinition[];

function toEntry(definition: ClimateStoryDefinition): ClimateStoryEntry {
  switch (definition.status) {
    case "published":
      return { ...definition, href: `${CLIMATE_STORIES_HREF}/${definition.slug}` };
    case "coming-soon":
      return definition;
    default: {
      const unhandled: never = definition;
      throw new Error(`Unhandled climate story status: ${JSON.stringify(unhandled)}`);
    }
  }
}

/** Every story in display order, for the pages that list them. */
export const climateStoryCatalog: readonly ClimateStoryEntry[] =
  climateStoryDefinitions.map(toEntry);

/** Published stories: drive routes, nav, and sitemap. */
export const climateStories: readonly ClimateStory[] = climateStoryCatalog.filter(
  (story): story is ClimateStory => story.status === "published"
);

export type ClimateStorySlug = Extract<
  (typeof climateStoryDefinitions)[number],
  { status: "published" }
>["slug"];

/** The story's old address, in the dashboard. */
export function dashboardStoryHref(slug: string): string {
  return `${DASHBOARD_CLIMATE_STORIES_HREF}/${slug}`;
}

export function getClimateStory(slug: string): ClimateStory | undefined {
  return climateStories.find((story) => story.slug === slug);
}

export const STORIES_HEADLINE =
  "Climate stories explain how climate change is expected to affect California.";

export const STORIES_INTRO =
  "Each story starts with the big picture, such as how much hotter or wetter conditions are projected to become. It then shows why those changes matter for the energy sector and for communities across the state. Short explanations and interactive visuals let you see what the science says and explore what it could mean where you live.";

export const STORIES_HOW = {
  heading: "How a story works",
  lead: "Every story is built on Cal-Adapt’s climate projections, and each figure links to the tool and data behind it. You can begin with a statewide overview, then open any figure in the matching tool to see the same information for your county or city. You can also change the threshold, location, or time period, download the results, and read about the underlying data.",
  angles:
    "Stories also look at a topic from several angles, because no single chart or metric tells the whole story. The extreme heat story, for example, looks at the following:",
  examples: [
    "how often extremely hot days occur",
    "how long and how frequent heat waves are",
    "how warm nights limit the chance to cool off",
    "how the heat season is stretching earlier and later in the year",
    "how all of this drives electricity demand",
  ],
  close:
    "Each angle adds something different. Together they give planners, researchers, and policymakers a fuller picture of what to prepare for.",
};

export const STORIES_AUDIENCE = {
  heading: "Who stories are for",
  text: "Stories are written for anyone who wants to understand climate change impacts in California. If you work in planning, energy, research, or policy, a story is a good way to find the Cal-Adapt tools and metrics most relevant to your work. If you’re simply curious, it’s an approachable way to learn what the science says without needing a technical background.",
};
