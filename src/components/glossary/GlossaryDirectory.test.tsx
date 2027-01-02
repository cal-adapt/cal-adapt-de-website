import { act, fireEvent, render, screen } from "@testing-library/react";

import { beforeEach, describe, expect, it, vi } from "vitest";

import { resourcesGlossaryEntries } from "@/config/glossary";

import GlossaryDirectory from "./GlossaryDirectory";

const rows = () => screen.queryAllByRole("term").map((term) => term.parentElement!.id);
const idsFor = (letter: string) =>
  resourcesGlossaryEntries
    .filter((entry) => entry.term.toUpperCase().startsWith(letter))
    .map((entry) => entry.id);

describe("GlossaryDirectory", () => {
  beforeEach(() => {
    window.location.hash = "";
    Element.prototype.scrollIntoView = vi.fn();
    render(<GlossaryDirectory entries={resourcesGlossaryEntries} />);
  });

  it("filters by letter, and shows everything again when the letter is cleared", () => {
    const letter = screen.getByRole("button", { name: "C" });
    fireEvent.click(letter);
    expect(letter).toHaveAttribute("aria-pressed", "true");
    expect(rows()).toEqual(idsFor("C"));

    fireEvent.click(letter);
    expect(rows()).toHaveLength(resourcesGlossaryEntries.length);
  });

  it("only offers letters that have terms", () => {
    for (const button of screen.getAllByRole("button", { name: /^[A-Z]$/ })) {
      const hasTerms = idsFor(button.textContent).length > 0;
      expect(button.hasAttribute("disabled"), button.textContent).toBe(!hasTerms);
    }
  });

  it("says when nothing matches", () => {
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "zzzzzz" } });
    expect(rows()).toEqual([]);
    expect(screen.getByText("No glossary terms match your search.")).toBeInTheDocument();
  });

  it("clears the filters to show a linked term they were hiding", () => {
    const hidden = idsFor("C")[0];
    fireEvent.click(screen.getByRole("button", { name: "W" }));
    expect(rows()).not.toContain(hidden);

    window.history.replaceState(null, "", `#${hidden}`);
    act(() => {
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
    expect(rows()).toHaveLength(resourcesGlossaryEntries.length);
    expect(document.getElementById(hidden)!.scrollIntoView).toHaveBeenCalled();
  });
});
