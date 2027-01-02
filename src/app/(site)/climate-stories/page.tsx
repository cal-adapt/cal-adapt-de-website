import type { Metadata } from "next";

import StoriesLanding from "@/components/climate-stories/StoriesLanding";
import { STORIES_HEADLINE } from "@/config/climate-stories";
import { SITE_TITLE } from "@/config/constants";
import { navLinks } from "@/config/navigation";

export const metadata: Metadata = {
  title: `${navLinks.climateStories.label} - ${SITE_TITLE}`,
  description: STORIES_HEADLINE,
  alternates: { canonical: navLinks.climateStories.href },
};

export default function ClimateStoriesRoute() {
  return <StoriesLanding />;
}
