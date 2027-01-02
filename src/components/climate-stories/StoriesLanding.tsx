import Container from "@/components/common/layout/Container";
import PageHero from "@/components/common/layout/PageHero";
import TitleText from "@/components/common/layout/TitleText";
import Link from "@/components/common/ui/Link";
import NewTabNote from "@/components/common/ui/NewTabNote";
import {
  climateStoryCatalog,
  STORIES_AUDIENCE,
  STORIES_HEADLINE,
  STORIES_HOW,
  STORIES_INTRO,
} from "@/config/climate-stories";
import { ANALYTICS_ENGINE_URL } from "@/config/constants";

import StoryTile from "./StoryTile";

import styles from "./StoriesLanding.module.scss";

const HOW_ID = "stories-how";
const AUDIENCE_ID = "stories-audience";

export default function StoriesLanding() {
  return (
    <Container spacing="page">
      <PageHero title={STORIES_HEADLINE} intro={STORIES_INTRO} />

      <ul className={styles.tiles}>
        {climateStoryCatalog.map((story) => (
          <StoryTile key={story.id} story={story} />
        ))}
      </ul>

      <div className={styles.about}>
        <section aria-labelledby={HOW_ID}>
          <TitleText id={HOW_ID} title={STORIES_HOW.heading}>
            <p>{STORIES_HOW.lead}</p>
            <p>{STORIES_HOW.angles}</p>
            <ul>
              {STORIES_HOW.examples.map((example) => (
                <li key={example}>{example}</li>
              ))}
            </ul>
            <p>{STORIES_HOW.close}</p>
          </TitleText>
        </section>

        <section aria-labelledby={AUDIENCE_ID}>
          <TitleText id={AUDIENCE_ID} title={STORIES_AUDIENCE.heading}>
            <p>
              {STORIES_AUDIENCE.text} And if you need to go further, such as building custom metrics
              or running advanced statistical analyses, stories point you to the{" "}
              <Link href={ANALYTICS_ENGINE_URL}>
                Cal-Adapt: Analytics Engine
                <NewTabNote />
              </Link>
              , which offers Python tools and notebooks for deeper analysis.
            </p>
          </TitleText>
        </section>
      </div>
    </Container>
  );
}
