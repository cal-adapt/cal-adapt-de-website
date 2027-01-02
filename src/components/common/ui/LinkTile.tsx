import type { ReactNode } from "react";

import { isExternalUrl } from "@/utils/url";

import { ArrowLinkCue } from "./ArrowLink";
import Link from "./Link";
import NewTabNote from "./NewTabNote";

import styles from "./LinkTile.module.scss";

interface LinkTileProps {
  href: string;
  icon?: ReactNode;
  heading: string;
  description: string;
  /** The words beside the arrow. Screen readers hear the heading as the link instead. */
  linkLabel: string;
}

/** A page or site to visit, as one link that covers the whole tile. Goes in a `LinkTileList`. */
export default function LinkTile({ href, icon, heading, description, linkLabel }: LinkTileProps) {
  return (
    <li className={styles.tile}>
      {icon}
      <h2 className={styles.heading}>
        <Link href={href} className={styles.link}>
          {heading}
          {isExternalUrl(href) ? <NewTabNote /> : null}
        </Link>
      </h2>
      <p className={styles.description}>{description}</p>
      <ArrowLinkCue href={href} className={styles.cue}>
        {linkLabel}
      </ArrowLinkCue>
    </li>
  );
}

/** Lays out `LinkTile`s in two columns, or one on a phone. */
export function LinkTileList({ children }: { children: ReactNode }) {
  return <ul className={styles.list}>{children}</ul>;
}
