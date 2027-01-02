import { describe, expect, it } from "vitest";

import { isExternalUrl } from "@/utils/url";

import {
  dashboardPages,
  dashboardResourceLinks,
  dashboardStoriesLink,
  enabledNavSections,
  FOOTER_CONTACT_EMAIL,
  isBetaLink,
  isNavLinkEnabled,
  navLinks,
  navMenus,
  type NavSection,
  navSections,
  siteMapColumns,
  standaloneNavLinks,
  toolLinks,
} from "./navigation";

const allSections: readonly NavSection[] = Object.values(navSections);
const sectionLinks = allSections.flatMap((section) => section.links);

describe("navSections", () => {
  it("lists each link in at most one section", () => {
    const ids = sectionLinks.map((link) => link.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("marks only tools as beta", () => {
    const betaIds = sectionLinks.filter(isBetaLink).map((link) => link.id);
    expect(betaIds.sort()).toEqual(
      [navLinks.extremeHeatDays, navLinks.hddCdd, navLinks.renewablesVisualizer]
        .filter(isNavLinkEnabled)
        .map((link) => link.id)
        .sort()
    );
    expect(navSections.tools.links.filter(isBetaLink)).toHaveLength(betaIds.length);
  });

  it("only contains links enabled in this environment", () => {
    expect(sectionLinks.every(isNavLinkEnabled)).toBe(true);
  });

  it("links to every dashboard page, or to the new page that replaces it", () => {
    for (const page of dashboardPages) {
      if (page.id === navLinks.annualClimateProjections.id) continue;
      const linked = sectionLinks.some((link) => link.href === page.href || link.id === page.id);
      expect(linked, page.id).toBe(true);
    }
  });

  it("points its own Resources pages at the new routes", () => {
    const { links } = navSections.resources;
    for (const link of links.filter((candidate) => !isExternalUrl(candidate.href))) {
      expect(link.href, link.id).toMatch(/^\/resources(\/|$)/);
    }
    expect(navLinks.allResources.href).toBe("/resources");
  });
});

describe("dashboardStoriesLink", () => {
  it("keeps the old address of the stories, which also works on phones", () => {
    expect(navLinks.climateStories.href).toBe("/climate-stories");
    expect(dashboardStoriesLink.href).toBe("/dashboard/climate-stories");
    expect(dashboardStoriesLink.supportsMobile).toBe(true);
  });
});

describe("dashboardResourceLinks", () => {
  it("keeps the dashboard address of every page", () => {
    const { dataMethods, glossary } = dashboardResourceLinks;
    expect(dataMethods.href).toBe("/dashboard/data-methods");
    expect(glossary.href).toBe("/dashboard/glossary");
    expect(dataMethods.children.map((page) => page.href)).toEqual(
      navLinks.dataMethods.children.map((page) => page.href.replace("/resources/", "/dashboard/"))
    );
  });
});

describe("enabledNavSections", () => {
  it("omits empty sections and keeps display order", () => {
    const expectedIds = allSections
      .filter((section) => section.links.length > 0)
      .map((section) => section.id);
    expect(enabledNavSections.map((section) => section.id)).toEqual(expectedIds);
  });
});

describe("navMenus", () => {
  it("places every enabled section in exactly one menu, in sidebar order", () => {
    expect(navMenus.map((menu) => menu.id)).toEqual(
      enabledNavSections.map((section) => section.id)
    );
  });

  it("gives every menu a landing page or a mega layout, for the desktop bar", () => {
    for (const menu of navMenus) {
      expect(Boolean(menu.landing) || Boolean(menu.mega), menu.id).toBe(true);
    }
  });

  it("only gives Climate Stories a landing page, which is one of its own links", () => {
    for (const menu of navMenus) {
      if (menu.id === navSections.climateStories.id) {
        expect(menu.links).toContain(menu.landing);
      } else {
        expect(menu.landing, menu.id).toBeUndefined();
      }
    }
  });
});

describe("mega menus", () => {
  const megaMenus = navMenus.filter((menu) => menu.mega);
  const toolsMega = navMenus.find((menu) => menu.id === navSections.tools.id)?.mega;
  const megaLinks = toolsMega?.columns.flatMap((column) => column.links) ?? [];

  it("gives the Tools and Resources menus a mega layout", () => {
    expect(megaMenus.map((menu) => menu.id)).toEqual([
      navSections.tools.id,
      navSections.resources.id,
    ]);
  });

  it("lists every link of the Resources menu in its mega layout", () => {
    const resources = navMenus.find((menu) => menu.id === navSections.resources.id);
    const ids = resources?.mega?.columns.flatMap((column) => column.links.map((link) => link.id));
    expect([navLinks.allResources.id, ...(ids ?? [])].sort()).toEqual(
      resources?.links.map((link) => link.id).sort()
    );
  });

  it("links the Resources menu to its landing page, listed first", () => {
    const resources = navMenus.find((menu) => menu.id === navSections.resources.id);
    expect(resources?.links[0]).toBe(navLinks.allResources);
    expect(resources?.mega?.allLink).toBe(navLinks.allResources);
  });

  it("links the Tools menu to its landing page, listed first", () => {
    const tools = navMenus.find((menu) => menu.id === navSections.tools.id);
    expect(navLinks.allTools.href).toBe("/tools");
    expect(tools?.links).toEqual([navLinks.allTools, ...toolLinks]);
    expect(toolsMega?.allLink).toBe(navLinks.allTools);
  });

  it("features a story in the Tools menu only", () => {
    const featured = megaMenus.filter((menu) => menu.mega?.featuredStory);
    expect(featured.map((menu) => menu.id)).toEqual([navSections.tools.id]);
  });

  it("lists every header tool in exactly one column, none of them empty", () => {
    expect(megaLinks.map((link) => link.id).sort()).toEqual(
      toolLinks.map((link) => link.id).sort()
    );
    expect(toolsMega?.columns.every((column) => column.links.length > 0)).toBe(true);
  });

  it("describes every tool it lists", () => {
    for (const link of megaLinks) {
      expect(link.description, link.id).toBeTruthy();
    }
  });

  it("marks exactly the beta tools as beta", () => {
    const betaIds = megaLinks.filter(isBetaLink).map((link) => link.id);
    expect(betaIds.sort()).toEqual(
      toolLinks
        .filter(isBetaLink)
        .map((link) => link.id)
        .sort()
    );
  });

  it("ends the Resources panel with the bar's trailing link, for narrow bars", () => {
    const resources = navMenus.find((menu) => menu.id === navSections.resources.id);
    expect(resources?.mega?.trailingLinks).toContain(navLinks.fourthAssessment);
  });

  it("features a published climate story", () => {
    expect(toolsMega?.featuredStory?.status).toBe("published");
  });

  it("points the data download shortcuts at pages inside the tool", () => {
    const { shortcuts } = navLinks.dataDownload;
    expect(shortcuts.length).toBeGreaterThan(0);
    for (const shortcut of shortcuts) {
      expect(shortcut.href.startsWith(`${navLinks.dataDownload.href}/`), shortcut.id).toBe(true);
    }
  });
});

describe("standaloneNavLinks", () => {
  it("lists only pages that aren't in a dashboard section", () => {
    const sectionIds = new Set(sectionLinks.map((link) => link.id));
    for (const link of standaloneNavLinks) {
      expect(sectionIds.has(link.id), link.id).toBe(false);
    }
  });

  it("only contains links enabled in this environment", () => {
    expect(standaloneNavLinks.every(isNavLinkEnabled)).toBe(true);
  });
});

describe("toolLinks", () => {
  it("lists stable tools before beta tools", () => {
    const firstBeta = toolLinks.findIndex(isBetaLink);
    expect(toolLinks.slice(0, firstBeta).some(isBetaLink)).toBe(false);
    expect(toolLinks.slice(firstBeta).every(isBetaLink)).toBe(true);
  });

  it("always includes the unflagged tools", () => {
    expect(toolLinks).toContain(navLinks.climateMetricsMap);
    expect(toolLinks).toContain(navLinks.dataDownload);
    expect(toolLinks).toContain(navLinks.renewablesVisualizer);
  });
});

describe("siteMapColumns", () => {
  const listedIds = siteMapColumns.flatMap((column) => column.links.map((link) => link.id));

  it("has no empty columns", () => {
    expect(siteMapColumns.every((column) => column.links.length > 0)).toBe(true);
  });

  it("lists every header menu page, including the beta tools", () => {
    const expected = navMenus.flatMap((menu) => menu.links).map((link) => link.id);
    expect(listedIds).toEqual(expect.arrayContaining(expected));
  });

  it("lists every page once", () => {
    expect(new Set(listedIds).size).toBe(listedIds.length);
  });

  it("puts the contact links under About", () => {
    const about = siteMapColumns.find((column) => column.id === "about");
    expect(about?.links.map((link) => link.id)).toEqual(
      expect.arrayContaining([navLinks.contact.id, navLinks.giveFeedback.id])
    );
  });

  it("uses the footer's email address for Contact Us", () => {
    expect(navLinks.contact.href).toBe("mailto:support@cal-adapt.org");
    expect(navLinks.contact.href).toBe(`mailto:${FOOTER_CONTACT_EMAIL}`);
  });
});
