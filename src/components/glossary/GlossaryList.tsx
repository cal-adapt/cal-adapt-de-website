"use client";

import { useState } from "react";

import ArrowOutwardOutlinedIcon from "@mui/icons-material/ArrowOutwardOutlined";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";

import Button from "@/components/common/ui/Button";
import DirectorySearch from "@/components/common/ui/DirectorySearch";
import Link from "@/components/common/ui/Link";
import ResultCount from "@/components/common/ui/ResultCount";
import ToolButton from "@/components/common/ui/ToolButton";
import {
  filterGlossaryEntries,
  type GlossaryEntry,
  glossaryEntryLabel,
  type GlossaryLink,
  groupGlossaryEntriesByLetter,
  splitGlossaryLinks,
} from "@/config/glossary";
import { navLinks, toolLinks } from "@/config/navigation";

import GlossaryDefinition from "./GlossaryDefinition";

import styles from "./GlossaryList.module.scss";

interface GlossaryListProps {
  entries: readonly GlossaryEntry[];
}

/**
 * Searchable A–Z glossary, laid out like a dictionary: a row of letters to jump
 * to, then each letter in the margin beside its terms and their definitions.
 */
export default function GlossaryList({ entries }: GlossaryListProps) {
  const [query, setQuery] = useState("");

  const results = filterGlossaryEntries(entries, query);
  const groups = groupGlossaryEntriesByLetter(results);

  return (
    <div className={styles.root}>
      <div className={styles.controls}>
        <DirectorySearch
          variant="boxed"
          label="Search glossary terms"
          placeholder="Search terms, e.g. cooling degree days"
          value={query}
          onChange={setQuery}
        />
        {groups.length > 0 ? (
          <nav className={styles.jump} aria-label="Jump to letter">
            {groups.map((group) => (
              <Link key={group.letter} className={styles.jumpLink} href={`#letter-${group.letter}`}>
                {group.letter}
              </Link>
            ))}
          </nav>
        ) : null}
      </div>

      <ResultCount count={results.length} total={entries.length} noun="terms" />

      {groups.length > 0 ? (
        <>
          {groups.map((group) => (
            <section
              key={group.letter}
              id={`letter-${group.letter}`}
              className={styles.group}
              aria-label={group.letter}
            >
              <h2 className={styles.letter}>{group.letter}</h2>
              <dl className={styles.entries}>
                {group.entries.map((entry) => (
                  <GlossaryListEntry key={entry.id} entry={entry} />
                ))}
              </dl>
            </section>
          ))}
        </>
      ) : (
        <p className={styles.empty}>No glossary terms match your search.</p>
      )}
    </div>
  );
}

function GlossaryListEntry({ entry }: { entry: GlossaryEntry }) {
  const { siteLinks, outsideLinks } = splitGlossaryLinks(entry);

  return (
    <div id={entry.id} className={styles.entry}>
      <dt className={styles.term}>
        {/* Links to the entry's own anchor, so a term's URL can be copied or shared. */}
        <Link className={styles.termLink} href={`#${entry.id}`}>
          {glossaryEntryLabel(entry)}
        </Link>
      </dt>
      <dd className={styles.definition}>
        <p className={styles.text}>
          <GlossaryDefinition definition={entry.definition} />
        </p>
        {siteLinks.length + outsideLinks.length > 0 ? (
          <div className={styles.links}>
            <GlossaryLinkRow label="Open in" links={siteLinks} />
            <GlossaryLinkRow label="Read more" links={outsideLinks} />
          </div>
        ) : null}
      </dd>
    </div>
  );
}

function GlossaryLinkRow({ label, links }: { label: string; links: readonly GlossaryLink[] }) {
  if (links.length === 0) return null;

  return (
    <p className={styles.linkRow}>
      <span className={styles.linkRowLabel}>{label}</span>
      {links.map((link) => {
        const tool = toolLinks.find((toolLink) => toolLink.id === link.id);
        if (tool) return <ToolButton key={link.href} navLink={tool} href={link.href} />;

        // Data Methods keeps its page icon; anything else is marked as leaving the page.
        const icon =
          link.id === navLinks.dataMethods.id ? (
            <DescriptionOutlinedIcon />
          ) : (
            <ArrowOutwardOutlinedIcon />
          );
        return (
          <Button key={link.href} variant="outline" size="compact" href={link.href} prefix={icon}>
            {link.label}
          </Button>
        );
      })}
    </p>
  );
}
