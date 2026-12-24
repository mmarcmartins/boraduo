import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { OAuthButton } from "./index";

const meta: Meta<typeof OAuthButton> = {
  title: "Atoms/OAuthButton",
  component: OAuthButton,
  tags: ["autodocs"],
  args: {
    provider: "google",
    loading: false,
    disabled: false,
    fullWidth: false,
    onClick: fn(),
  },
  argTypes: {
    provider: {
      control: "inline-radio",
      options: ["google", "discord"],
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

export const Google: Story = {
  args: {
    provider: "google",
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
      <OAuthButton {...args} provider="google" loading />
      <OAuthButton {...args} provider="discord" loading />
    </div>
  ),
};

export const Disabled: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-4">
      <OAuthButton {...args} provider="google" disabled />
      <OAuthButton {...args} provider="discord" disabled />
    </div>
  ),
};

export const FullWidth: Story = {
  render: (args) => (
    <div className="flex max-w-[320px] flex-col gap-3">
      <OAuthButton {...args} provider="google" fullWidth />
      <OAuthButton {...args} provider="discord" fullWidth />
    </div>
  ),
};
