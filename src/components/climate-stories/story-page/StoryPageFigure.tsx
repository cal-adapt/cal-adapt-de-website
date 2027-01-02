import ArrowLink from "@/components/common/ui/ArrowLink";
import ToolButton from "@/components/common/ui/ToolButton";

import type { StoryFigureFrameProps } from "../figures/StoryToolFigure";

import styles from "./StoryPageFigure.module.scss";

/** A story's chart or map, with links to its tool and to further reading below it. */
export default function StoryPageFigure({
  caption,
  toolLinks = [],
  relatedLinks = [],
  children,
}: StoryFigureFrameProps) {
  return (
    <figure className={styles.figure}>
      {children}
      {caption ? <figcaption className={styles.caption}>{caption}</figcaption> : null}
      {toolLinks.length > 0 ? (
        <div className={styles.links}>
          <span className={styles.label}>Open in</span>
          {toolLinks.map(({ navLink, href }) => (
            <ToolButton key={href} navLink={navLink} href={href} />
          ))}
        </div>
      ) : null}
      {relatedLinks.length > 0 ? (
        <div className={styles.links}>
          <span className={styles.label}>Read more</span>
          {relatedLinks.map(({ label, href }) => (
            <ArrowLink key={href} href={href}>
              {label}
            </ArrowLink>
          ))}
        </div>
      ) : null}
    </figure>
  );
}
