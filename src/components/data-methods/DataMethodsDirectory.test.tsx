import { fireEvent, render, screen } from "@testing-library/react";

import { beforeEach, describe, expect, it, vi } from "vitest";

import { dataMethodsEntries } from "@/config/data-methods";

import DataMethodsDirectory from "./DataMethodsDirectory";
import { getTagColors } from "./tag-colors";

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(window.location.search),
}));

const directory = <DataMethodsDirectory entries={dataMethodsEntries} tagColors={getTagColors()} />;

function open(search: string) {
  window.history.replaceState(null, "", `/resources/data-methods${search}`);
  const { rerender } = render(directory);
  return {
    // Next re-renders the page when the URL changes, which the mock above can't do.
    toggle: (name: string) => {
      fireEvent.click(screen.getByRole("button", { name }));
      rerender(<div />);
      rerender(directory);
    },
  };
}

const titles = () => screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
const titlesFor = (...tags: string[]) =>
  dataMethodsEntries
    .filter((entry) => entry.tags.some((tag) => tags.includes(tag)))
    .map((entry) => entry.page.label);

describe("DataMethodsDirectory", () => {
  beforeEach(() => window.history.replaceState(null, "", "/"));

  it("opens filtered to the topic in the URL", () => {
    open("?topic=renewable-energy");
    expect(screen.getByRole("button", { name: "Renewable energy", pressed: true })).toBeVisible();
    expect(titles()).toEqual(titlesFor("Renewable energy"));
  });

  it("shows everything for an unknown topic", () => {
    open("?topic=snow");
    expect(screen.queryByRole("button", { pressed: true })).toBeNull();
    expect(titles()).toHaveLength(dataMethodsEntries.length);
  });

  it("keeps the URL in step without adding history entries", () => {
    const { toggle } = open("?ref=email#list");
    const historyLength = window.history.length;

    toggle("Wildfire");
    expect(window.location.search).toBe("?ref=email&topic=wildfire");
    expect(titles()).toEqual(titlesFor("Wildfire"));

    toggle("Extreme heat");
    expect(window.location.search).toBe("?ref=email&topic=wildfire&topic=extreme-heat");
    expect(titles()).toEqual(titlesFor("Wildfire", "Extreme heat"));

    toggle("Wildfire");
    toggle("Extreme heat");
    expect(window.location.search).toBe("?ref=email");
    expect(window.location.hash).toBe("#list");
    expect(titles()).toHaveLength(dataMethodsEntries.length);
    expect(window.history.length).toBe(historyLength);
  });

  it("searches within the selected topic", () => {
    open("?topic=extreme-heat");
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "heat waves" } });
    expect(titles()).toEqual(["Heat Waves"]);

    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "renewable" } });
    expect(screen.queryAllByRole("heading", { level: 2 })).toHaveLength(0);
  });
});
