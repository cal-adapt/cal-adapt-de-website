import { definitionParts } from "@/config/glossary";

import GlossaryTerm from "./GlossaryTerm";

interface GlossaryDefinitionProps {
  definition: string;
  glossaryHref?: string;
}

/** A definition, with the terms it mentions linked to their own entries. */
export default function GlossaryDefinition({ definition, glossaryHref }: GlossaryDefinitionProps) {
  return definitionParts(definition).map((part, i) =>
    part.id ? (
      <GlossaryTerm key={i} id={part.id} glossaryHref={glossaryHref}>
        {part.text}
      </GlossaryTerm>
    ) : (
      part.text
    )
  );
}
