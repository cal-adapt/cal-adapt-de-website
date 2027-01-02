import { render, screen } from "@testing-library/react";

import { describe, expect, it } from "vitest";

import TopicLinks from "./TopicLinks";

describe("TopicLinks", () => {
  it("links each topic to the index filtered to it", () => {
    render(<TopicLinks tags={["Precipitation", "Renewable energy"]} />);

    expect(screen.getAllByRole("link")).toHaveLength(2);
    expect(screen.getByRole("link", { name: "Precipitation data methods" })).toHaveAttribute(
      "href",
      "/resources/data-methods?topic=precipitation"
    );
    expect(screen.getByRole("link", { name: "Renewable energy data methods" })).toHaveAttribute(
      "href",
      "/resources/data-methods?topic=renewable-energy"
    );
  });
});
