import type { Meta, StoryObj } from "@storybook/react-vite";
import { ClickSpark } from "./index";

const meta: Meta<typeof ClickSpark> = {
  title: "Atoms/ClickSpark",
  component: ClickSpark,
  tags: ["autodocs"],
  args: {
    sparkColor: "#FFFFFF",
    sparkSize: 10,
    sparkRadius: 15,
    sparkCount: 8,
    duration: 400,
    easing: "ease-out",
    extraScale: 1,
  },
  argTypes: {
    sparkColor: {
      control: "color",
    },
    sparkSize: {
      control: { type: "range", min: 4, max: 32, step: 1 },
    },
    sparkRadius: {
      control: { type: "range", min: 8, max: 64, step: 2 },
    },
    sparkCount: {
      control: { type: "range", min: 4, max: 20, step: 1 },
    },
    duration: {
      control: { type: "range", min: 150, max: 1200, step: 50 },
    },
    easing: {
      control: "select",
      options: ["linear", "ease-in", "ease-out", "ease-in-out"],
    },
    extraScale: {
      control: { type: "range", min: 0.5, max: 2.5, step: 0.1 },
    },
    children: {
      control: false,
    },
  },
  render: (args) => (
    <div className="h-[180px] w-[360px] overflow-hidden rounded-lg border border-blob bg-surface">
      <ClickSpark {...args}>
        <button
          type="button"
          className="flex h-full w-full cursor-pointer items-center justify-center bg-transparent font-ui text-sm font-semibold text-beige"
        >
          Clique aqui para ver as faíscas
        </button>
      </ClickSpark>
    </div>
  ),
};

export default meta;
type Story = StoryObj<typeof ClickSpark>;

export const Default: Story = {};

export const PinkBurst: Story = {
  args: {
    sparkColor: "#FF2261",
    sparkSize: 16,
    sparkRadius: 32,
    sparkCount: 12,
    duration: 500,
    easing: "ease-out",
  },
};

export const BlueLinear: Story = {
  args: {
    sparkColor: "#4CA9FF",
    sparkSize: 12,
    sparkRadius: 28,
    sparkCount: 10,
    duration: 600,
    easing: "linear",
  },
};

export const LimeEaseInOut: Story = {
  args: {
    sparkColor: "#D0F119",
    sparkSize: 14,
    sparkRadius: 36,
    sparkCount: 14,
    duration: 550,
    easing: "ease-in-out",
    extraScale: 1.2,
  },
};
