import Container from "@/components/common/layout/Container";
import PageHero from "@/components/common/layout/PageHero";
import Link from "@/components/common/ui/Link";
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

      <section className={styles.feedback} aria-labelledby="resources-feedback">
        <h2 id="resources-feedback" className={styles.feedbackHeading}>
          {RESOURCES_FEEDBACK.heading}
        </h2>
        <p className={styles.feedbackText}>
          {RESOURCES_FEEDBACK.lead} Contact us at{" "}
          <Link href={`mailto:${RESOURCES_FEEDBACK.email}`}>{RESOURCES_FEEDBACK.email}</Link> or
          fill out our <Link href={RESOURCES_FEEDBACK.formHref}>feedback form</Link>.
        </p>
      </section>
    </Container>
  );
}
