import NextLink from "next/link";

import clsx from "clsx";
import type { CSSProperties } from "react";

import type { DataMethodsTag } from "@/config/data-methods";
import { topicHref } from "@/lib/data-methods/search-params";

import { getTagColor } from "./tag-colors";

import styles from "./TopicTag.module.scss";

/** A page's topics, each linking to the data methods index filtered to that topic. */
export default function TopicLinks({ tags }: { tags: readonly DataMethodsTag[] }) {
  return (
    <div className={styles.group}>
      {tags.map((tag) => (
        <NextLink
          key={tag}
          href={topicHref(tag)}
          className={clsx(styles.tag, styles.interactive)}
          style={{ "--tag-color": getTagColor(tag) } as CSSProperties}
        >
          {tag} <span className="sr-only">data methods</span>
        </NextLink>
      ))}
    </div>
  );
}
