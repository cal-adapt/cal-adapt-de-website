"use client";

import { useEffect, useState } from "react";

import clsx from "clsx";
import { flushSync } from "react-dom";

import ArrowLink from "@/components/common/ui/ArrowLink";
import Button from "@/components/common/ui/Button";
import DirectorySearch from "@/components/common/ui/DirectorySearch";
import Link from "@/components/common/ui/Link";
import NavLinkIcon from "@/components/common/ui/NavLinkIcon";
import {
  filterGlossaryEntries,
  type GlossaryEntry,
  groupGlossaryEntriesByLetter,
  splitGlossaryLinks,
} from "@/config/glossary";

import GlossaryDefinition from "./GlossaryDefinition";

import styles from "./GlossaryDirectory.module.scss";

const ALPHABET = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];

interface GlossaryDirectoryProps {
  entries: readonly GlossaryEntry[];
}

/** The glossary as one ruled list, narrowed by the search field and letter buttons. */
export default function GlossaryDirectory({ entries }: GlossaryDirectoryProps) {
  const [query, setQuery] = useState("");
  const [selectedLetter, setSelectedLetter] = useState<string | null>(null);

  const groups = groupGlossaryEntriesByLetter(entries);
  const listed = selectedLetter
    ? (groups.find((group) => group.letter === selectedLetter)?.entries ?? [])
    : entries;
  const results = filterGlossaryEntries(listed, query);

  // A definition can link to a term that the filters are hiding.
  useEffect(() => {
    const showLinkedTerm = () => {
      const id = window.location.hash.slice(1);
      if (!entries.some((entry) => entry.id === id) || document.getElementById(id)) return;

      flushSync(() => {
        setQuery("");
        setSelectedLetter(null);
      });
      document.getElementById(id)?.scrollIntoView();
    };

    window.addEventListener("hashchange", showLinkedTerm);
    return () => window.removeEventListener("hashchange", showLinkedTerm);
  }, [entries]);

  return (
    <div>
      <DirectorySearch
        label="Search glossary terms"
        placeholder="Search terms, e.g. degree days"
        value={query}
        onChange={setQuery}
      />

      <div className={styles.letters} role="group" aria-label="Filter by first letter">
        {ALPHABET.map((letter) => {
          const selected = letter === selectedLetter;
          return (
            <button
              key={letter}
              type="button"
              className={clsx(styles.letter, selected && styles.selected)}
              aria-pressed={selected}
              disabled={!groups.some((group) => group.letter === letter)}
              onClick={() => setSelectedLetter(selected ? null : letter)}
            >
              {letter}
            </button>
          );
        })}
      </div>

      <p className="sr-only" aria-live="polite">
        {results.length === entries.length
          ? `${entries.length} terms`
          : `${results.length} of ${entries.length} terms`}
      </p>

      {results.length > 0 ? (
        <dl className={styles.list}>
          {results.map((entry) => (
            <GlossaryRow key={entry.id} entry={entry} />
          ))}
        </dl>
      ) : (
        <p className={styles.empty}>No glossary terms match your search.</p>
      )}
    </div>
  );
}

function GlossaryRow({ entry }: { entry: GlossaryEntry }) {
  const { siteLinks, outsideLinks } = splitGlossaryLinks(entry);

  return (
    <div id={entry.id} className={styles.row}>
      <dt className={styles.term}>
        <Link className={styles.termLink} href={`#${entry.id}`}>
          {entry.term}
        </Link>
        {entry.abbreviation ? (
          <span className={styles.abbreviation}>{entry.abbreviation}</span>
        ) : null}
      </dt>
      <dd className={styles.definition}>
        <GlossaryDefinition definition={entry.definition} glossaryHref="" />
      </dd>
      {siteLinks.length + outsideLinks.length > 0 ? (
        <dd className={styles.links}>
          {siteLinks.length > 0 ? (
            <div className={styles.linkGroup}>
              <span className={styles.linkLabel}>Open in</span>
              {siteLinks.map((link) => (
                <Button
                  key={link.href}
                  variant="outline"
                  size="compact"
                  href={link.href}
                  prefix={link.id ? <NavLinkIcon link={{ id: link.id }} /> : undefined}
                >
                  {link.label}
                </Button>
              ))}
            </div>
          ) : null}
          {outsideLinks.length > 0 ? (
            <div className={styles.linkGroup}>
              <span className={styles.linkLabel}>Read more</span>
              {outsideLinks.map((link) => (
                <ArrowLink key={link.href} href={link.href}>
                  {link.label}
                </ArrowLink>
              ))}
            </div>
          ) : null}
        </dd>
      ) : null}
    </div>
  );
}
