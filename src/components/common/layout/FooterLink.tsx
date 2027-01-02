import { ExternalLink } from "lucide-react";

import Link from "@/components/common/ui/Link";
import NewTabNote from "@/components/common/ui/NewTabNote";
import type { NavLink } from "@/config/navigation";
import { isExternalUrl } from "@/utils/url";

import styles from "./Footer.module.scss";

function ExternalLabel({ label }: { label: string }) {
  const lastSpace = label.lastIndexOf(" ");
  return (
    <>
      {label.slice(0, lastSpace + 1)}
      <span className={styles.noWrap}>
        {label.slice(lastSpace + 1)}
        <ExternalLink className={styles.externalIcon} size={12} aria-hidden />
      </span>
      <NewTabNote />
    </>
  );
}

export default function FooterLink({ link }: { link: NavLink }) {
  return (
    <Link className={styles.link} href={link.href}>
      {isExternalUrl(link.href) ? <ExternalLabel label={link.label} /> : link.label}
    </Link>
  );
}
