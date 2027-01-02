import type { ComponentType, ReactNode } from "react";

import { collectCitationKeys, injectCitationNumbers } from "./story-citations";
import type { StoryBlockProps } from "./StoryBlock";
import StoryReferences from "./StoryReferences";

interface StoryDocumentProps {
  /** The component for the section of references. */
  Section?: ComponentType<StoryBlockProps>;
  children: ReactNode;
}

export default async function StoryDocument({ Section, children }: StoryDocumentProps) {
  const citationKeys = collectCitationKeys(children);
  const body = injectCitationNumbers(children, citationKeys);

  return (
    <>
      {body}
      {citationKeys.length > 0 ? (
        <StoryReferences citationKeys={citationKeys} Section={Section} />
      ) : null}
    </>
  );
}
