import clsx from "clsx";

import type { ClimateStoryEntry } from "@/config/climate-stories";

import styles from "./StoryPhoto.module.scss";

interface StoryPhotoProps {
  story: ClimateStoryEntry;
  /** Loads the photo right away, for the top of a page. */
  priority?: boolean;
  className?: string;
}

/** A story's photo, or a gray box until it has one. */
export default function StoryPhoto({ story, priority = false, className }: StoryPhotoProps) {
  const { image } = story;
  if (!image) return <div className={clsx(styles.photo, className)} />;

  return (
    <picture>
      <source srcSet={image.webp} type="image/webp" />
      <img
        src={image.fallback}
        alt=""
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        className={clsx(styles.photo, className)}
      />
    </picture>
  );
}
