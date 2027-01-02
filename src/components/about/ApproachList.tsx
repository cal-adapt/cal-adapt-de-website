import { Code, type LucideIcon, ShieldCheck, Users } from "lucide-react";

import { ABOUT_APPROACH, type ApproachId } from "@/config/about";

import styles from "./ApproachList.module.scss";

const ICONS: Record<ApproachId, LucideIcon> = {
  "co-production": Users,
  "quality-control": ShieldCheck,
  "open-design": Code,
};

/** How the tools are developed, in three columns. */
export default function ApproachList() {
  return (
    // Safari needs the role, because the list has no bullets.
    <ul role="list" className={styles.list}>
      {ABOUT_APPROACH.items.map(({ id, heading, text }) => {
        const ApproachIcon = ICONS[id];
        return (
          <li key={id}>
            <ApproachIcon className={styles.icon} size={22} strokeWidth={1.5} aria-hidden />
            <h4 className={styles.heading}>{heading}</h4>
            <p className={styles.text}>{text}</p>
          </li>
        );
      })}
    </ul>
  );
}
