import { Children, cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";

import type { StoryBlockProps } from "../StoryBlock";

import StorySection from "./StorySection";

function isSection(child: ReactNode): child is ReactElement<StoryBlockProps> {
  return isValidElement(child) && child.type === StorySection;
}

/** Moves what stands between two sections to the end of the first. */
export function arrangeSections(story: ReactNode): ReactNode[] {
  const arranged: ReactNode[] = [];

  for (const child of Children.toArray(story)) {
    const last = arranged.at(-1);
    if (!isSection(child) && isSection(last)) {
      arranged[arranged.length - 1] = cloneElement(last, undefined, last.props.children, child);
    } else {
      arranged.push(child);
    }
  }

  return arranged;
}
