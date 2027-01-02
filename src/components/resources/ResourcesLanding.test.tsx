import { render, screen, within } from "@testing-library/react";

import { describe, expect, it } from "vitest";

import { resourceEntries, RESOURCES_FEEDBACK } from "@/config/resources";
import { isExternalUrl } from "@/utils/url";

import ResourcesLanding from "./ResourcesLanding";

describe("ResourcesLanding", () => {
  it("gives every tile a single link, named by its title", () => {
    render(<ResourcesLanding />);

    for (const { page, heading, linkLabel } of resourceEntries) {
      const title = screen.getByRole("heading", { level: 2, name: new RegExp(`^${heading}`) });
      const tile = title.closest("li")!;
      const link = within(tile).getByRole("link");
      const external = isExternalUrl(page.href);

      expect(link).toHaveAccessibleName(
        external ? new RegExp(`^${heading}\\s*\\(opens in a new tab\\)$`) : heading
      );
      expect(link).toHaveAttribute("href", page.href);
      if (external) expect(link).toHaveAttribute("target", "_blank");
      else expect(link).not.toHaveAttribute("target");
      expect(within(tile).getByText(linkLabel)).toBeInTheDocument();
    }
  });

  it("ends with the feedback section and its two links", () => {
    render(<ResourcesLanding />);
    const section = screen.getByRole("region", { name: "Questions or feedback?" });

    expect(section).toHaveTextContent(
      "Can’t find what you’re looking for, or have a suggestion to make these resources more useful? Contact us at support@cal-adapt.org or fill out our feedback form."
    );
    expect(within(section).getByRole("link", { name: RESOURCES_FEEDBACK.email })).toHaveAttribute(
      "href",
      `mailto:${RESOURCES_FEEDBACK.email}`
    );
    expect(within(section).getByRole("link", { name: "feedback form" })).toHaveAttribute(
      "href",
      RESOURCES_FEEDBACK.formHref
    );
  });

  it("offers the satellite image as WebP, with the PNG as the fallback", () => {
    const { container } = render(<ResourcesLanding />);
    const image = screen.getByRole("img", { name: /satellite image/i });

    expect(image).toHaveAttribute("src", expect.stringMatching(/\.png$/));
    expect(container.querySelector("picture > source")).toMatchObject({
      type: "image/webp",
      srcset: expect.stringMatching(/\.webp$/),
    });
  });
});
