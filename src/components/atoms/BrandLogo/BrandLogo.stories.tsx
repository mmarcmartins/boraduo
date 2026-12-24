import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { BrandLogo } from "./index";

const meta: Meta<typeof BrandLogo> = {
  title: "Atoms/BrandLogo",
  component: BrandLogo,
  tags: ["autodocs"],
  args: {
    size: "md",
    href: "#home",
  },
  argTypes: {
    size: {
      control: "inline-radio",
      options: ["sm", "md"],
    },
    href: {
      control: "text",
    },
    onNavigateHome: {
      control: false,
    },
  },
};

export default meta;
type Story = StoryObj<typeof BrandLogo>;

export const DefaultLink: Story = {
  args: {
    size: "md",
    href: "#home",
  },
};

export const SmallLink: Story = {
  args: {
    size: "sm",
    href: "#home",
  },
};

export const AsButton: Story = {
  args: {
    size: "md",
    onNavigateHome: fn(),
  },
};

export const SizesAndModes: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-6">
        <BrandLogo size="sm" href="#home" />
        <BrandLogo size="md" href="#home" />
      </div>
      <div className="flex flex-wrap items-center gap-6">
        <BrandLogo size="sm" onNavigateHome={fn()} />
        <BrandLogo size="md" onNavigateHome={fn()} />
      </div>
    </div>
  ),
};
