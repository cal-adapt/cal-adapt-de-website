import { render, screen, within } from "@testing-library/react";

import { describe, expect, it } from "vitest";

import { navLinks } from "@/config/navigation";
import { RESOURCES_PAGE } from "@/config/resources";

import Breadcrumb from "./Breadcrumb";

function trail() {
  const nav = screen.getByRole("navigation", { name: "Breadcrumb" });
  return within(nav)
    .getAllByRole("link")
    .map((link) => [link.textContent, link.getAttribute("href")]);
}

describe("Breadcrumb", () => {
  it("shows one page without a slash", () => {
    render(<Breadcrumb pages={[RESOURCES_PAGE]} />);
    expect(trail()).toEqual([["Resources", "/resources"]]);
    expect(screen.queryByText("/")).toBeNull();
  });

  it("separates pages with a slash hidden from screen readers", () => {
    render(<Breadcrumb pages={[RESOURCES_PAGE, navLinks.dataMethods]} />);
    expect(trail()).toEqual([
      ["Resources", "/resources"],
      ["Data Methods", "/resources/data-methods"],
    ]);
    expect(screen.getByText("/")).toHaveAttribute("aria-hidden", "true");
  });
});
