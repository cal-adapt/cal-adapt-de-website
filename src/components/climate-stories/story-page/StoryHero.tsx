import type { ClimateStory } from "@/config/climate-stories";

import StoryPhoto from "../StoryPhoto";

import styles from "./StoryHero.module.scss";

/** A story's photo across the page, with its title on a white card over the bottom edge. */
export default function StoryHero({ story }: { story: ClimateStory }) {
  return (
    <header>
      <StoryPhoto story={story} priority className={styles.photo} />
      <div className={styles.frame}>
        <div className={styles.card}>
          <h1 className={styles.title}>{story.title}</h1>
          <p className={styles.summary}>{story.summary}</p>
          <div className={styles.dates}>
            {story.published ? <p>Published: {story.published}</p> : null}
            <p>Last updated: {story.lastUpdated}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
