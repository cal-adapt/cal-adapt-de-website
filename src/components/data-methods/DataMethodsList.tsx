"use client";

import { useState } from "react";

import clsx from "clsx";

import Badge from "@/components/common/ui/Badge";
import DirectorySearch from "@/components/common/ui/DirectorySearch";
import Link from "@/components/common/ui/Link";
import ResultCount from "@/components/common/ui/ResultCount";
import type { DataMethodsEntry, DataMethodsTag } from "@/config/data-methods";
import useDataMethodsFilter from "@/hooks/use-data-methods-filter";

import styles from "./DataMethodsList.module.scss";

interface DataMethodsListProps {
  entries: readonly DataMethodsEntry[];
}

/** Searchable, stacked list of data methods pages. Keyword chips narrow the list
 * alongside the search box. */
export default function DataMethodsList({ entries }: DataMethodsListProps) {
  const { query, setQuery, tags, selectedTags, toggleTag, results } = useDataMethodsFilter(
    entries,
    useState<readonly DataMethodsTag[]>([])
  );

  return (
    <div className={styles.root}>
      <DirectorySearch
        variant="boxed"
        label="Search data methods by climate variable"
        placeholder="Search climate variables, e.g. heat waves"
        value={query}
        onChange={setQuery}
      />

      {tags.length > 1 ? (
        <div className={styles.tags} role="group" aria-label="Filter by keyword">
          {tags.map((tag) => {
            const selected = selectedTags.includes(tag);

            return (
              <button
                key={tag}
                type="button"
                className={clsx(styles.tag, selected && styles.tagSelected)}
                aria-pressed={selected}
                onClick={() => toggleTag(tag)}
              >
                {tag}
              </button>
            );
          })}
        </div>
      ) : null}

      <ResultCount count={results.length} total={entries.length} noun="topics" />

      {results.length > 0 ? (
        <ul className={styles.list}>
          {results.map((entry) => (
            <li key={entry.page.id}>
              <Link className={styles.item} href={entry.page.href}>
                <div className={styles.itemHeader}>
                  <h2 className={styles.title}>{entry.page.label}</h2>
                  <div className={styles.itemTags}>
                    {entry.tags.map((tag) => (
                      <Badge key={tag}>{tag}</Badge>
                    ))}
                  </div>
                </div>
                <p className={styles.summary}>{entry.summary}</p>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.empty}>No data methods match your search.</p>
      )}
    </div>
  );
}
