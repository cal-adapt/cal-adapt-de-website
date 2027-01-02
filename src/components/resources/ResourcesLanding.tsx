import FeedbackLinks from "@/components/common/content/FeedbackLinks";
import Container from "@/components/common/layout/Container";
import PageHero from "@/components/common/layout/PageHero";
import TitleText from "@/components/common/layout/TitleText";
import LinkTile, { LinkTileList } from "@/components/common/ui/LinkTile";
import NavLinkIcon from "@/components/common/ui/NavLinkIcon";
import {
  resourceEntries,
  RESOURCES_FEEDBACK,
  RESOURCES_HEADLINE,
  RESOURCES_IMAGE,
  RESOURCES_INTRO,
} from "@/config/resources";

import styles from "./ResourcesLanding.module.scss";

const FEEDBACK_ID = "resources-feedback";

export default function ResourcesLanding() {
  return (
    <Container spacing="page">
      <PageHero title={RESOURCES_HEADLINE} intro={RESOURCES_INTRO} image={RESOURCES_IMAGE} />

      <LinkTileList>
        {resourceEntries.map(({ page, heading, description, linkLabel }) => (
          <LinkTile
            key={page.id}
            href={page.href}
            icon={<NavLinkIcon link={page} size={24} />}
            heading={heading}
            description={description}
            linkLabel={linkLabel}
          />
        ))}
      </LinkTileList>

      <div className={styles.band} />

      <section className={styles.feedback} aria-labelledby={FEEDBACK_ID}>
        <TitleText id={FEEDBACK_ID} title={RESOURCES_FEEDBACK.heading}>
          <p>
            {RESOURCES_FEEDBACK.lead} Contact us at <FeedbackLinks />.
          </p>
        </TitleText>
      </section>
    </Container>
  );
}
