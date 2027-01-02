import ArticleTableOfContents from "./ArticleTableOfContents";

import styles from "./StickyTableOfContents.module.scss";

interface StickyTableOfContentsProps {
  /** id of the element to scan for headings */
  articleId: string;
}

/** A table of contents that stays in view beside an article and marks the section being read.
 * Only wide screens have room for it. */
export default function StickyTableOfContents({ articleId }: StickyTableOfContentsProps) {
  return (
    <ArticleTableOfContents
      articleId={articleId}
      className={styles.contents}
      showActiveSection
      numberedSteps
    />
  );
}
