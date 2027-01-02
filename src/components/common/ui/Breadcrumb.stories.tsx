import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { navLinks } from "@/config/navigation";
import { RESOURCES_PAGE } from "@/config/resources";

import Breadcrumb from "./Breadcrumb";

const meta = {
  title: "Common/Breadcrumb",
  component: Breadcrumb,
  tags: ["autodocs"],
  args: { pages: [RESOURCES_PAGE, navLinks.dataMethods] },
} satisfies Meta<typeof Breadcrumb>;

export default meta;

type Story = StoryObj<typeof meta>;

export const TwoPages: Story = {};

export const OnePage: Story = { args: { pages: [RESOURCES_PAGE] } };
