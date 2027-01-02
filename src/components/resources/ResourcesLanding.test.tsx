import { render, screen, within } from "@testing-library/react";

import { describe, expect, it } from "vitest";

import { FEEDBACK_URL } from "@/config/constants";
import { FOOTER_CONTACT_EMAIL, navLinks } from "@/config/navigation";
import { resourceEntries } from "@/config/resources";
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
    expect(within(section).getByRole("link", { name: FOOTER_CONTACT_EMAIL })).toHaveAttribute(
      "href",
      navLinks.contact.href
    );
    expect(within(section).getByRole("link", { name: "feedback form" })).toHaveAttribute(
      "href",
      FEEDBACK_URL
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
