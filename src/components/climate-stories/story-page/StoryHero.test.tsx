import { render, screen } from "@testing-library/react";

import { describe, expect, it } from "vitest";

import { getClimateStory } from "@/config/climate-stories";

import StoryHero from "./StoryHero";

const story = getClimateStory("extreme-heat")!;

describe("StoryHero", () => {
  it("shows when the story was updated, and when it was published if that is known", () => {
    const { rerender } = render(<StoryHero story={{ ...story, published: undefined }} />);
    expect(screen.getByText(`Last updated: ${story.lastUpdated}`)).toBeInTheDocument();
    expect(screen.queryByText(/^Published/)).not.toBeInTheDocument();

    rerender(<StoryHero story={{ ...story, published: "May 1, 2026" }} />);
    expect(screen.getByText("Published: May 1, 2026")).toBeInTheDocument();
  });

  it("holds the photo's place when the story has none", () => {
    const { container } = render(<StoryHero story={{ ...story, image: undefined }} />);
    expect(container.querySelector("img")).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1, name: story.title })).toBeInTheDocument();
  });
});
