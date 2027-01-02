import { ArrowRight } from "lucide-react";

import Badge from "@/components/common/ui/Badge";
import Link from "@/components/common/ui/Link";
import ToolIcon from "@/components/common/ui/ToolIcon";
import { isBetaLink } from "@/config/navigation";
import { TOOL_PLACEHOLDER, toolPages, TOOLS_COMING } from "@/config/tools";

import styles from "./ToolGrid.module.scss";

/** Every tool as a cell that links to it, then a note about the tools to come. */
export default function ToolGrid() {
  return (
    <ul className={styles.grid}>
      {toolPages.map((page) => (
        <li key={page.id} className={styles.cell}>
          <div className={styles.top}>
            <span className={styles.icon}>
              <ToolIcon id={page.id} size={18} />
            </span>
            <ArrowRight className={styles.arrow} size={20} strokeWidth={1.5} aria-hidden />
          </div>
          <h3 className={styles.title}>
            <Link href={page.href} className={styles.link}>
              {page.label} {isBetaLink(page) ? <Badge>Beta</Badge> : null}
            </Link>
          </h3>
          <p className={styles.text}>{page.description ?? TOOL_PLACEHOLDER}</p>
          {page.shortcuts ? (
            <ul className={styles.packages} aria-label="Data packages">
              {page.shortcuts.map((shortcut) => (
                <li key={shortcut.id}>
                  <Link href={shortcut.href} className={styles.package}>
                    {shortcut.label}
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
        </li>
      ))}
      <li className={styles.cell}>
        <h3 className={styles.title}>{TOOLS_COMING.heading}</h3>
        <p className={styles.text}>{TOOLS_COMING.text}</p>
      </li>
    </ul>
  );
}
