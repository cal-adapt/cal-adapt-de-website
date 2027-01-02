import type { ReactNode } from "react";

import StickyHeading from "./StickyHeading";

import styles from "./StickySection.module.scss";

interface StickySectionProps {
  id: string;
  title: ReactNode;
  /** `nav` for a section that only holds links to other pages. */
  as?: "section" | "nav";
  children: ReactNode;
}

/** A ruled section whose heading stays in view while it scrolls: beside the content on wide
 * screens, and below the site header in one column. */
export default function StickySection({
  id,
  title,
  as: Element = "section",
  children,
}: StickySectionProps) {
  const headingId = `${id}-heading`;

  return (
    <Element id={id} className={styles.section} aria-labelledby={headingId}>
      <StickyHeading id={headingId} className={styles.heading}>
        {title}
      </StickyHeading>
      <div className={styles.body}>{children}</div>
    </Element>
  );
}
