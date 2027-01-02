import { useEffect, useState } from "react";

/**
 * Pixels from the top of the window. A section is being read once its top passes this line,
 * which sits below the sticky header and below where a linked heading lands.
 */
const READING_LINE = 160;

/** Whether the page is where a link to this section leaves it. */
function isLinkTarget(section: Element, atPageEnd: boolean): boolean {
  const scrollPadding = getComputedStyle(document.documentElement).scrollPaddingTop;
  const scrollMargin = getComputedStyle(section).scrollMarginTop;
  const landing = (parseFloat(scrollPadding) || 0) + (parseFloat(scrollMargin) || 0);
  const distance = section.getBoundingClientRect().top - landing;
  return Math.abs(distance) <= 1 || (atPageEnd && distance > 0);
}

function findActiveId(ids: readonly string[]): string | undefined {
  const atPageEnd =
    window.scrollY > 0 &&
    window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;

  // A short section can land with the next one already past the line, so the link wins.
  const linked = ids.find((id) => `#${encodeURIComponent(id)}` === window.location.hash);
  const linkedSection = linked ? document.getElementById(linked) : null;
  if (linkedSection && isLinkTarget(linkedSection, atPageEnd)) return linked;

  // The last sections can be too short to reach the line.
  if (atPageEnd) return ids.at(-1);

  const passed = ids.filter((id) => {
    const section = document.getElementById(id);
    return section !== null && section.getBoundingClientRect().top <= READING_LINE;
  });
  return passed.at(-1) ?? ids[0];
}

/** The id of the section being read, or the first one while the page is above them all. */
export default function useActiveSection(sections: readonly { id: string }[]): string | undefined {
  const [activeId, setActiveId] = useState<string>();

  useEffect(() => {
    if (sections.length === 0) return;

    const ids = sections.map(({ id }) => id);
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setActiveId(findActiveId(ids)));
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    window.addEventListener("hashchange", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      window.removeEventListener("hashchange", update);
    };
  }, [sections]);

  return activeId;
}
