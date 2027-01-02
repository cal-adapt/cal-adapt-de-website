import { render, screen } from "@testing-library/react";

import { describe, expect, it } from "vitest";

import ArticleTableOfContents from "./ArticleTableOfContents";
import Step from "./Step";

function renderArticle(numberedSteps?: boolean) {
  render(
    <>
      <article id="article">
        <h2 id="calculation-steps">Calculation steps</h2>
        <Step n={1} totalSteps={2} title="Data retrieval">
          One
        </Step>
        <Step n={2} totalSteps={2} title="Temporal aggregation">
          Two
        </Step>
      </article>
      <ArticleTableOfContents articleId="article" numberedSteps={numberedSteps} />
    </>
  );
}

async function contents() {
  const links = await screen.findAllByRole("link");
  return links.map((link) => [link.textContent, link.getAttribute("href")]);
}

describe("ArticleTableOfContents", () => {
  it("lists steps as their headings read", async () => {
    renderArticle();
    expect(await contents()).toEqual([
      ["Calculation steps", "#calculation-steps"],
      ["1: Data retrieval", "#step-1"],
      ["2: Temporal aggregation", "#step-2"],
    ]);
  });

  it("can list steps as a number, a period and the title", async () => {
    renderArticle(true);
    expect(await contents()).toEqual([
      ["Calculation steps", "#calculation-steps"],
      ["1. Data retrieval", "#step-1"],
      ["2. Temporal aggregation", "#step-2"],
    ]);
  });
});
