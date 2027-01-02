import { describe, expect, it } from "vitest";

import { DATA_METHODS_TAGS } from "@/config/data-methods";

import { topicHref, topicsFromSearchParams, withTopics } from "./search-params";

describe("topicHref", () => {
  it("links to the index with a readable topic", () => {
    expect(topicHref("Renewable energy")).toBe("/resources/data-methods?topic=renewable-energy");
  });

  it.each(DATA_METHODS_TAGS)("gives a link that selects only %s", (tag) => {
    const { searchParams } = new URL(topicHref(tag), "https://example.org");
    expect(topicsFromSearchParams(searchParams)).toEqual([tag]);
  });
});

describe("topicsFromSearchParams", () => {
  it("reads several topics and leaves out unknown ones", () => {
    const params = new URLSearchParams("topic=wildfire&topic=snow&topic=extreme-heat&topic=");
    expect(topicsFromSearchParams(params)).toEqual(["Extreme heat", "Wildfire"]);
  });
});

describe("withTopics", () => {
  it("replaces the topics and keeps the other params", () => {
    const params = new URLSearchParams("topic=wildfire&ref=email");
    expect(withTopics(params, ["Temperature", "Precipitation"]).toString()).toBe(
      "ref=email&topic=temperature&topic=precipitation"
    );
    expect(withTopics(params, []).toString()).toBe("ref=email");
  });
});
