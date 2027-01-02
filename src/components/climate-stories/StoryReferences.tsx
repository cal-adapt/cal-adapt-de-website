import type { ComponentType } from "react";

import { formatBibliography } from "@/lib/citations/bibliography";

import StoryBlock, { type StoryBlockProps } from "./StoryBlock";

import styles from "./StoryReferences.module.scss";

export const STORY_REFERENCES_SECTION = {
  id: "references",
  title: "References",
} as const;

interface StoryReferencesProps {
  id?: string;
  citationKeys: readonly string[];
  Section?: ComponentType<StoryBlockProps>;
}

export default async function StoryReferences({
  id = STORY_REFERENCES_SECTION.id,
  citationKeys,
  Section = StoryBlock,
}: StoryReferencesProps) {
  const bibliography = await formatBibliography(citationKeys);

  return (
    <Section id={id} title={STORY_REFERENCES_SECTION.title}>
      <div className={styles.bibliography} dangerouslySetInnerHTML={{ __html: bibliography }} />
    </Section>
  );
}
