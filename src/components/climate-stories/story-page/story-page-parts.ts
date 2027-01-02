import ResourcesGlossaryTerm from "@/components/glossary/ResourcesGlossaryTerm";

import type { StoryParts } from "../story-parts";

import StoryPageDocument from "./StoryPageDocument";
import StoryPageToolFigure from "./StoryPageToolFigure";
import StorySection from "./StorySection";

/** The look of the pages at `/climate-stories`. */
export const storyPageParts: StoryParts = {
  Document: StoryPageDocument,
  Section: StorySection,
  ToolFigure: StoryPageToolFigure,
  GlossaryTerm: ResourcesGlossaryTerm,
};
