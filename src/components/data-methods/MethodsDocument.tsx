import clsx from "clsx";
import { ArrowRight } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";

import ArticleTableOfContents from "@/components/common/content/ArticleTableOfContents";
import CitationLinks from "@/components/common/content/CitationLinks";
import CitationBox from "@/components/common/ui/CitationBox";
import Link from "@/components/common/ui/Link";
import ResourcePage from "@/components/resources/ResourcePage";
import { dataMethodsEntries, type DataMethodsEntry } from "@/config/data-methods";
import { navLinks } from "@/config/navigation";
import { RESOURCES_PAGE } from "@/config/resources";

import { openBody, splitDocument } from "./split-document";
import { getTagColor } from "./tag-colors";
import TopicLinks from "./TopicLinks";

import styles from "./MethodsDocument.module.scss";
import mdxStyles from "@/components/common/content/MdxContent.module.scss";

const ARTICLE_ID = "methods-article";
const RELATED_ID = "more-data-methods";

interface MethodsDocumentProps {
  entry: DataMethodsEntry;
  /** The page's MDX body. */
  children: ReactNode;
}

/** Lays out a data methods page's MDX with its section names beside the content. */
export default function MethodsDocument({ entry, children }: MethodsDocumentProps) {
  const { intro, sections, footer } = splitDocument(openBody(children), CitationBox);
  const related = dataMethodsEntries.filter(({ page }) => page.id !== entry.page.id);

  return (
    <ResourcePage
      parents={[RESOURCES_PAGE, navLinks.dataMethods]}
      title={entry.page.label}
      intro={intro}
      tags={<TopicLinks tags={entry.tags} />}
    >
      <div
        className={styles.layout}
        style={{ "--methods-accent": getTagColor(entry.tags[0]) } as CSSProperties}
      >
        <div className={styles.main}>
          <article id={ARTICLE_ID} data-methods-doc="">
            {sections.map(({ heading, content }) => {
              const { id, children: name } = heading.props;
              return (
                <section
                  key={id}
                  id={id}
                  className={styles.section}
                  aria-labelledby={`${id}-heading`}
                >
                  <h2 id={`${id}-heading`} className={styles.heading}>
                    {name}
                  </h2>
                  <div className={clsx(mdxStyles.content, styles.content)}>{content}</div>
                </section>
              );
            })}
          </article>
          <nav className={styles.section} aria-labelledby={RELATED_ID}>
            <h2 id={RELATED_ID} className={styles.heading}>
              More data methods
            </h2>
            <ul className={styles.related}>
              {related.map(({ page }) => (
                <li key={page.id}>
                  <Link href={page.href}>
                    {page.label}
                    <ArrowRight size={18} strokeWidth={1.25} aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          {footer}
        </div>
        <ArticleTableOfContents
          articleId={ARTICLE_ID}
          className={styles.contents}
          showActiveSection
          numberedSteps
        />
      </div>
      <CitationLinks articleId={ARTICLE_ID} />
    </ResourcePage>
  );
}
