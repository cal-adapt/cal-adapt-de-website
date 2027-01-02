import { describe, expect, it } from "vitest";

import { SITE_URL } from "@/config/constants";
import { dashboardResourceLinks, navLinks, toolLinks } from "@/config/navigation";

import sitemap from "./sitemap";

describe("sitemap", async () => {
  const routes = (await sitemap()).map(({ url }) => url.replace(SITE_URL, ""));

  it("lists every Resources page once", () => {
    const expected = [
      navLinks.allResources,
      navLinks.dataMethods,
      ...navLinks.dataMethods.children,
      navLinks.glossary,
    ].map((link) => link.href);
    expect(routes.filter((route) => route.startsWith("/resources")).sort()).toEqual(
      expected.sort()
    );
  });

  it("leaves out the dashboard copies of the Resources pages", () => {
    const { dataMethods, glossary } = dashboardResourceLinks;
    for (const link of [dataMethods, ...dataMethods.children, glossary]) {
      expect(routes, link.id).not.toContain(link.href);
    }
  });

  it("lists the Climate Stories pages once, without their dashboard copies", () => {
    const expected = [navLinks.allClimateStories, ...navLinks.climateStories.children];
    expect(routes.filter((route) => route.includes("climate-stories")).sort()).toEqual(
      expected.map((link) => link.href).sort()
    );
  });

  it("lists the Tools page once", () => {
    expect(routes.filter((route) => route === navLinks.allTools.href)).toHaveLength(1);
  });

  it("lists the About page once", () => {
    expect(routes.filter((route) => route === navLinks.about.href)).toHaveLength(1);
  });

  it("still lists the home page and the tools", () => {
    expect(routes).toEqual(
      expect.arrayContaining([navLinks.home.href, ...toolLinks.map((link) => link.href)])
    );
  });
});
