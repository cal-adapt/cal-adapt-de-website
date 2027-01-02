import clsx from "clsx";
import { ArrowRight } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";

import ArticleTableOfContents from "@/components/common/content/ArticleTableOfContents";
import CitationLinks from "@/components/common/content/CitationLinks";
import StickySection from "@/components/common/layout/StickySection";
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
            {sections.map(({ id, title, content }) => (
              <StickySection key={id} id={id} title={title}>
                <div className={clsx(mdxStyles.content, styles.content)}>{content}</div>
              </StickySection>
            ))}
          </article>
          <StickySection as="nav" id="more-data-methods" title="More data methods">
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
          </StickySection>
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
