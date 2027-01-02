import type { Metadata } from "next";
import { notFound } from "next/navigation";

import StoryPage from "@/components/climate-stories/story-page/StoryPage";
import { climateStories, getClimateStory } from "@/config/climate-stories";
import { SITE_TITLE } from "@/config/constants";
import { navLinks } from "@/config/navigation";

interface ClimateStoryRouteProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return climateStories.map((story) => ({ slug: story.slug }));
}

export async function generateMetadata({ params }: ClimateStoryRouteProps): Promise<Metadata> {
  const story = getClimateStory((await params).slug);
  if (!story) return {};

  return {
    title: `${story.title} - ${navLinks.climateStories.label} - ${SITE_TITLE}`,
    description: story.summary,
    alternates: { canonical: story.href },
  };
}

export default async function ClimateStoryRoute({ params }: ClimateStoryRouteProps) {
  const story = getClimateStory((await params).slug);
  if (!story) notFound();

  return <StoryPage story={story} />;
}
