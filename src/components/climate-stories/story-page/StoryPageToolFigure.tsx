import StoryToolFigure, { type StoryToolFigureProps } from "../figures/StoryToolFigure";
import type { StoryToolId } from "../figures/tool-charts";

import StoryPageFigure from "./StoryPageFigure";

/** A tool's chart or map, in the figure of the pages at `/climate-stories`. */
export default function StoryPageToolFigure<K extends StoryToolId>(props: StoryToolFigureProps<K>) {
  return <StoryToolFigure {...props} Figure={StoryPageFigure} />;
}
