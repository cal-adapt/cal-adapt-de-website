import type { Metadata } from "next";

import AboutLanding from "@/components/about/AboutLanding";
import { ABOUT_HEADLINE } from "@/config/about";
import { SITE_TITLE } from "@/config/constants";
import { navLinks } from "@/config/navigation";

export const metadata: Metadata = {
  title: `${navLinks.about.label} - ${SITE_TITLE}`,
  description: ABOUT_HEADLINE,
  alternates: { canonical: navLinks.about.href },
};

export default function AboutRoute() {
  return <AboutLanding />;
}
