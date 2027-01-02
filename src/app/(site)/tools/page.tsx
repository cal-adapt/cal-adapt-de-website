import type { Metadata } from "next";

import ToolsLanding from "@/components/tools/ToolsLanding";
import { SITE_TITLE } from "@/config/constants";
import { navLinks, navSections } from "@/config/navigation";
import { TOOLS_HEADLINE } from "@/config/tools";

export const metadata: Metadata = {
  title: `${navSections.tools.label} - ${SITE_TITLE}`,
  description: TOOLS_HEADLINE,
  alternates: { canonical: navLinks.allTools.href },
};

export default function ToolsRoute() {
  return <ToolsLanding />;
}
