import { FEEDBACK_URL } from "@/config/constants";
import {
  FOOTER_CONTACT_EMAIL,
  isNavLinkEnabled,
  type NavLink,
  navLinks,
  navSections,
} from "@/config/navigation";

export const RESOURCES_PAGE = {
  label: navSections.resources.label,
  href: navLinks.allResources.href,
} as const;

export const RESOURCES_HEADLINE =
  "Cal-Adapt resources help you understand the climate information behind our tools and stories, and use it with confidence.";

export const RESOURCES_INTRO =
  "Here you’ll find plain-language explanations of how climate variables are calculated, definitions of key terms, and links to more in-depth scientific and technical guidance.";

export const RESOURCES_IMAGE = {
  webp: "/img/resources/bay-area-satellite.webp",
  fallback: "/img/resources/bay-area-satellite.png",
  alt: "False-color satellite image of the San Francisco Bay Area",
  width: 1148,
  height: 630,
};

interface ResourceEntry {
  page: NavLink;
  heading: string;
  description: string;
  linkLabel: string;
}

const allResourceEntries: readonly ResourceEntry[] = [
  {
    page: navLinks.dataMethods,
    heading: "Data Methods",
    description:
      "Data methods explain how each climate variable in Cal-Adapt is calculated, from the original climate model output to the transformed data product you see in our tools. Search for a variable or browse by topic to see the data used, the calculation steps, and what the results mean. Topics include extreme heat, energy demand, precipitation, renewable energy, and wildfire.",
    linkLabel: "Read more",
  },
  {
    page: navLinks.glossary,
    heading: "Glossary",
    description:
      "The glossary defines the climate and data terms used across Cal-Adapt, such as global warming levels, cooling degree days, and typical meteorological year. Where a term relates to a tool or data method, the entry links directly to it, so you can go from a definition to the data in a click.",
    linkLabel: "Read more",
  },
  {
    page: navLinks.moreGuidance,
    heading: "Scientific Guidance",
    description:
      "Using climate projections well means knowing what they can and can’t tell you. The Cal-Adapt: Analytics Engine’s General Climate Guidance explains how projections are generated, how global models are downscaled to California, and how emissions scenarios work. It also offers practical advice for using climate data in planning and decision making, and it links to more detailed guidance on topics like model selection, uncertainty, and global warming levels.",
    linkLabel: "Go to Cal-Adapt: Analytics Engine",
  },
  {
    page: navLinks.data,
    heading: "Data Documentation",
    description:
      "If you want to understand how the data is organized, stored, and described, the Analytics Engine’s Data Documentation offers technical detail on the climate model simulations behind Cal-Adapt, the structure and format of the data files, and the metadata standards used. It’s especially useful if you plan to access the data directly or work with it in your own analyses.",
    linkLabel: "Go to Cal-Adapt: Analytics Engine",
  },
];

export const resourceEntries = allResourceEntries.filter((entry) => isNavLinkEnabled(entry.page));

export const RESOURCES_FEEDBACK = {
  heading: "Questions or feedback?",
  lead: "Can’t find what you’re looking for, or have a suggestion to make these resources more useful?",
  email: FOOTER_CONTACT_EMAIL,
  formHref: FEEDBACK_URL,
};
