import { type ReactNode, useState } from "react";

import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import Tag, { TagButton, TagGroup, TagLink } from "./Tag";

const meta = {
  title: "Common/Tag",
  component: Tag,
  tags: ["autodocs"],
  args: { color: "#b71c1c", children: "Wildfire" },
} satisfies Meta<typeof Tag>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Label: Story = {};

export const LinkToPage: Story = {
  render: (args) => <TagLink {...args} href="/resources/data-methods" />,
};

function FilterExample({ color, children }: { color: string; children: ReactNode }) {
  const [selected, setSelected] = useState(true);
  return (
    <TagGroup role="group" aria-label="Filter by topic">
      <TagButton color={color} selected={selected} onClick={() => setSelected(!selected)}>
        {children}
      </TagButton>
      <TagButton color={color} selected={!selected} onClick={() => setSelected(!selected)}>
        Everything else
      </TagButton>
    </TagGroup>
  );
}

export const Filter: Story = { render: (args) => <FilterExample {...args} /> };
