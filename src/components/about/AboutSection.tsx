import clsx from "clsx";
import type { ReactNode } from "react";

import styles from "./AboutSection.module.scss";

interface AboutSectionProps {
  /** The heading's id, which links can point to. */
  id: string;
  heading: string;
  /** 3 for a section inside another one. */
  level?: 2 | 3;
  /** Smaller type, for legal text. */
  smallPrint?: boolean;
  className?: string;
  children: ReactNode;
}

/** A heading with its text below it. */
export default function AboutSection({
  id,
  heading,
  level = 2,
  smallPrint = false,
  className,
  children,
}: AboutSectionProps) {
  const Heading = level === 2 ? "h2" : "h3";
  return (
    <section
      className={clsx(
        styles.section,
        level === 3 && styles.subsection,
        smallPrint && styles.smallPrint,
        className
      )}
      aria-labelledby={id}
    >
      <Heading id={id} className={styles.heading}>
        {heading}
      </Heading>
      {children}
    </section>
  );
}
