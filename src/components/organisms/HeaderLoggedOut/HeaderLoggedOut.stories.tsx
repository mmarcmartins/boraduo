import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { HeaderLoggedOut } from "./HeaderLoggedOut";

const meta = {
  title: "Organisms/HeaderLoggedOut",
  component: HeaderLoggedOut,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
  },
  args: {
    showSignOut: false,
    onSignOut: fn(),
    onNavigateHome: fn(),
  },
  argTypes: {
    showSignOut: { control: "boolean" },
    className: { control: "text" },
    onSignOut: { action: "onSignOut" },
    onNavigateHome: { action: "onNavigateHome" },
  },
} satisfies Meta<typeof HeaderLoggedOut>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  globals: {
    viewport: { value: "desktop", isRotated: false },
  },
};

export const WithSignOut: Story = {
  args: {
    showSignOut: true,
  },
  globals: {
    viewport: { value: "desktop", isRotated: false },
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const signOutButton = canvas.getByRole("button", { name: "Sair" });
    await expect(signOutButton).toBeVisible();
    await userEvent.click(signOutButton);
    await expect(args.onSignOut).toHaveBeenCalledTimes(1);
  },
};

export const Mobile: Story = {
  globals: {
    viewport: { value: "mobile", isRotated: false },
  },
};

export const MobileWithSignOut: Story = {
  args: {
    showSignOut: true,
  },
  globals: {
    viewport: { value: "mobile", isRotated: false },
  },
};
