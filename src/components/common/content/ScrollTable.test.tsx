import { act, render, screen } from "@testing-library/react";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import ScrollTable from "./ScrollTable";

const BOX_WIDTH = 300;
let resize: () => void;

function resizeTable(width: number) {
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(BOX_WIDTH);
  vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(width);
  act(() => resize());
}

describe("ScrollTable", () => {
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
    render(
      <ScrollTable>
        <thead>
          <tr>
            <th>Parameter</th>
            <th>Utility</th>
          </tr>
        </thead>
      </ScrollTable>
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("can be reached by keyboard, named by its columns, only while it scrolls", () => {
    resizeTable(BOX_WIDTH + 50);
    expect(screen.getByRole("group", { name: "Parameter, Utility" })).toHaveAttribute(
      "tabindex",
      "0"
    );

    resizeTable(BOX_WIDTH);
    expect(screen.queryByRole("group")).toBeNull();
    expect(screen.getByRole("table")).toBeInTheDocument();
  });
});
