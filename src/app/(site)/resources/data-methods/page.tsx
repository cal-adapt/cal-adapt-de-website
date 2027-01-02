import type { Metadata } from "next";

import DataMethodsDirectory from "@/components/data-methods/DataMethodsDirectory";
import { getTagColors } from "@/components/data-methods/tag-colors";
import ResourcePage from "@/components/resources/ResourcePage";
import { SITE_TITLE } from "@/config/constants";
import { DATA_METHODS_INTRO, dataMethodsEntries } from "@/config/data-methods";
import { navLinks } from "@/config/navigation";
import { RESOURCES_PAGE } from "@/config/resources";

export const metadata: Metadata = {
  title: `${navLinks.dataMethods.label} - ${SITE_TITLE}`,
  description: DATA_METHODS_INTRO,
  alternates: { canonical: navLinks.dataMethods.href },
};

export default function DataMethodsPage() {
  return (
    <ResourcePage
      parents={[RESOURCES_PAGE]}
      title={navLinks.dataMethods.label}
      intro={<p>{DATA_METHODS_INTRO}</p>}
    >
      <DataMethodsDirectory entries={dataMethodsEntries} tagColors={getTagColors()} />
    </ResourcePage>
  );
}
