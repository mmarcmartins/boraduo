import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { OAuthButton } from "./index";

const meta: Meta<typeof OAuthButton> = {
  title: "Atoms/OAuthButton",
  component: OAuthButton,
  tags: ["autodocs"],
  args: {
    provider: "discord",
    loading: false,
    disabled: false,
    fullWidth: false,
    onClick: fn(),
  },
  argTypes: {
    provider: {
      control: "inline-radio",
      options: ["discord", "steam"],
    },
    loading: {
      control: "boolean",
    },
    disabled: {
      control: "boolean",
    },
    fullWidth: {
      control: "boolean",
    },
  },
};

export default meta;
type Story = StoryObj<typeof OAuthButton>;

export const Steam: Story = {
  args: {
    provider: "steam",
  },
};

export const Discord: Story = {
  args: {
    provider: "discord",
  },
};

export const Loading: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-4">
      <OAuthButton {...args} provider="discord" loading />
      <OAuthButton {...args} provider="steam" loading />
    </div>
  ),
};

export const Disabled: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-4">
      <OAuthButton {...args} provider="discord" disabled />
      <OAuthButton {...args} provider="steam" disabled />
    </div>
  ),
};

export const FullWidth: Story = {
  render: (args) => (
    <div className="flex max-w-[320px] flex-col gap-3">
      <OAuthButton {...args} provider="discord" fullWidth />
      <OAuthButton {...args} provider="steam" fullWidth />
    </div>
  ),
};
