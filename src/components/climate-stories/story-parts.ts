import type { ComponentProps, ComponentType, ReactNode } from "react";

import GlossaryTerm from "@/components/glossary/GlossaryTerm";
import type { ClimateStory } from "@/config/climate-stories";

import StoryToolFigure, { type StoryToolFigureProps } from "./figures/StoryToolFigure";
import type { StoryToolId } from "./figures/tool-charts";
import StoryBlock, { type StoryBlockProps } from "./StoryBlock";
import StoryDocument from "./StoryDocument";

/** The components that a story is written with, so one story can take the look of two pages. */
export interface StoryParts {
  Document: ComponentType<{ story: ClimateStory; children: ReactNode }>;
  Section: ComponentType<StoryBlockProps>;
  ToolFigure: <K extends StoryToolId>(props: StoryToolFigureProps<K>) => ReactNode;
  GlossaryTerm: ComponentType<ComponentProps<typeof GlossaryTerm>>;
}

export interface StoryBodyProps {
  story: ClimateStory;
  parts: StoryParts;
}

/** The look of the old story pages, in the dashboard. */
export const dashboardStoryParts: StoryParts = {
  Document: StoryDocument,
  Section: StoryBlock,
  ToolFigure: StoryToolFigure,
  GlossaryTerm,
};
