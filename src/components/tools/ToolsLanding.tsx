import FeedbackLinks from "@/components/common/content/FeedbackLinks";
import Container from "@/components/common/layout/Container";
import PageHero from "@/components/common/layout/PageHero";
import TitleText from "@/components/common/layout/TitleText";
import Badge from "@/components/common/ui/Badge";
import {
  TOOLS_BETA,
  TOOLS_COMING,
  TOOLS_EXPLORE,
  TOOLS_HAZARD,
  TOOLS_HEADLINE,
  TOOLS_IMAGE,
  TOOLS_INTRO,
  TOOLS_STANDALONE,
} from "@/config/tools";

import AnalyticsBanner from "./AnalyticsBanner";
import ToolGrid from "./ToolGrid";

import styles from "./ToolsLanding.module.scss";

const EXPLORE_ID = "tools-explore";
const BETA_ID = "tools-beta";

export default function ToolsLanding() {
  return (
    <Container spacing="page">
      <PageHero title={TOOLS_HEADLINE} intro={TOOLS_INTRO} image={TOOLS_IMAGE} imageSide="right" />

      <section className={styles.explore} aria-labelledby={EXPLORE_ID}>
        <TitleText id={EXPLORE_ID} title={TOOLS_EXPLORE.heading}>
          <p>{TOOLS_EXPLORE.text}</p>
        </TitleText>
        <div className={styles.grids}>
          <ToolGrid group={TOOLS_STANDALONE} note={TOOLS_COMING} />
          <ToolGrid group={TOOLS_HAZARD} />
        </div>
      </section>

      <section className={styles.beta} aria-labelledby={BETA_ID}>
        <TitleText
          id={BETA_ID}
          title={
            <>
              {TOOLS_BETA.heading} <Badge>Beta</Badge>
            </>
          }
        >
          <p>{TOOLS_BETA.text}</p>
          <p>
            {TOOLS_BETA.feedback} Send your feedback to <FeedbackLinks />. Your input helps us build
            tools that work for the people who use them.
          </p>
        </TitleText>
      </section>

      <AnalyticsBanner className={styles.banner} />
    </Container>
  );
}
