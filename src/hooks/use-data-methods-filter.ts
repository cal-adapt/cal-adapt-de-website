import { useState } from "react";

import {
  DATA_METHODS_TAGS,
  type DataMethodsEntry,
  type DataMethodsTag,
} from "@/config/data-methods";
import { filterDataMethodsEntries } from "@/lib/data-methods/search";

type Tags = readonly DataMethodsTag[];

/** The selected keywords and their setter, from `useState` or the URL. */
export type TagSelection = readonly [Tags, (update: (current: Tags) => Tags) => void];

/** Search text and keyword filters for a list of data methods. */
export default function useDataMethodsFilter(
  entries: readonly DataMethodsEntry[],
  [selection, setSelection]: TagSelection
) {
  const [query, setQuery] = useState("");

  // Only offer keywords that at least one listed entry carries.
  const tags = DATA_METHODS_TAGS.filter((tag) => entries.some((entry) => entry.tags.includes(tag)));
  const selectedTags = selection.filter((tag) => tags.includes(tag));

  const toggleTag = (tag: DataMethodsTag) => {
    setSelection((current) =>
      current.includes(tag) ? current.filter((t) => t !== tag) : [...current, tag]
    );
  };

  return {
    query,
    setQuery,
    tags,
    selectedTags,
    toggleTag,
    results: filterDataMethodsEntries(entries, query, selectedTags),
  };
}
