import { DATA_METHODS_TAGS, type DataMethodsTag } from "@/config/data-methods";
import { navLinks } from "@/config/navigation";
import { toKebabCase } from "@/utils/string";

/** Repeated in the URL when several topics are selected. */
export const TOPIC_PARAM = "topic";

/** A topic's value in the URL, such as `renewable-energy`. */
export const topicSlug = (tag: DataMethodsTag): string => toKebabCase(tag);

/** The topics named in the URL, leaving out any that don't exist. */
export function topicsFromSearchParams(
  params: Pick<URLSearchParams, "getAll">
): readonly DataMethodsTag[] {
  const slugs = params.getAll(TOPIC_PARAM);
  return DATA_METHODS_TAGS.filter((tag) => slugs.includes(topicSlug(tag)));
}

/** The same search params with their topics replaced. */
export function withTopics(
  params: URLSearchParams,
  tags: readonly DataMethodsTag[]
): URLSearchParams {
  const next = new URLSearchParams(params);
  next.delete(TOPIC_PARAM);
  for (const tag of tags) next.append(TOPIC_PARAM, topicSlug(tag));
  return next;
}

/** Href of the data methods index, filtered to one topic. */
export function topicHref(tag: DataMethodsTag): string {
  return `${navLinks.dataMethods.href}?${withTopics(new URLSearchParams(), [tag])}`;
}
