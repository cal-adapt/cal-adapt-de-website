import { render, screen } from "@testing-library/react";

import { describe, expect, it } from "vitest";

import { navLinks } from "@/config/navigation";

import StoryPageFigure from "./StoryPageFigure";

describe("StoryPageFigure", () => {
  it("links to the tool with the figure's selections", () => {
    const href = `${navLinks.climateMetricsMap.href}?metric=warm-nights`;
    render(
      <StoryPageFigure toolLinks={[{ navLink: navLinks.climateMetricsMap, href }]}>
        Chart
      </StoryPageFigure>
    );
    expect(screen.getByRole("link", { name: navLinks.climateMetricsMap.label })).toHaveAttribute(
      "href",
      href
    );
    expect(screen.queryByText("Read more")).not.toBeInTheDocument();
  });

  it("opens further reading on another site in a new tab", () => {
    const href = "https://example.com/post";
    render(<StoryPageFigure relatedLinks={[{ label: "A post", href }]}>Chart</StoryPageFigure>);
    const link = screen.getByRole("link", { name: /^A post/ });
    expect(link).toHaveAttribute("href", href);
    expect(link).toHaveAttribute("target", "_blank");
    expect(screen.queryByText("Open in")).not.toBeInTheDocument();
  });
});
