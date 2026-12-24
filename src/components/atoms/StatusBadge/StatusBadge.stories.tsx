import type { Meta, StoryObj } from "@storybook/react-vite";
import { StatusBadge, type StatusBadgeTone } from "./index";

const ALL_TONES: StatusBadgeTone[] = [
  "beige",
  "pink",
  "blue",
  "lime",
  "gold",
  "neutral",
];

const meta: Meta<typeof StatusBadge> = {
  title: "Atoms/StatusBadge",
  component: StatusBadge,
  tags: ["autodocs"],
  args: {
    children: "Online",
    tone: "beige",
    dot: false,
  },
  argTypes: {
    tone: {
      control: "select",
      options: ALL_TONES,
    },
    dot: {
      control: "boolean",
    },
    children: {
      control: "text",
    },
  },
};

export default meta;
type Story = StoryObj<typeof StatusBadge>;

export const Default: Story = {};

export const WithDot: Story = {
  args: {
    children: "Chamada ativa",
    tone: "lime",
    dot: true,
  },
};

export const AllTones: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        {ALL_TONES.map((tone) => (
          <StatusBadge key={tone} tone={tone}>
            {tone}
          </StatusBadge>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {ALL_TONES.map((tone) => (
          <StatusBadge key={`${tone}-dot`} tone={tone} dot>
            {tone} + dot
          </StatusBadge>
        ))}
      </div>
    </div>
  ),
};
