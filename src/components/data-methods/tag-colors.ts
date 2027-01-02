import * as d3 from "d3";

import { buildColorScale } from "@/components/climate-metrics-map/colormap";
import { DATA_METHODS_TAGS, type DataMethodsTag } from "@/config/data-methods";

/** A point along one of the Climate Metrics Map's colormaps, from 0 (palest) to 1 (darkest). */
const TAG_SAMPLES: Readonly<Record<DataMethodsTag, { colormap: string; at: number }>> = {
  "Energy demand": { colormap: "cal-adapt-warm-nights", at: 0.6 },
  "Extreme heat": { colormap: "cal-adapt-extreme-heat", at: 0.5 },
  Precipitation: { colormap: "Blues", at: 0.7 },
  "Renewable energy": { colormap: "cal-adapt-extreme-heat", at: 0.4 },
  Temperature: { colormap: "cal-adapt-warm-nights", at: 0.75 },
  Wildfire: { colormap: "gist_heat_r", at: 0.7 },
};

/** WCAG AA for small text. */
const MIN_CONTRAST = 4.5;

/** WCAG contrast ratio of a colour against white. */
export function contrastOnWhite(color: string): number {
  const { r, g, b } = d3.rgb(color);
  const [red, green, blue] = [r, g, b].map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 1.05 / (0.2126 * red + 0.7152 * green + 0.0722 * blue + 0.05);
}

/** A tag's colour from the map, darkened just enough to read as small text on white. */
export function getTagColor(tag: DataMethodsTag): string {
  const { colormap, at } = TAG_SAMPLES[tag];
  let color = d3.rgb(buildColorScale(colormap)(at));
  while (contrastOnWhite(color.formatHex()) < MIN_CONTRAST) color = color.darker(0.1);
  return color.formatHex();
}

export type TagColors = Readonly<Record<DataMethodsTag, string>>;

/** Every tag's colour, so client components don't have to load the colormaps. */
export function getTagColors(): TagColors {
  return Object.fromEntries(DATA_METHODS_TAGS.map((tag) => [tag, getTagColor(tag)])) as TagColors;
}
