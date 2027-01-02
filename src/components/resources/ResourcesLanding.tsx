import Container from "@/components/common/layout/Container";
import { ArrowLinkCue } from "@/components/common/ui/ArrowLink";
import Link from "@/components/common/ui/Link";
import NavLinkIcon from "@/components/common/ui/NavLinkIcon";
import {
  resourceEntries,
  RESOURCES_FEEDBACK,
  RESOURCES_HEADLINE,
  RESOURCES_INTRO,
} from "@/config/resources";
import { isExternalUrl } from "@/utils/url";

import styles from "./ResourcesLanding.module.scss";

export default function ResourcesLanding() {
  return (
    <Container spacing="page">
      <header className={styles.hero}>
        <picture>
          <source srcSet="/img/resources/bay-area-satellite.webp" type="image/webp" />
          <img
            src="/img/resources/bay-area-satellite.png"
            alt="False-color satellite image of the San Francisco Bay Area"
            width={1148}
            height={630}
            fetchPriority="high"
            className={styles.heroImage}
          />
        </picture>
        <div className={styles.heroText}>
          <h1 className={styles.headline}>{RESOURCES_HEADLINE}</h1>
          <p className={styles.intro}>{RESOURCES_INTRO}</p>
        </div>
      </header>

      <ul className={styles.entries}>
        {resourceEntries.map(({ page, heading, description, linkLabel }) => (
          <li key={page.id} className={styles.entry}>
            <NavLinkIcon link={page} size={24} />
            <h2 className={styles.entryHeading}>
              <Link href={page.href} className={styles.entryLink}>
                {heading}
                {isExternalUrl(page.href) ? (
                  <span className="sr-only"> (opens in a new tab)</span>
                ) : null}
              </Link>
            </h2>
            <p className={styles.text}>{description}</p>
            <ArrowLinkCue href={page.href} className={styles.entryCue}>
              {linkLabel}
            </ArrowLinkCue>
          </li>
        ))}
      </ul>

      <div className={styles.band} />

      <section className={styles.feedback} aria-labelledby="resources-feedback">
        <h2 id="resources-feedback" className={styles.feedbackHeading}>
          {RESOURCES_FEEDBACK.heading}
        </h2>
        <p className={styles.text}>
          {RESOURCES_FEEDBACK.lead} Contact us at{" "}
          <Link href={`mailto:${RESOURCES_FEEDBACK.email}`}>{RESOURCES_FEEDBACK.email}</Link> or
          fill out our <Link href={RESOURCES_FEEDBACK.formHref}>feedback form</Link>.
        </p>
      </section>
    </Container>
  );
}
