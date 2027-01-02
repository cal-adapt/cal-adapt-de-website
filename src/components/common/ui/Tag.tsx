import NextLink from "next/link";

import clsx from "clsx";
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";

import styles from "./Tag.module.scss";

interface TagProps {
  /** Any CSS colour that reads as small text on white. */
  color: string;
  children: ReactNode;
}

const colorStyle = (color: string) => ({ "--tag-color": color }) as CSSProperties;

/** An outlined label in its own colour, such as a page's topic. */
export default function Tag({ color, children }: TagProps) {
  return (
    <span className={styles.tag} style={colorStyle(color)}>
      {children}
    </span>
  );
}

/** A `Tag` that opens another page on this site. */
export function TagLink({ color, href, children }: TagProps & { href: string }) {
  return (
    <NextLink
      href={href}
      className={clsx(styles.tag, styles.interactive)}
      style={colorStyle(color)}
    >
      {children}
    </NextLink>
  );
}

interface TagButtonProps extends TagProps {
  selected: boolean;
  onClick: () => void;
}

/** A `Tag` that switches a filter on and off. */
export function TagButton({ color, selected, onClick, children }: TagButtonProps) {
  return (
    <button
      type="button"
      className={clsx(styles.tag, styles.interactive, styles.button, selected && styles.selected)}
      style={colorStyle(color)}
      aria-pressed={selected}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

/** Tags side by side, wrapping onto new lines. */
export function TagGroup({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={clsx(styles.group, className)} {...props} />;
}
