import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { expect, fn, userEvent, within } from "storybook/test";

import DownloadMenu from "./DownloadMenu";

const meta = {
  title: "Common/DownloadMenu",
  component: DownloadMenu,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  args: {
    items: [
      { id: "chart", label: "Chart (PNG)", onSelect: fn() },
      { id: "data", label: "Data (CSV)", onSelect: fn() },
    ],
  },
} satisfies Meta<typeof DownloadMenu>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Disabled: Story = {
  args: { disabled: true, disabledTitle: "Download is available once the chart data loads" },
};

export const WithDisabledItem: Story = {
  args: {
    items: [
      { id: "chart", label: "Chart (PNG)", onSelect: fn() },
      { id: "data", label: "Data (CSV)", onSelect: fn() },
      { id: "code", label: "Source code", onSelect: fn(), disabled: true },
    ],
  },
};

export const KeyboardNavigation: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", { name: /download/i });

    await userEvent.click(button);
    const items = canvas.getAllByRole("menuitem");
    await expect(items[0]).toHaveFocus();

    await userEvent.keyboard("{ArrowDown}");
    await expect(items[1]).toHaveFocus();

    await userEvent.keyboard("{Enter}");
    await expect(args.items[1].onSelect).toHaveBeenCalled();
    await expect(canvas.queryByRole("menu")).not.toBeInTheDocument();
    await expect(button).toHaveFocus();
  },
};
