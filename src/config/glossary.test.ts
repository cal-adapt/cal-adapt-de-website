import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { dashboardResourceLinks, navLinks } from "@/config/navigation";
import { selectionsFromSearchParams } from "@/lib/hdd-cdd/search-params";

import {
  definitionParts,
  filterGlossaryEntries,
  glossaryEntries,
  glossaryEntryLabel,
  glossaryEntrySummary,
  groupGlossaryEntriesByLetter,
  hddCddToolLink,
  isGlossaryLinkEnabled,
  resourcesGlossaryEntries,
  splitGlossaryLinks,
} from "./glossary";

describe("glossaryEntries", () => {
  it("uses unique ids", () => {
    const ids = glossaryEntries.map((entry) => entry.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("is sorted alphabetically by term", () => {
    const terms = glossaryEntries.map((entry) => entry.term);
    expect(terms).toEqual([...terms].sort((a, b) => a.localeCompare(b)));
  });
});

describe("glossaryEntrySummary", () => {
  it("returns the definition's first sentence", () => {
    expect(
      glossaryEntrySummary({
        id: "test",
        term: "Test",
        definition: "Warming of 1.5°C or more. A second sentence.",
      })
    ).toBe("Warming of 1.5°C or more.");
  });

  // The split is a simple "period then space" match, so an abbreviation such as "e.g." early in a
  // definition would cut the popup short.
  it("doesn't cut any entry off at an abbreviation", () => {
    for (const entry of glossaryEntries) {
      expect(glossaryEntrySummary(entry), entry.id).not.toMatch(/\b(e\.g|i\.e|etc|vs)\.$/);
    }
  });

  it("drops link markup", () => {
    expect(
      glossaryEntrySummary({
        id: "test",
        term: "Test",
        definition: "A [statistical downscaling](#statistical-downscaling) method. More.",
      })
    ).toBe("A statistical downscaling method.");
  });
});

describe("definitionParts", () => {
  it("splits a definition into text and links to other entries", () => {
    expect(
      definitionParts("Made by [dynamical downscaling](#dynamical-downscaling) with WRF.")
    ).toEqual([
      { text: "Made by " },
      { text: "dynamical downscaling", id: "dynamical-downscaling" },
      { text: " with WRF." },
    ]);
  });

  // Ids inside definitions are plain strings, so a typo would link to nothing.
  it("only links to entries that exist", () => {
    const ids = new Set(glossaryEntries.map((entry) => entry.id));

    for (const entry of glossaryEntries) {
      for (const part of definitionParts(entry.definition)) {
        if (part.id) expect(ids.has(part.id), `${entry.id} -> #${part.id}`).toBe(true);
      }
    }
  });
});

describe("filterGlossaryEntries link markup", () => {
  it("doesn't match on link ids", () => {
    expect(filterGlossaryEntries(glossaryEntries, "#statistical-downscaling")).toEqual([]);
  });
});

describe("glossary links", () => {
  it("lists only links whose feature flag is on", () => {
    for (const entry of glossaryEntries) {
      for (const link of entry.links ?? []) {
        expect(isGlossaryLinkEnabled(link), `${entry.id} -> ${link.href}`).toBe(true);
      }
    }
  });

  // These hrefs are written by hand, so a typo would send readers to a missing page.
  it("points Data Methods links at pages that exist", () => {
    const methodsLinks = glossaryEntries
      .flatMap((entry) => entry.links ?? [])
      .filter((link) => link.href.startsWith(`${dashboardResourceLinks.dataMethods.href}/`));

    expect(methodsLinks.length).toBeGreaterThan(0);
    for (const link of methodsLinks) {
      const page = resolve(process.cwd(), `src/app${link.href}/page.mdx`);
      expect(existsSync(page), link.href).toBe(true);
    }
  });
});

describe("resourcesGlossaryEntries", () => {
  it("points Data Methods links at the Resources pages and changes nothing else", () => {
    const pages = new Set<string>(navLinks.dataMethods.children.map((page) => page.href));
    const links = resourcesGlossaryEntries.flatMap((entry) => entry.links ?? []);
    const methodsLinks = links.filter((link) => link.id === navLinks.dataMethods.id);

    expect(methodsLinks.length).toBeGreaterThan(0);
    for (const link of methodsLinks) expect(pages.has(link.href), link.href).toBe(true);
    expect(links.filter((link) => !methodsLinks.includes(link))).toEqual(
      glossaryEntries
        .flatMap((entry) => entry.links ?? [])
        .filter((link) => link.id !== navLinks.dataMethods.id)
    );
  });
});

describe("splitGlossaryLinks", () => {
  it("lists pages on this site apart from outside reading", () => {
    const site = { label: "Tool", href: "/dashboard/hdd-cdd" };
    const outside = { label: "Paper", href: "https://example.org/paper" };
    const entry = { id: "a", term: "A", definition: "", links: [outside, site] };

    expect(splitGlossaryLinks(entry)).toEqual({ siteLinks: [site], outsideLinks: [outside] });
  });
});

describe("hddCddToolLink", () => {
  // Each term's link should open the tool on that term's variable, not the default one.
  it.each(["cdd", "hdd"] as const)("opens the tool on %s", (climateVariable) => {
    const [path, query = ""] = hddCddToolLink(climateVariable).href.split("?");

    expect(path).toBe(navLinks.hddCdd.href);
    expect(selectionsFromSearchParams(new URLSearchParams(query)).climateVariable).toBe(
      climateVariable
    );
  });
});

describe("glossaryEntryLabel", () => {
  it("appends the abbreviation when there is one", () => {
    expect(
      glossaryEntryLabel({ id: "a", term: "Alpha beta", abbreviation: "AB", definition: "" })
    ).toBe("Alpha beta (AB)");
    expect(glossaryEntryLabel({ id: "a", term: "Alpha beta", definition: "" })).toBe("Alpha beta");
  });
});

describe("filterGlossaryEntries", () => {
  it("returns every entry for an empty query", () => {
    expect(filterGlossaryEntries(glossaryEntries, "  ")).toEqual(glossaryEntries);
  });

  it("matches the abbreviation and definition text, ignoring case", () => {
    expect(filterGlossaryEntries(glossaryEntries, "cdds").map((entry) => entry.id)).toEqual([
      "cooling-degree-days",
    ]);
    expect(
      filterGlossaryEntries(glossaryEntries, "indoor COOLING").map((entry) => entry.id)
    ).toEqual(["cooling-degree-days"]);
  });

  it("returns nothing when a word matches no entry", () => {
    expect(filterGlossaryEntries(glossaryEntries, "cooling zzz")).toEqual([]);
  });
});

describe("groupGlossaryEntriesByLetter", () => {
  it("groups consecutive entries under their first letter", () => {
    const groups = groupGlossaryEntriesByLetter([
      { id: "a1", term: "apple", definition: "" },
      { id: "a2", term: "Avocado", definition: "" },
      { id: "b1", term: "Banana", definition: "" },
    ]);

    expect(groups.map((group) => [group.letter, group.entries.map((entry) => entry.id)])).toEqual([
      ["A", ["a1", "a2"]],
      ["B", ["b1"]],
    ]);
  });
});
