import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { navLinks } from "@/config/navigation";
import { resourceEntries } from "@/config/resources";

import LinkTile, { LinkTileList } from "./LinkTile";
import NavLinkIcon from "./NavLinkIcon";

const [entry] = resourceEntries;

const meta = {
  title: "Common/LinkTile",
  component: LinkTile,
  tags: ["autodocs"],
  args: {
    href: entry.page.href,
    icon: <NavLinkIcon link={entry.page} size={24} />,
    heading: entry.heading,
    description: entry.description,
    linkLabel: entry.linkLabel,
  },
  render: (args) => (
    <LinkTileList>
      <LinkTile {...args} />
      <LinkTile {...args} />
    </LinkTileList>
  ),
} satisfies Meta<typeof LinkTile>;

export default meta;

type Story = StoryObj<typeof meta>;

export const ThisSite: Story = {};

export const OtherSite: Story = { args: { href: navLinks.moreGuidance.href } };
