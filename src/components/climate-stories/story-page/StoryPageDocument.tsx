import type { ReactNode } from "react";

import ArticleLayout from "@/components/common/layout/ArticleLayout";
import CitationBox from "@/components/common/ui/CitationBox";
import type { ClimateStory } from "@/config/climate-stories";

import StoryDocument from "../StoryDocument";

import { arrangeSections } from "./arrange-sections";
import StorySection from "./StorySection";

const SECTIONS_ID = "story-sections";

interface StoryPageDocumentProps {
  story: ClimateStory;
  children: ReactNode;
}

/** A story's sections, in the layout of the data methods pages. */
export default function StoryPageDocument({ story, children }: StoryPageDocumentProps) {
  return (
    <ArticleLayout articleId={SECTIONS_ID}>
      <div id={SECTIONS_ID}>
        <StoryDocument Section={StorySection}>{arrangeSections(children)}</StoryDocument>
      </div>
      <CitationBox title={story.title} />
    </ArticleLayout>
  );
}
