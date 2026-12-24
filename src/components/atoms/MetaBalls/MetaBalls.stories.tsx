import type { Meta, StoryObj } from "@storybook/react-vite";
import { MetaBalls } from "./index";

const meta: Meta<typeof MetaBalls> = {
  title: "Atoms/MetaBalls",
  component: MetaBalls,
  tags: ["autodocs"],
  args: {
    color: "#393A3E",
    cursorBallColor: "#FF2261",
    speed: 0.3,
    enableMouseInteraction: true,
    hoverSmoothness: 0.05,
    animationSize: 30,
    ballCount: 15,
    clumpFactor: 1,
    cursorBallSize: 3,
    enableTransparency: true,
  },
  argTypes: {
    color: {
      control: "color",
    },
    cursorBallColor: {
      control: "color",
    },
    speed: {
      control: { type: "range", min: 0.1, max: 1.5, step: 0.1 },
    },
    enableMouseInteraction: {
      control: "boolean",
    },
    hoverSmoothness: {
      control: { type: "range", min: 0.01, max: 0.3, step: 0.01 },
    },
    animationSize: {
      control: { type: "range", min: 15, max: 50, step: 1 },
    },
    ballCount: {
      control: { type: "range", min: 5, max: 30, step: 1 },
    },
    clumpFactor: {
      control: { type: "range", min: 0.5, max: 2, step: 0.1 },
    },
    cursorBallSize: {
      control: { type: "range", min: 1, max: 6, step: 0.5 },
    },
    enableTransparency: {
      control: "boolean",
    },
  },
  render: (args) => (
    <div className="h-[280px] w-[420px] overflow-hidden rounded-lg border border-blob bg-bg">
      <MetaBalls {...args} />
    </div>
  ),
};

export default meta;
type Story = StoryObj<typeof MetaBalls>;

export const OfficialBlobInteractive: Story = {
  args: {
    color: "#393A3E",
    cursorBallColor: "#FF2261",
    enableMouseInteraction: true,
  },
};

export const OfficialPinkInteractive: Story = {
  args: {
    color: "#FF2261",
    cursorBallColor: "#393A3E",
    enableMouseInteraction: true,
  },
};

export const WithoutMouseInteraction: Story = {
  args: {
    color: "#393A3E",
    cursorBallColor: "#FF2261",
    enableMouseInteraction: false,
  },
};
