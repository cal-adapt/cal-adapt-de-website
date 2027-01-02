import type { ComponentProps } from "react";

import { navLinks } from "@/config/navigation";

import GlossaryTerm from "./GlossaryTerm";

/** A `GlossaryTerm` that opens the glossary under Resources. */
export default function ResourcesGlossaryTerm(props: ComponentProps<typeof GlossaryTerm>) {
  return <GlossaryTerm glossaryHref={navLinks.glossary.href} {...props} />;
}
