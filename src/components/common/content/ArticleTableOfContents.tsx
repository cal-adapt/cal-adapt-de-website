"use client";

import { useEffect, useState } from "react";

import useActiveSection from "@/hooks/use-active-section";

import TableOfContents, { type TocSection } from "./TableOfContents";

interface ArticleTableOfContentsProps {
  /** id of the element to scan for headings */
  articleId: string;
  className?: string;
  /** Marks the section being read, for a page that styles it. */
  showActiveSection?: boolean;
  /** Lists each `Step` as "1. Title" instead of "1: Title". */
  numberedSteps?: boolean;
}

const NO_SECTIONS: readonly TocSection[] = [];

/** A heading's text, with its number apart if it is a `Step`. */
function readStep(heading: HTMLElement): Pick<TocSection, "title" | "step"> {
  const text = heading.textContent ?? "";
  const tag = heading.querySelector<HTMLElement>("[data-step]");
  if (!tag) return { title: text };
  return { step: tag.dataset.step, title: text.slice(tag.textContent.length).trim() };
}

/**
 * Table of contents built after mount from an article's `h2` headings, with
 * any `h3`s (e.g. `Step` titles) nested under them. Headings need an id.
 */
export default function ArticleTableOfContents({
  articleId,
  className,
  showActiveSection = false,
  numberedSteps = false,
}: ArticleTableOfContentsProps) {
  const [sections, setSections] = useState<readonly TocSection[]>([]);
  const activeId = useActiveSection(showActiveSection ? sections : NO_SECTIONS);

  useEffect(() => {
    const article = document.getElementById(articleId);
    if (!article) return;

    // Read the headings on the next frame, once the article has painted.
    const frame = requestAnimationFrame(() => {
      const headings = article.querySelectorAll<HTMLHeadingElement>("h2[id], h3[id]");
      setSections(
        Array.from(headings, (heading) => {
          // Link to the section a heading labels when that section has its own id.
          const section = heading.closest("section");
          const labelsSection = section?.getAttribute("aria-labelledby") === heading.id;

          return {
            id: labelsSection && section?.id ? section.id : heading.id,
            ...(numberedSteps ? readStep(heading) : { title: heading.textContent ?? "" }),
            nested: heading.tagName === "H3",
          };
        })
      );
    });

    return () => cancelAnimationFrame(frame);
  }, [articleId, numberedSteps]);

  if (sections.length === 0) return null;

  return <TableOfContents sections={sections} activeId={activeId} className={className} />;
}
