import type { DataMethodsTag } from "@/config/data-methods";
import { TOPIC_PARAM, topicSlug } from "@/lib/data-methods/search-params";

const STYLE_ID = "topic-filter";

/** Runs in the page before React loads, so it can't use anything outside itself. */
function hideOtherTopics(param: string, slugs: string[], styleId: string) {
  const selected = new URLSearchParams(window.location.search)
    .getAll(param)
    .filter((slug) => slugs.includes(slug));
  if (selected.length === 0) return;

  const style = document.createElement("style");
  style.id = styleId;
  const others = selected.map((slug) => `:not([data-topics~="${slug}"])`).join("");
  style.textContent = `[data-topics]${others}{display:none}`;
  document.head.append(style);
}

export function removeTopicFilterStyle() {
  document.getElementById(STYLE_ID)?.remove();
}

/** Filters the prerendered list by the URL's topics, so the full list doesn't flash first. */
export default function TopicFilterScript({ tags }: { tags: readonly DataMethodsTag[] }) {
  const args = JSON.stringify([TOPIC_PARAM, tags.map(topicSlug), STYLE_ID]);
  return (
    <script dangerouslySetInnerHTML={{ __html: `(${hideOtherTopics.toString()})(...${args})` }} />
  );
}
