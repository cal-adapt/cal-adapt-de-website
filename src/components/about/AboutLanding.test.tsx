import { render, screen, within } from "@testing-library/react";

import { describe, expect, it, vi } from "vitest";

import {
  ABOUT_APPROACH,
  ABOUT_BENEFITS,
  ABOUT_DEEPER,
  ABOUT_DISCLAIMER,
  ABOUT_ECOSYSTEM,
  ABOUT_EXPLORING,
  ABOUT_HEADLINE,
  ABOUT_PARTNERS,
  ABOUT_WHATS_NEW,
} from "@/config/about";
import { ANALYTICS_ENGINE_URL } from "@/config/constants";
import { navLinks } from "@/config/navigation";
import { isExternalUrl } from "@/utils/url";

import AboutLanding from "./AboutLanding";

// Vitest can't load SVG files as components.
vi.mock("@/components/common/ui/Icon", () => ({
  default: ({ "aria-label": label }: { "aria-label": string }) => (
    <span role="img" aria-label={label} />
  ),
}));

describe("AboutLanding", () => {
  it("nests its headings without skipping a level", () => {
    render(<AboutLanding />);
    const outline = screen
      .getAllByRole("heading")
      .map((heading) => [
        heading.tagName,
        heading.textContent?.replace(" (opens in a new tab)", ""),
      ]);

    expect(outline).toEqual([
      ["H1", ABOUT_HEADLINE],
      ["H2", ABOUT_ECOSYSTEM.heading],
      ...ABOUT_ECOSYSTEM.sites.map((site) => ["H3", site.name]),
      ["H2", ABOUT_EXPLORING.heading],
      ["H3", ABOUT_WHATS_NEW.heading],
      ["H3", ABOUT_APPROACH.heading],
      ...ABOUT_APPROACH.items.map((item) => ["H4", item.heading]),
      ["H3", ABOUT_PARTNERS.heading],
      ["H2", ABOUT_BENEFITS.heading],
      ["H2", ABOUT_DEEPER.heading],
      ["H2", ABOUT_DISCLAIMER.heading],
    ]);
  });

  it("hides the map from screen readers and offers it as WebP, with the PNG as the fallback", () => {
    const { container } = render(<AboutLanding />);
    const map = container.querySelector("picture")!;

    expect(map.querySelector("source")).toMatchObject({
      type: "image/webp",
      srcset: expect.stringMatching(/\.webp$/),
    });
    expect(map.querySelector("img")).toHaveAttribute("src", expect.stringMatching(/\.png$/));
    expect(map.querySelector("img")).toHaveAttribute("alt", "");
  });

  it("opens other sites in a new tab and says so", () => {
    render(<AboutLanding />);
    const external = screen
      .getAllByRole("link")
      .filter((link) => isExternalUrl(link.getAttribute("href")!));

    expect(external.length).toBeGreaterThan(0);
    for (const link of external) {
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAccessibleName(/\(opens in a new tab\)$/);
    }
  });

  it("ends with buttons to the Analytics Engine and the support email", () => {
    render(<AboutLanding />);
    const section = within(screen.getByRole("region", { name: ABOUT_DEEPER.heading }));

    expect(section.getByRole("link", { name: /^Cal-Adapt: Analytics Engine/ })).toHaveAttribute(
      "href",
      ANALYTICS_ENGINE_URL
    );
    expect(section.getByRole("link", { name: ABOUT_DEEPER.contactLabel })).toHaveAttribute(
      "href",
      navLinks.contact.href
    );
  });

  it("names the partner logos", () => {
    render(<AboutLanding />);
    const section = screen.getByRole("region", { name: ABOUT_PARTNERS.heading });
    const names = within(section)
      .getAllByRole("img")
      .map((logo) => logo.getAttribute("aria-label"));
    expect(names).toEqual([
      "Eagle Rock Analytics",
      "Lawrence Berkeley National Laboratory",
      "California Energy Commission",
      "Spatial Informatics Group",
    ]);
  });

  it("lists every benefit", () => {
    render(<AboutLanding />);
    const section = screen.getByRole("region", { name: ABOUT_BENEFITS.heading });
    expect(within(section).getAllByRole("listitem")).toHaveLength(ABOUT_BENEFITS.items.length);
  });
});
