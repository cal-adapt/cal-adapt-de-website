import type { ComponentType } from "react";

import type { ClimateStorySlug } from "@/config/climate-stories";

import ExtremeHeatStory from "./ExtremeHeatStory";
import type { StoryBodyProps } from "./story-parts";

interface ClimateStoryPage {
  Body: ComponentType<StoryBodyProps>;
}

const climateStoryPages = {
  "extreme-heat": {
    Body: ExtremeHeatStory,
  },
} as const satisfies Record<ClimateStorySlug, ClimateStoryPage>;

export function getClimateStoryPage(slug: string): ClimateStoryPage | undefined {
  if (Object.hasOwn(climateStoryPages, slug)) {
    return climateStoryPages[slug as ClimateStorySlug];
  }
  return undefined;
}
