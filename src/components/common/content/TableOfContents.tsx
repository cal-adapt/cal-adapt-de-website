import clsx from "clsx";

import Panel from "@/components/common/content/Panel";

import styles from "./TableOfContents.module.scss";

export interface TocSection {
  id: string;
  title: string;
  /** Shown as a number before the title. */
  step?: string;
  /** Renders the entry indented under the section before it. */
  nested?: boolean;
}

interface TableOfContentsProps {
  sections: readonly TocSection[];
  /** id of the section being read */
  activeId?: string;
  className?: string;
}

export default function TableOfContents({ sections, activeId, className }: TableOfContentsProps) {
  return (
    <Panel as="nav" eyebrow="Table of contents" className={className}>
      <ol className={styles.list}>
        {sections.map((section) => (
          <li key={section.id} className={clsx(section.nested && styles.nested)}>
            <a
              href={`#${section.id}`}
              className={clsx(section.step && styles.step)}
              aria-current={section.id === activeId ? "location" : undefined}
            >
              {section.step ? (
                <>
                  <span>{section.step}.</span> <span>{section.title}</span>
                </>
              ) : (
                section.title
              )}
            </a>
          </li>
        ))}
      </ol>
    </Panel>
  );
}
