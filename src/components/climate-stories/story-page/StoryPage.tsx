import Container from "@/components/common/layout/Container";
import type { ClimateStory } from "@/config/climate-stories";

import { getClimateStoryPage } from "../story-pages";

import { storyPageParts } from "./story-page-parts";
import StoryHero from "./StoryHero";

import styles from "./StoryPage.module.scss";

/** A story at `/climate-stories`. The story itself only needs content. */
export default function StoryPage({ story }: { story: ClimateStory }) {
  const page = getClimateStoryPage(story.slug);
  if (!page) return null;

  const { Body } = page;

  return (
    <article>
      <StoryHero story={story} />
      <Container spacing="page">
        <div className={styles.intro}>
          <p className={styles.label}>In this story</p>
          <p className={styles.introText}>{story.intro}</p>
        </div>
        <Body story={story} parts={storyPageParts} />
      </Container>
    </article>
  );
}
