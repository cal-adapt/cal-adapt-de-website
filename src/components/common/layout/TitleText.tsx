import type { ReactNode } from "react";

import styles from "./TitleText.module.scss";

interface TitleTextProps {
  /** The title's id, for the `aria-labelledby` of the section around it. */
  id: string;
  title: ReactNode;
  /** One or more paragraphs, and bulleted lists. */
  children: ReactNode;
}

/** A section's title with its text beside it, or below it on a phone or tablet. */
export default function TitleText({ id, title, children }: TitleTextProps) {
  return (
    <div className={styles.titleText}>
      <h2 id={id} className={styles.title}>
        {title}
      </h2>
      <div className={styles.text}>{children}</div>
    </div>
  );
}
