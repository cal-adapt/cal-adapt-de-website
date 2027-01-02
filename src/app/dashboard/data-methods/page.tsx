import type { Metadata } from "next";

import PageLayout from "@/components/dashboard/PageLayout";
import DataMethodsList from "@/components/data-methods/DataMethodsList";
import { SITE_TITLE } from "@/config/constants";
import { dashboardDataMethodsEntries, DATA_METHODS_INTRO } from "@/config/data-methods";
import { navLinks } from "@/config/navigation";

import styles from "./page.module.scss";

export const metadata: Metadata = {
  title: `${navLinks.dataMethods.label} - ${SITE_TITLE}`,
  description: DATA_METHODS_INTRO,
  alternates: { canonical: navLinks.dataMethods.href },
};

export default function DataMethodsPage() {
  return (
    <PageLayout title={navLinks.dataMethods.label} citationTitle={false}>
      <p className={styles.intro}>{DATA_METHODS_INTRO}</p>
      <DataMethodsList entries={dashboardDataMethodsEntries} />
    </PageLayout>
  );
}
