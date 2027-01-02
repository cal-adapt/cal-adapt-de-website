import type { Metadata } from "next";

import GlossaryDirectory from "@/components/glossary/GlossaryDirectory";
import ResourcePage from "@/components/resources/ResourcePage";
import { SITE_TITLE } from "@/config/constants";
import { GLOSSARY_INTRO, resourcesGlossaryEntries } from "@/config/glossary";
import { navLinks } from "@/config/navigation";
import { RESOURCES_PAGE } from "@/config/resources";

export const metadata: Metadata = {
  title: `${navLinks.glossary.label} - ${SITE_TITLE}`,
  description: GLOSSARY_INTRO,
  alternates: { canonical: navLinks.glossary.href },
};

export default function GlossaryPage() {
  return (
    <ResourcePage
      parents={[RESOURCES_PAGE]}
      title={navLinks.glossary.label}
      intro={<p>{GLOSSARY_INTRO}</p>}
    >
      <GlossaryDirectory entries={resourcesGlossaryEntries} />
    </ResourcePage>
  );
}
