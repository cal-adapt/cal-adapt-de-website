import { Check } from "lucide-react";

import { ABOUT_BENEFITS } from "@/config/about";

import styles from "./BenefitList.module.scss";

export default function BenefitList() {
  return (
    // Safari needs the role, because the list has no bullets.
    <ul role="list" className={styles.list}>
      {ABOUT_BENEFITS.items.map((benefit) => (
        <li key={benefit} className={styles.item}>
          <Check className={styles.check} size={16} strokeWidth={2} aria-hidden />
          {benefit}
        </li>
      ))}
    </ul>
  );
}
