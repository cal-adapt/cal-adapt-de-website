import Link from "@/components/common/ui/Link";
import type { NavLink } from "@/config/navigation";

import styles from "./Breadcrumb.module.scss";

export type BreadcrumbPage = Pick<NavLink, "href" | "label">;

/** Links to the pages above the current one, from the top down. */
export default function Breadcrumb({ pages }: { pages: readonly BreadcrumbPage[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className={styles.trail}>
        {pages.map(({ href, label }, i) => (
          <li key={href}>
            {i > 0 ? <span aria-hidden>/</span> : null}
            <Link href={href}>{label}</Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}
