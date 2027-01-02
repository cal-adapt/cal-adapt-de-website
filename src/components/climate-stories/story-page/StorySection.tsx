import StickySection from "@/components/common/layout/StickySection";

import type { StoryBlockProps } from "../StoryBlock";

import styles from "./StorySection.module.scss";

/** A section of a story, in the layout of the data methods pages. */
export default function StorySection({ id, title, children }: StoryBlockProps) {
  return (
    <StickySection id={id} title={title}>
      <div className={styles.body}>{children}</div>
    </StickySection>
  );
}
