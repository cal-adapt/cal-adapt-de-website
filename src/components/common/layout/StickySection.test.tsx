import { act, render, screen } from "@testing-library/react";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import StickySection from "./StickySection";

let resize: () => void;

describe("StickySection", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(callback: () => void) {
          resize = callback;
        }
        observe() {}
        disconnect() {}
      }
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("is a region named by its heading", () => {
    render(
      <StickySection id="inputs" title="Input data">
        Text
      </StickySection>
    );
    const section = screen.getByRole("region", { name: "Input data" });
    expect(section).toHaveAttribute("id", "inputs");
    expect(section).toContainElement(screen.getByRole("heading", { level: 2 }));
  });

  it("knows the height of its heading, which grows when the title wraps", () => {
    render(
      <StickySection id="inputs" title="Input data">
        Text
      </StickySection>
    );
    vi.spyOn(screen.getByRole("heading"), "getBoundingClientRect").mockReturnValue(
      new DOMRect(0, 0, 300, 77)
    );
    act(() => resize());
    expect(screen.getByRole("region").style.getPropertyValue("--heading-height")).toBe("77px");
  });
});
