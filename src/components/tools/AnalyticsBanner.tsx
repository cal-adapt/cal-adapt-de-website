import clsx from "clsx";
import { ArrowUpRight, Terminal } from "lucide-react";

import Button from "@/components/common/ui/Button";
import Link from "@/components/common/ui/Link";
import NewTabNote from "@/components/common/ui/NewTabNote";
import { TOOLS_ANALYTICS } from "@/config/tools";

import styles from "./AnalyticsBanner.module.scss";

const HEADING_ID = "tools-analytics";

/** Points people who need more than the tools to the Analytics Engine. */
export default function AnalyticsBanner({ className }: { className?: string }) {
  const { heading, name, href } = TOOLS_ANALYTICS;

  return (
    <section className={clsx(styles.banner, className)} aria-labelledby={HEADING_ID}>
      <span className={styles.icon}>
        <Terminal size={18} strokeWidth={1.75} aria-hidden />
      </span>
      <h2 id={HEADING_ID} className={styles.heading}>
        {heading}
      </h2>
      <p className={styles.text}>
        If you need more depth, such as creating custom metrics or studying extreme events with
        advanced statistics, the{" "}
        <Link href={href}>
          {name}
          <NewTabNote />
        </Link>{" "}
        offers Python tools and a notebook interface for deeper climate data analysis.
      </p>
      <Button
        variant="tertiary"
        href={href}
        suffix={<ArrowUpRight size={16} strokeWidth={1.75} aria-hidden />}
      >
        {name}
        <NewTabNote />
      </Button>
    </section>
  );
}
