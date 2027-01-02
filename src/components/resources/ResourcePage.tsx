import clsx from "clsx";
import type { ReactNode } from "react";

import Container from "@/components/common/layout/Container";
import Breadcrumb, { type BreadcrumbPage } from "@/components/common/ui/Breadcrumb";

import styles from "./ResourcePage.module.scss";

interface ResourcePageProps {
  /** The pages above this one, shown as a breadcrumb. */
  parents: readonly BreadcrumbPage[];
  title: string;
  intro?: ReactNode;
  tags?: ReactNode;
  children: ReactNode;
}

/** The frame of a page under Resources: its title and introduction, then the page itself. */
export default function ResourcePage({ parents, title, intro, tags, children }: ResourcePageProps) {
  return (
    <Container spacing="page">
      <header className={clsx(styles.lead, tags && styles.tagged)}>
        <Breadcrumb pages={parents} />
        <h1 className={styles.title}>{title}</h1>
        {intro ? <div className={styles.intro}>{intro}</div> : null}
        {tags ? <div className={styles.tags}>{tags}</div> : null}
      </header>
      {children}
    </Container>
  );
}
