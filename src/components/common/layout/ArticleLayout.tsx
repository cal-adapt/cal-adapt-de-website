import type { CSSProperties, ReactNode } from "react";

import StickyTableOfContents from "@/components/common/content/StickyTableOfContents";

import styles from "./ArticleLayout.module.scss";

interface ArticleLayoutProps {
  /** id of the element inside that the table of contents lists */
  articleId: string;
  style?: CSSProperties;
  children: ReactNode;
}

/** A long page of `StickySection`s, with a table of contents beside them on wide screens. */
export default function ArticleLayout({ articleId, style, children }: ArticleLayoutProps) {
  return (
    <div className={styles.layout} style={style}>
      <div className={styles.main}>{children}</div>
      <StickyTableOfContents articleId={articleId} />
    </div>
  );
}
