import { useId } from "react";

import clsx from "clsx";

import Icon from "@/components/common/ui/Icon";

import styles from "./DirectorySearch.module.scss";

interface DirectorySearchProps {
  /** Names the field for screen readers; only the placeholder is visible. */
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  /** `ruled` is underlined only, for the site's own pages. `boxed` matches the dashboard's fields. */
  variant?: "ruled" | "boxed";
}

/** A search field for narrowing a list on the page. */
export default function DirectorySearch({
  label,
  placeholder,
  value,
  onChange,
  variant = "ruled",
}: DirectorySearchProps) {
  const id = useId();

  return (
    <div className={clsx(styles.search, styles[variant])}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <Icon variant="search" className={styles.icon} aria-hidden />
      <input
        id={id}
        type="search"
        className={styles.input}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        autoComplete="off"
      />
    </div>
  );
}
