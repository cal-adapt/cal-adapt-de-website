import { useSearchParams } from "next/navigation";

import { topicsFromSearchParams, withTopics } from "@/lib/data-methods/search-params";

import type { TagSelection } from "./use-data-methods-filter";

/** Selected data methods topics, kept in the URL so a filtered list can be shared. */
export default function useTopicParam(): TagSelection {
  const selectedTags = topicsFromSearchParams(useSearchParams());

  const setSelectedTags: TagSelection[1] = (update) => {
    const { pathname, search, hash } = window.location;
    const params = new URLSearchParams(search);
    const query = withTopics(params, update(topicsFromSearchParams(params))).toString();
    // Replaces the history entry, so Back leaves the list instead of undoing each filter.
    window.history.replaceState(null, "", `${pathname}${query && `?${query}`}${hash}`);
  };

  return [selectedTags, setSelectedTags];
}
