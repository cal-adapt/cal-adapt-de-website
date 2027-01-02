import { render, screen, within } from "@testing-library/react";

import { describe, expect, it } from "vitest";

import { FEEDBACK_URL } from "@/config/constants";
import { FOOTER_CONTACT_EMAIL, isBetaLink, navLinks } from "@/config/navigation";
import {
  TOOL_PLACEHOLDER,
  toolPages,
  TOOLS_ANALYTICS,
  TOOLS_COMING,
  TOOLS_IMAGE,
} from "@/config/tools";

import ToolsLanding from "./ToolsLanding";

function getCell(heading: string) {
  const title = screen.getByRole("heading", { level: 3, name: new RegExp(`^${heading}`) });
  return title.closest("li")!;
}

describe("ToolsLanding", () => {
  it("links every tool first, named by its title and beta badge", () => {
    render(<ToolsLanding />);

    for (const page of toolPages) {
      const cell = getCell(page.label);
      const [link] = within(cell).getAllByRole("link");

      expect(link).toHaveAccessibleName(isBetaLink(page) ? `${page.label} Beta` : page.label);
      expect(link).toHaveAttribute("href", page.href);
      expect(link).not.toHaveAttribute("target");
    }
  });

  it("describes each tool with the navigation's text, or a placeholder until it has one", () => {
    render(<ToolsLanding />);

    for (const page of toolPages) {
      const text = page.description ?? TOOL_PLACEHOLDER;
      expect(within(getCell(page.label)).getByText(text)).toBeInTheDocument();
    }
  });

  it("links the Data Download Tool's packages, after and outside the tool's own link", () => {
    render(<ToolsLanding />);
    const cell = getCell(navLinks.dataDownload.label);
    const [toolLink, ...packageLinks] = within(cell).getAllByRole("link");

    expect(toolLink).toHaveAttribute("href", navLinks.dataDownload.href);
    expect(packageLinks.map((link) => [link.textContent, link.getAttribute("href")])).toEqual(
      navLinks.dataDownload.shortcuts.map(({ label, href }) => [label, href])
    );
    for (const link of packageLinks) expect(toolLink).not.toContainElement(link);
    expect(screen.getAllByRole("list", { name: "Data packages" })).toHaveLength(1);
  });

  it("ends the grid with a note that is not a link", () => {
    render(<ToolsLanding />);
    const cell = getCell(TOOLS_COMING.heading);

    expect(cell.nextElementSibling).toBeNull();
    expect(within(cell).queryByRole("link")).not.toBeInTheDocument();
  });

  it("explains beta tools, with links for feedback", () => {
    render(<ToolsLanding />);
    const section = screen.getByRole("region", { name: /^About beta tools/ });

    expect(section).toHaveTextContent(
      "Send your feedback to support@cal-adapt.org or fill out our feedback form. Your input helps us build tools that work for the people who use them."
    );
    expect(within(section).getByRole("link", { name: FOOTER_CONTACT_EMAIL })).toHaveAttribute(
      "href",
      navLinks.contact.href
    );
    expect(within(section).getByRole("link", { name: "feedback form" })).toHaveAttribute(
      "href",
      FEEDBACK_URL
    );
  });

  it("links the banner's text and button to the Analytics Engine in a new tab", () => {
    render(<ToolsLanding />);
    const banner = screen.getByRole("region", { name: TOOLS_ANALYTICS.heading });
    const links = within(banner).getAllByRole("link");

    expect(links).toHaveLength(2);
    for (const link of links) {
      expect(link).toHaveAccessibleName(
        new RegExp(`^${TOOLS_ANALYTICS.name}\\s*\\(opens in a new tab\\)$`)
      );
      expect(link).toHaveAttribute("href", TOOLS_ANALYTICS.href);
      expect(link).toHaveAttribute("target", "_blank");
    }
  });

  it("offers the wind speed image as WebP, with the PNG as the fallback", () => {
    const { container } = render(<ToolsLanding />);
    const image = screen.getByRole("img", { name: TOOLS_IMAGE.alt });

    expect(image).toHaveAttribute("src", expect.stringMatching(/\.png$/));
    expect(container.querySelector("picture > source")).toMatchObject({
      type: "image/webp",
      srcset: expect.stringMatching(/\.webp$/),
    });
    expect(screen.getByText(TOOLS_IMAGE.caption)).toBeInTheDocument();
  });
});
