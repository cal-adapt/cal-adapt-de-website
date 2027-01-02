import { act, renderHook } from "@testing-library/react";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import useActiveSection from "./use-active-section";

const PAGE_HEIGHT = 3000;
const WINDOW_HEIGHT = 1000;
const TOPS = { data: 400, "data-regional": 900, steps: 1500, results: 2600 };
const SECTIONS = Object.keys(TOPS).map((id) => ({ id }));

function scrollPageTo(y: number) {
  act(() => {
    window.scrollY = y;
    window.dispatchEvent(new Event("scroll"));
  });
}

describe("useActiveSection", () => {
  beforeEach(() => {
    vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
      callback(0);
      return 0;
    });
    window.scrollY = 0;
    window.innerHeight = WINDOW_HEIGHT;
    vi.spyOn(document.documentElement, "scrollHeight", "get").mockReturnValue(PAGE_HEIGHT);

    for (const [id, top] of Object.entries(TOPS)) {
      const section = document.createElement("section");
      section.id = id;
      section.getBoundingClientRect = () => new DOMRect(0, top - window.scrollY, 0, 0);
      document.body.append(section);
    }
  });

  afterEach(() => {
    document.body.replaceChildren();
    window.location.hash = "";
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("starts on the first section", () => {
    const { result } = renderHook(() => useActiveSection(SECTIONS));
    expect(result.current).toBe("data");
  });

  it("follows the page down and back up", () => {
    const { result } = renderHook(() => useActiveSection(SECTIONS));
    scrollPageTo(800);
    expect(result.current).toBe("data-regional");
    scrollPageTo(1400);
    expect(result.current).toBe("steps");
    scrollPageTo(800);
    expect(result.current).toBe("data-regional");
  });

  it("ends on the last section when it can't reach the top", () => {
    const { result } = renderHook(() => useActiveSection(SECTIONS));
    scrollPageTo(PAGE_HEIGHT - WINDOW_HEIGHT);
    expect(result.current).toBe("results");
  });

  it("keeps a linked section that lands just above the next one", () => {
    const sections = [...SECTIONS, { id: "results-detail" }];
    const detail = document.createElement("section");
    detail.id = "results-detail";
    detail.getBoundingClientRect = () => new DOMRect(0, TOPS.steps + 20 - window.scrollY, 0, 0);
    document.body.append(detail);

    window.location.hash = "#steps";
    const { result } = renderHook(() => useActiveSection(sections));
    scrollPageTo(TOPS.steps);
    expect(result.current).toBe("steps");
    scrollPageTo(TOPS.steps + 20);
    expect(result.current).toBe("results-detail");
  });

  it("marks nothing without sections", () => {
    const { result } = renderHook(() => useActiveSection([]));
    expect(result.current).toBeUndefined();
  });
});
