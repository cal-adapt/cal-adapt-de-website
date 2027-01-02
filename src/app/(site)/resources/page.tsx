import type { Metadata } from "next";

import ResourcesLanding from "@/components/resources/ResourcesLanding";
import { SITE_TITLE } from "@/config/constants";
import { navLinks, navSections } from "@/config/navigation";
import { RESOURCES_HEADLINE } from "@/config/resources";

export const metadata: Metadata = {
  title: `${navSections.resources.label} - ${SITE_TITLE}`,
  description: RESOURCES_HEADLINE,
  alternates: { canonical: navLinks.allResources.href },
};

export default function ResourcesRoute() {
  return <ResourcesLanding />;
}
