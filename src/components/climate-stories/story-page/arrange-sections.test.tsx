import { render, screen } from "@testing-library/react";

import { beforeAll, describe, expect, it, vi } from "vitest";

import { arrangeSections } from "./arrange-sections";
import StorySection from "./StorySection";

beforeAll(() => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    }
  );
});

describe("arrangeSections", () => {
  it("moves what stands between two sections to the end of the first", () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    render(
      arrangeSections([
        <StorySection key="one" id="one" title="One">
          <p>First</p>
          <p>Second</p>
        </StorySection>,
        <aside key="aside">Aside</aside>,
        <StorySection key="two" id="two" title="Two">
          <p>Third</p>
        </StorySection>,
      ])
    );

    expect(screen.getByRole("region", { name: "One" })).toHaveTextContent("OneFirstSecondAside");
    expect(screen.getByRole("region", { name: "Two" })).toHaveTextContent("TwoThird");
    // React reports children that share a key.
    expect(consoleError).not.toHaveBeenCalled();
    consoleError.mockRestore();
  });
});
