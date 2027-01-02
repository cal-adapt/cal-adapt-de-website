"use client";

import { Suspense, useEffect } from "react";

import clsx from "clsx";
import type { CSSProperties } from "react";

import DirectorySearch from "@/components/common/ui/DirectorySearch";
import Link from "@/components/common/ui/Link";
import type { DataMethodsEntry, DataMethodsTag } from "@/config/data-methods";
import useDataMethodsFilter, { type TagSelection } from "@/hooks/use-data-methods-filter";
import useTopicParam from "@/hooks/use-topic-param";
import { topicSlug } from "@/lib/data-methods/search-params";

import type { TagColors } from "./tag-colors";
import TopicFilterScript, { removeTopicFilterStyle } from "./TopicFilterScript";

import styles from "./DataMethodsDirectory.module.scss";
import tagStyles from "./TopicTag.module.scss";

const NO_SELECTION: TagSelection = [[], () => {}];

interface DataMethodsDirectoryProps {
  entries: readonly DataMethodsEntry[];
  tagColors: TagColors;
}

/** The data methods as one ruled list, narrowed by the search field and topic buttons. */
export default function DataMethodsDirectory(props: DataMethodsDirectoryProps) {
  // The URL can only be read in the browser, so the exported page holds the full list.
  return (
    <Suspense fallback={<Directory {...props} selection={NO_SELECTION} prerendered />}>
      <FilteredDirectory {...props} />
    </Suspense>
  );
}

function FilteredDirectory(props: DataMethodsDirectoryProps) {
  const selection = useTopicParam();
  useEffect(removeTopicFilterStyle, []);

  return <Directory {...props} selection={selection} />;
}

interface DirectoryProps extends DataMethodsDirectoryProps {
  selection: TagSelection;
  prerendered?: boolean;
}

function Directory({ entries, tagColors, selection, prerendered = false }: DirectoryProps) {
  const { query, setQuery, tags, selectedTags, toggleTag, results } = useDataMethodsFilter(
    entries,
    selection
  );
  const tagStyle = (tag: DataMethodsTag) => ({ "--tag-color": tagColors[tag] }) as CSSProperties;

  return (
    <div>
      {prerendered ? <TopicFilterScript tags={tags} /> : null}
      <DirectorySearch
        label="Search data methods by climate variable"
        placeholder="Search variables, e.g. heat waves"
        value={query}
        onChange={setQuery}
      />

      <div
        className={clsx(tagStyles.group, styles.filters)}
        role="group"
        aria-label="Filter by topic"
      >
        {tags.map((tag) => {
          const selected = selectedTags.includes(tag);
          return (
            <button
              key={tag}
              type="button"
              className={clsx(
                tagStyles.tag,
                tagStyles.interactive,
                styles.filter,
                selected && styles.selected
              )}
              style={tagStyle(tag)}
              aria-pressed={selected}
              onClick={() => toggleTag(tag)}
            >
              {tag}
            </button>
          );
        })}
      </div>

      <p className="sr-only" aria-live="polite">
        {results.length === entries.length
          ? `${entries.length} topics`
          : `${results.length} of ${entries.length} topics`}
      </p>

      {results.length > 0 ? (
        <ul className={styles.list}>
          {results.map(({ page, summary, tags: entryTags }) => (
            <li key={page.id} data-topics={entryTags.map(topicSlug).join(" ")}>
              <Link className={styles.row} href={page.href}>
                <h2 className={styles.name}>{page.label}</h2>
                <p className={styles.summary}>{summary}</p>
                <div className={clsx(tagStyles.group, styles.rowTags)}>
                  {entryTags.map((tag) => (
                    <span key={tag} className={tagStyles.tag} style={tagStyle(tag)}>
                      {tag}
                    </span>
                  ))}
                </div>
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
