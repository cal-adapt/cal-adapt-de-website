import { ANALYTICS_ENGINE_NAME, ANALYTICS_ENGINE_URL } from "@/config/constants";
import { navLinks } from "@/config/navigation";

export const ABOUT_HEADLINE =
  "Cal-Adapt brings together research and development efforts designed to make California climate data accessible to the people who plan for it.";

export const ABOUT_MAP = {
  webp: "/img/about/california-dots.webp",
  fallback: "/img/about/california-dots.png",
  width: 658,
  height: 770,
};

/** The home page's photo, in two layers: the rocks are cut out, and the sky goes behind them. */
export const ABOUT_PHOTO = {
  src: "/img/homepage-hero/rocks.webp",
  sky: "/img/homepage-hero/sky.webp",
  alt: "Joshua trees and boulders in a California desert",
  width: 2560,
  height: 1440,
};

export const ABOUT_ECOSYSTEM = {
  id: "ecosystem",
  heading: "The Cal-Adapt ecosystem",
  lead: "It is one connected resource with different entry points for different needs.",
  sites: [
    {
      name: "Cal-Adapt",
      text: "Offers interactive maps, visualizations, and accessible tools for exploring climate data.",
      href: navLinks.home.href,
      linkLabel: "Cal-Adapt.org",
    },
    {
      name: ANALYTICS_ENGINE_NAME,
      text: "Offers in-depth scientific guidance, data access, and technical analysis resources.",
      href: ANALYTICS_ENGINE_URL,
      linkLabel: "analytics.cal-adapt.org",
    },
  ],
  close:
    "Both draw on the same data, science, and team, and they are designed so users can move between them as their questions grow.",
};

export const ABOUT_EXPLORING = {
  id: "exploring",
  heading: "Exploring climate data on Cal-Adapt.org",
  funding:
    "Cal-Adapt is funded by the California Energy Commission (CEC) through the Electric Program Investment Charge (EPIC) and is built to inform electricity sector resilience.",
};

export const ABOUT_WHATS_NEW = { id: "whats-new", heading: "What’s new" };

export const ABOUT_APPROACH = {
  id: "development-approach",
  heading: "Development approach",
  lead: "Cal-Adapt’s tools are developed with their users, not just for them. The approach includes:",
  items: [
    {
      id: "co-production",
      heading: "Co-production with key users",
      text: "Partners help design, test, and refine new tools in short development cycles.",
    },
    {
      id: "quality-control",
      heading: "Rigorous quality control",
      text: "Data and tools go through scientific and statistical quality assurance and quality control.",
    },
    {
      id: "open-design",
      heading: "Open and transparent design",
      text: "Tool code and documentation are openly available, supporting transparency and reproducibility.",
    },
  ],
} as const;

export type ApproachId = (typeof ABOUT_APPROACH)["items"][number]["id"];

export const ABOUT_PARTNERS = { id: "project-partnership", heading: "Project partnership" };

export const ABOUT_BENEFITS = {
  id: "project-benefits",
  heading: "Project benefits",
  items: [
    "Climate information that is easy to find, understand, and use for resilience planning.",
    "Visualizations that show how multiple climate hazards can occur together, not just single variables.",
    "A guided path from simple exploration to more advanced analysis as users’ needs grow.",
    "Tools and guidance shaped directly by the people who use them.",
    "Reliable, transparent, and quality-controlled data and tools, curated by multidisciplinary experts.",
    "Clear connections to state policy, rulemaking, and other EPIC-funded research.",
  ],
};

export const ABOUT_DEEPER = {
  id: "go-deeper",
  heading: "Ready to go deeper?",
  analyticsLabel: ANALYTICS_ENGINE_NAME,
  contactLabel: "Contact us",
};

// Legal text. Keep the wording exactly as the team supplied it.
export const ABOUT_DISCLAIMER = {
  id: "disclaimer",
  heading: "General disclaimer",
  paragraphs: [
    "This material is provided for informational purposes only. While the Cal-Adapt team has made reasonable efforts to ensure the accuracy and completeness of the information presented herein, this work is provided on an “as-is” basis without warranties of any kind, express or implied, including but not limited to warranties of accuracy, completeness, fitness for a particular purpose, or non-infringement. The findings, conclusions, and recommendations presented in this material represent the analysis and professional judgment of the authors and do not necessarily reflect the official positions or policies of the California Energy Commission or the State of California.",
    "This analysis is based on current scientific understanding, available data, and specified modeling assumptions as of the publication date. The information in this material may become outdated as new data and methodologies become available.",
    "This material is intended to support long-term energy system planning and policy development. It should not be used for real-time operational decisions, emergency response, or applications requiring high-frequency data updates without independent verification. Users are responsible for evaluating the applicability of this analysis to their specific context and for seeking additional expert guidance as needed. The Cal-Adapt team shall not be liable for any damages, losses, or claims, - whether direct, indirect, consequential, or incidental - arising from the use of or reliance upon this material.",
  ],
};
