import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { METHOD_PAGES } from "@/components/data-methods/method-pages";
import MethodsDocument from "@/components/data-methods/MethodsDocument";
import ScrollTable from "@/components/data-methods/ScrollTable";
import ResourcesGlossaryTerm from "@/components/glossary/ResourcesGlossaryTerm";
import { SITE_TITLE } from "@/config/constants";
import { dataMethodsEntries } from "@/config/data-methods";
import { navLinks } from "@/config/navigation";

interface DataMethodProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return dataMethodsEntries.map(({ page }) => ({ slug: page.href.split("/").at(-1) }));
}

async function findEntry(params: DataMethodProps["params"]) {
  const { slug } = await params;
  return dataMethodsEntries.find(
    ({ page }) => page.href === `${navLinks.dataMethods.href}/${slug}`
  );
}

export async function generateMetadata({ params }: DataMethodProps): Promise<Metadata> {
  const entry = await findEntry(params);
  if (!entry) return {};
  return {
    title: `${navLinks.dataMethods.label} - ${entry.page.label} - ${SITE_TITLE}`,
    description: entry.summary,
    alternates: { canonical: entry.page.href },
  };
}

export default async function DataMethodPage({ params }: DataMethodProps) {
  const entry = await findEntry(params);
  if (!entry) notFound();

  const MethodPage = METHOD_PAGES[entry.page.id];
  return (
    <MethodPage
      components={{
        wrapper: ({ children }) => <MethodsDocument entry={entry}>{children}</MethodsDocument>,
        GlossaryTerm: ResourcesGlossaryTerm,
        table: ScrollTable,
      }}
    />
  );
}
