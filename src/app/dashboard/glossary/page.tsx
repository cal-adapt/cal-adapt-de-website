import type { Metadata } from "next";

import PageLayout from "@/components/dashboard/PageLayout";
import GlossaryList from "@/components/glossary/GlossaryList";
import { SITE_TITLE } from "@/config/constants";
import { GLOSSARY_INTRO, glossaryEntries } from "@/config/glossary";
import { navLinks } from "@/config/navigation";

import styles from "./page.module.scss";

export const metadata: Metadata = {
  title: `${navLinks.glossary.label} - ${SITE_TITLE}`,
  description: GLOSSARY_INTRO,
  alternates: { canonical: navLinks.glossary.href },
};

export default function GlossaryPage() {
  return (
    <PageLayout title={navLinks.glossary.label} citationTitle={false}>
      <p className={styles.intro}>{GLOSSARY_INTRO}</p>
      <GlossaryList entries={glossaryEntries} />
    </PageLayout>
  );
}
