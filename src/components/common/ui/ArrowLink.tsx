import clsx from "clsx";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";

import Link from "@/components/common/ui/Link";
import { isExternalUrl } from "@/utils/url";

import NewTabNote from "./NewTabNote";

import styles from "./ArrowLink.module.scss";

interface ArrowLinkProps {
  href: string;
  className?: string;
  children: ReactNode;
}

function ArrowLinkContent({ href, children }: Omit<ArrowLinkProps, "className">) {
  const Arrow = isExternalUrl(href) ? ArrowUpRight : ArrowRight;

  return (
    <>
      <span className={styles.text}>{children}</span>
      <Arrow className={styles.arrow} size={16} strokeWidth={1.75} aria-hidden />
    </>
  );
}

/** An underlined link with an arrow: across for this site, up and out for others. */
export default function ArrowLink({ href, className, children }: ArrowLinkProps) {
  return (
    <Link href={href} className={clsx(styles.link, className)}>
      <ArrowLinkContent href={href}>{children}</ArrowLinkContent>
      {isExternalUrl(href) ? <NewTabNote /> : null}
    </Link>
  );
}

/** The look of an `ArrowLink` without the link, for a tile that is already one. */
export function ArrowLinkCue({ href, className, children }: ArrowLinkProps) {
  return (
    <span className={clsx(styles.link, className)} aria-hidden>
      <ArrowLinkContent href={href}>{children}</ArrowLinkContent>
    </span>
  );
}
