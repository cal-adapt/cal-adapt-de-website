import Image from "next/image";

import clsx from "clsx";
import { ArrowUpRight } from "lucide-react";

import Container from "@/components/common/layout/Container";
import PageHero from "@/components/common/layout/PageHero";
import Button from "@/components/common/ui/Button";
import Link from "@/components/common/ui/Link";
import NewTabNote from "@/components/common/ui/NewTabNote";
import {
  ABOUT_APPROACH,
  ABOUT_BENEFITS,
  ABOUT_DEEPER,
  ABOUT_DISCLAIMER,
  ABOUT_ECOSYSTEM,
  ABOUT_EXPLORING,
  ABOUT_HEADLINE,
  ABOUT_MAP,
  ABOUT_PARTNERS,
  ABOUT_PHOTO,
  ABOUT_WHATS_NEW,
} from "@/config/about";
import { ANALYTICS_ENGINE_URL } from "@/config/constants";
import { navLinks } from "@/config/navigation";

import AboutSection from "./AboutSection";
import ApproachList from "./ApproachList";
import BenefitList from "./BenefitList";
import EcosystemSites from "./EcosystemSites";
import PartnerLogos from "./PartnerLogos";

import styles from "./AboutLanding.module.scss";

function ExternalLink({ href, children }: { href: string; children: string }) {
  return (
    <Link href={href}>
      {children}
      <NewTabNote />
    </Link>
  );
}

function HomeLink() {
  return <Link href={navLinks.home.href}>Cal-Adapt.org</Link>;
}

export default function AboutLanding() {
  return (
    <Container spacing="page">
      <PageHero title={ABOUT_HEADLINE} backdrop={ABOUT_MAP} />

      <div className={styles.body}>
        <div className={styles.column}>
          <AboutSection id={ABOUT_ECOSYSTEM.id} heading={ABOUT_ECOSYSTEM.heading}>
            <p>{ABOUT_ECOSYSTEM.lead}</p>
            <EcosystemSites />
            <p>{ABOUT_ECOSYSTEM.close}</p>
          </AboutSection>

          <AboutSection id={ABOUT_EXPLORING.id} heading={ABOUT_EXPLORING.heading}>
            <p>
              <HomeLink /> makes high-resolution climate projections and quality-controlled
              historical weather data publicly available through interactive, easy-to-use tools. It
              is designed for understanding trends and getting a holistic view of a place, such as
              how extreme heat or other climate hazards may change in a particular region of
              California. Instead of requiring programming skills, the tools offer visual
              exploration with clear context to help users interpret what they see.
            </p>
            <p>{ABOUT_EXPLORING.funding}</p>

            <AboutSection id={ABOUT_WHATS_NEW.id} heading={ABOUT_WHATS_NEW.heading} level={3}>
              <p>
                <HomeLink /> is being rebuilt using data from California’s Fifth Climate Change
                Assessment. The update focuses on new and updated tools; highly used tools from
                earlier versions of Cal-Adapt are being re-developed with new climate data,
                alongside new tools co-produced with users to address emerging needs such as global
                warming levels, uncertainty, and compound climate events.
              </p>
            </AboutSection>

            <AboutSection id={ABOUT_APPROACH.id} heading={ABOUT_APPROACH.heading} level={3}>
              <p>{ABOUT_APPROACH.lead}</p>
              <ApproachList />
            </AboutSection>

            <AboutSection id={ABOUT_PARTNERS.id} heading={ABOUT_PARTNERS.heading} level={3}>
              <p>
                Cal-Adapt is led by{" "}
                <ExternalLink href="https://eaglerockanalytics.com/">
                  Eagle Rock Analytics
                </ExternalLink>{" "}
                in partnership with{" "}
                <ExternalLink href="https://www.lbl.gov/">
                  Lawrence Berkeley National Laboratory
                </ExternalLink>
                , <ExternalLink href="https://sig-gis.com/">Spatial Informatics Group</ExternalLink>
                , and Sowing Change Strategies, and is developed in coordination with the broader
                Cal-Adapt team and other CEC-funded climate research efforts.
              </p>
              <PartnerLogos />
            </AboutSection>
          </AboutSection>

          <AboutSection id={ABOUT_BENEFITS.id} heading={ABOUT_BENEFITS.heading}>
            <BenefitList />
          </AboutSection>

          <AboutSection
            id={ABOUT_DEEPER.id}
            heading={ABOUT_DEEPER.heading}
            className={clsx(styles.divided, styles.deeper)}
          >
            <p>
              <HomeLink /> is built for quick, visual exploration. For detailed analyses that
              require extensive data and technical or scientific expertise, visit{" "}
              <ExternalLink href={ANALYTICS_ENGINE_URL}>analytics.cal-adapt.org</ExternalLink>. It
              offers in-depth scientific guidance, a catalog of downscaled climate data, and
              multiple ways to access that data. Cal-Adapt’s cloud computing environment is
              available to California energy sector partners, and the code and notebooks behind it
              are publicly available on{" "}
              <ExternalLink href="https://github.com/cal-adapt/">GitHub</ExternalLink>.
            </p>
            <div className={styles.actions}>
              <Button
                href={ANALYTICS_ENGINE_URL}
                suffix={<ArrowUpRight size={16} strokeWidth={1.75} aria-hidden />}
              >
                {ABOUT_DEEPER.analyticsLabel}
                <NewTabNote />
              </Button>
              <Button variant="outline" href={navLinks.contact.href}>
                {ABOUT_DEEPER.contactLabel}
              </Button>
            </div>
          </AboutSection>

          <Image
            src={ABOUT_PHOTO.src}
            alt={ABOUT_PHOTO.alt}
            width={ABOUT_PHOTO.width}
            height={ABOUT_PHOTO.height}
            className={styles.photo}
            style={{ backgroundImage: `url("${ABOUT_PHOTO.sky}")` }}
          />

          <AboutSection id={ABOUT_DISCLAIMER.id} heading={ABOUT_DISCLAIMER.heading} smallPrint>
            {ABOUT_DISCLAIMER.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </AboutSection>
        </div>
      </div>
    </Container>
  );
}
