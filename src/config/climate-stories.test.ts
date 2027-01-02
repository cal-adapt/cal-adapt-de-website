import { describe, expect, it } from "vitest";

import {
  CLIMATE_STORIES_HREF,
  climateStories,
  climateStoryCatalog,
  dashboardStoryHref,
  getClimateStory,
} from "./climate-stories";

describe("getClimateStory", () => {
  it("returns the Extreme Heat story by slug", () => {
    const story = getClimateStory("extreme-heat");
    expect(story?.title).toBe("Extreme Heat in California");
    expect(story?.label).toBe("Extreme Heat");
    expect(story?.href).toBe("/climate-stories/extreme-heat");
    expect(story?.intro.length).toBeGreaterThan(0);
  });

  it("returns undefined for an unknown slug", () => {
    expect(getClimateStory("unknown")).toBeUndefined();
  });

  it("does not resolve coming-soon stories", () => {
    expect(getClimateStory("precipitation")).toBeUndefined();
  });
});

describe("dashboardStoryHref", () => {
  it("keeps the old address of a story", () => {
    expect(dashboardStoryHref("extreme-heat")).toBe("/dashboard/climate-stories/extreme-heat");
  });
});

describe("climateStoryCatalog", () => {
  it("uses unique slugs and ids across published and coming-soon stories", () => {
    const slugs = climateStoryCatalog.map((story) => story.slug);
    const ids = climateStoryCatalog.map((story) => story.id);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("climateStories", () => {
  it("contains only published stories, in catalog order", () => {
    const published = climateStoryCatalog.filter((story) => story.status === "published");
    expect(climateStories).toEqual(published);
  });

  it("derives href from slug", () => {
    for (const story of climateStories) {
      expect(story.href).toBe(`${CLIMATE_STORIES_HREF}/${story.slug}`);
    }
  });
});
