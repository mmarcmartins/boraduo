import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { RedirectCountdown } from "./index";

const safeRedirect = fn();

const meta: Meta<typeof RedirectCountdown> = {
  title: "Atoms/RedirectCountdown",
  component: RedirectCountdown,
  tags: ["autodocs"],
  args: {
    from: 5,
    to: 0,
    duration: 5,
    redirectTo: "/sala/demo",
    separator: "",
    className: "font-display text-2xl text-beige",
    onRedirect: safeRedirect,
  },
  argTypes: {
    from: {
      control: { type: "number" },
    },
    to: {
      control: { type: "number" },
    },
    duration: {
      control: { type: "range", min: 1, max: 15, step: 1 },
    },
    redirectTo: {
      control: "text",
    },
    separator: {
      control: "text",
    },
    onRedirect: {
      control: false,
    },
  },
  render: (args) => (
    <div className="inline-flex items-center gap-3 rounded-lg border border-blob bg-surface px-5 py-3">
      <span className="font-ui text-sm text-muted">Redirecionando em</span>
      <RedirectCountdown
        key={`${args.from}-${args.to}-${args.duration}-${args.separator}`}
        {...args}
        onRedirect={args.onRedirect ?? safeRedirect}
      />
    </div>
  ),
};

export default meta;
type Story = StoryObj<typeof RedirectCountdown>;

export const Countdown: Story = {
  args: {
    from: 5,
    to: 0,
    duration: 5,
    separator: "",
    onRedirect: fn(),
  },
};

export const CountUp: Story = {
  args: {
    from: 1,
    to: 5,
    duration: 4,
    separator: "",
    onRedirect: fn(),
  },
};

export const CountdownWithSeparator: Story = {
  args: {
    from: 1005,
    to: 1000,
    duration: 5,
    separator: ".",
    onRedirect: fn(),
  },
};

export const CountUpWithSeparator: Story = {
  args: {
    from: 1000,
    to: 1005,
    duration: 5,
    separator: ",",
    onRedirect: fn(),
  },
};
