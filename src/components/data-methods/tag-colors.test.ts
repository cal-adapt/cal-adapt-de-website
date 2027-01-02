import { describe, expect, it } from "vitest";

import { DATA_METHODS_TAGS } from "@/config/data-methods";

import { contrastOnWhite, getTagColors } from "./tag-colors";

describe("getTagColors", () => {
  const colors = getTagColors();

  it.each(DATA_METHODS_TAGS)("gives %s a colour that reads as small text", (tag) => {
    expect(contrastOnWhite(colors[tag])).toBeGreaterThanOrEqual(4.5);
  });

  it("gives every tag its own colour", () => {
    expect(new Set(Object.values(colors)).size).toBe(DATA_METHODS_TAGS.length);
  });
});
