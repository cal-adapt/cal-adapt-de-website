import clsx from "clsx";
import { ArrowRight } from "lucide-react";

import Badge from "@/components/common/ui/Badge";
import Link from "@/components/common/ui/Link";
import type { ClimateStoryEntry } from "@/config/climate-stories";

import StoryPhoto from "./StoryPhoto";

import styles from "./StoryTile.module.scss";

/** A story to read, as one link that covers the whole tile, or a faded tile for one to come. */
export default function StoryTile({ story }: { story: ClimateStoryEntry }) {
  const published = story.status === "published";

  return (
    <li className={clsx(styles.tile, !published && styles.upcoming)}>
      <StoryPhoto story={story} className={styles.photo} />
      <h2 className={styles.title}>
        {published ? (
          <Link href={story.href} className={styles.link}>
            {story.title}
          </Link>
        ) : (
          <>
            {story.title} <Badge>Coming soon</Badge>
          </>
        )}
      </h2>
      <p className={styles.teaser}>{story.teaser}</p>
      {published ? <ArrowRight size={20} strokeWidth={1.5} aria-hidden /> : null}
    </li>
  );
}
