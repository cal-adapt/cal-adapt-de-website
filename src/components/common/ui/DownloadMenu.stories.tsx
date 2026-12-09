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
      { id: "chart", label: "Figure", onSelect: fn() },
      { id: "data", label: "Data", onSelect: fn() },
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
      { id: "chart", label: "Figure", onSelect: fn() },
      { id: "data", label: "Data", onSelect: fn() },
      { id: "code", label: "Source code", onSelect: fn(), disabled: true },
    ],
  },
};

export const SelectAnOption: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", { name: /download/i });

    await userEvent.click(button);
    await expect(button).toHaveAttribute("aria-expanded", "true");

    await userEvent.click(canvas.getByRole("button", { name: "Data" }));
    await expect(args.items[1].onSelect).toHaveBeenCalled();
    await expect(canvas.queryByRole("button", { name: "Data" })).not.toBeInTheDocument();
  },
};

export const KeyboardUse: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", { name: /download/i });

    // Tab from the open button reaches the first option.
    button.focus();
    await userEvent.keyboard("{Enter}");
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Figure" })).toHaveFocus();

    // Escape closes the list and puts focus back on the button.
    await userEvent.keyboard("{Escape}");
    await expect(canvas.queryByRole("button", { name: "Figure" })).not.toBeInTheDocument();
    await expect(button).toHaveFocus();
  },
};
