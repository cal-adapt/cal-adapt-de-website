import clsx from "clsx";
import type { ReactNode } from "react";

import styles from "./TileGrid.module.scss";

interface TileGridProps {
  /** The most columns the grid grows to. It starts with one on a phone. */
  columns: 2 | 3;
  children: ReactNode;
}

/** A bordered grid whose tiles share the lines between them. */
export default function TileGrid({ columns, children }: TileGridProps) {
  return <div className={clsx(styles.grid, columns === 3 && styles.threeColumns)}>{children}</div>;
}

interface TileProps {
  /** `li` for a tile in a list. */
  as?: "div" | "li";
  className?: string;
  children: ReactNode;
}

export function Tile({ as: Element = "div", className, children }: TileProps) {
  return <Element className={clsx(styles.tile, className)}>{children}</Element>;
}

interface TileTitleProps {
  level: 3 | 4;
  children: ReactNode;
}

export function TileTitle({ level, children }: TileTitleProps) {
  const Heading = level === 3 ? "h3" : "h4";
  return <Heading className={styles.title}>{children}</Heading>;
}

export function TileText({ children }: { children: ReactNode }) {
  return <p className={styles.text}>{children}</p>;
}
