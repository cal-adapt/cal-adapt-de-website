import { render, screen, within } from "@testing-library/react";

import { describe, expect, it } from "vitest";

import { climateStoryCatalog, STORIES_HEADLINE } from "@/config/climate-stories";
import { ANALYTICS_ENGINE_URL } from "@/config/constants";

import StoriesLanding from "./StoriesLanding";

function getTile(title: string) {
  return screen.getByRole("heading", { level: 2, name: new RegExp(`^${title}`) }).closest("li")!;
}

describe("StoriesLanding", () => {
  it("links each published story once, named by its title", () => {
    render(<StoriesLanding />);

    for (const story of climateStoryCatalog) {
      const tile = within(getTile(story.title));
      expect(tile.getByText(story.teaser)).toBeInTheDocument();
      if (story.status === "published") {
        expect(tile.getByRole("link")).toHaveAccessibleName(story.title);
        expect(tile.getByRole("link")).toHaveAttribute("href", story.href);
      } else {
        expect(tile.queryByRole("link")).not.toBeInTheDocument();
        expect(tile.getByText("Coming soon")).toBeInTheDocument();
      }
    }
  });

  it("has one main heading", () => {
    render(<StoriesLanding />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(STORIES_HEADLINE);
  });

  it("offers each photo as WebP, with a fallback", () => {
    const { container } = render(<StoriesLanding />);
    const photos = [...container.querySelectorAll("picture")];

    expect(photos).toHaveLength(climateStoryCatalog.filter((story) => story.image).length);
    for (const photo of photos) {
      expect(photo.querySelector("source")).toMatchObject({
        type: "image/webp",
        srcset: expect.stringMatching(/\.webp$/),
      });
      expect(photo.querySelector("img")).toHaveAttribute("src", expect.stringMatching(/\.jpg$/));
    }
  });

  it("links to the Analytics Engine in a new tab", () => {
    render(<StoriesLanding />);
    const link = screen.getByRole("link", { name: /^Cal-Adapt: Analytics Engine/ });
    expect(link).toHaveAttribute("href", ANALYTICS_ENGINE_URL);
    expect(link).toHaveAttribute("target", "_blank");
  });
});
