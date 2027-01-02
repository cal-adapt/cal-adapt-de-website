import { describe, expect, it } from "vitest";

import { openBody, splitDocument } from "./split-document";

function Citation() {
  return null;
}

function Body() {
  return (
    <>
      <h1>Data Methods: Heat Waves</h1>
      <p>Introduction</p>
      <h2 id="input">Input data</h2>
      <p>One</p>
      <p>Two</p>
      <h2 id="output">Output data</h2>
      <p>Three</p>
      <Citation />
    </>
  );
}

describe("splitDocument", () => {
  const { intro, sections, footer } = splitDocument(openBody(<Body />), Citation);

  it("keeps what comes before the first section as the introduction, without the title", () => {
    expect(intro).toHaveLength(1);
    expect(intro[0]).toMatchObject({ type: "p", props: { children: "Introduction" } });
  });

  it("gives each section the content that follows its heading", () => {
    expect(sections.map((section) => section.heading.props.id)).toEqual(["input", "output"]);
    expect(sections.map((section) => section.content.length)).toEqual([2, 1]);
  });

  it("takes the citation out of the section it falls in", () => {
    expect(footer).toHaveLength(1);
  });
});
