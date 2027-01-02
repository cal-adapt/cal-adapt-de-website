"use client";

import { Suspense, useEffect } from "react";

import DirectorySearch from "@/components/common/ui/DirectorySearch";
import Link from "@/components/common/ui/Link";
import ResultCount from "@/components/common/ui/ResultCount";
import Tag, { TagButton, TagGroup } from "@/components/common/ui/Tag";
import type { DataMethodsEntry } from "@/config/data-methods";
import useDataMethodsFilter, { type TagSelection } from "@/hooks/use-data-methods-filter";
import useTopicParam from "@/hooks/use-topic-param";
import { topicSlug } from "@/lib/data-methods/search-params";

import type { TagColors } from "./tag-colors";
import TopicFilterScript, { removeTopicFilterStyle } from "./TopicFilterScript";

import styles from "./DataMethodsDirectory.module.scss";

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

  return (
    <div>
      {prerendered ? <TopicFilterScript tags={tags} /> : null}
      <DirectorySearch
        label="Search data methods by climate variable"
        placeholder="Search variables, e.g. heat waves"
        value={query}
        onChange={setQuery}
      />

      <TagGroup className={styles.filters} role="group" aria-label="Filter by topic">
        {tags.map((tag) => (
          <TagButton
            key={tag}
            color={tagColors[tag]}
            selected={selectedTags.includes(tag)}
            onClick={() => toggleTag(tag)}
          >
            {tag}
          </TagButton>
        ))}
      </TagGroup>

      <ResultCount count={results.length} total={entries.length} noun="topics" />

      {results.length > 0 ? (
        <ul className={styles.list}>
          {results.map(({ page, summary, tags: entryTags }) => (
            <li key={page.id} data-topics={entryTags.map(topicSlug).join(" ")}>
              <Link className={styles.row} href={page.href}>
                <h2 className={styles.name}>{page.label}</h2>
                <p className={styles.summary}>{summary}</p>
                <TagGroup className={styles.rowTags}>
                  {entryTags.map((tag) => (
                    <Tag key={tag} color={tagColors[tag]}>
                      {tag}
                    </Tag>
                  ))}
                </TagGroup>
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
