import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { GameChip, type GameChipVariant } from "./index";

const VARIANTS: GameChipVariant[] = ["dark", "pink-outline", "beige"];

const meta: Meta<typeof GameChip> = {
  title: "Atoms/GameChip",
  component: GameChip,
  tags: ["autodocs"],
  args: {
    label: "Valorant",
    variant: "pink-outline",
    size: "md",
    removable: false,
    onRemove: fn(),
  },
  argTypes: {
    label: {
      control: "text",
    },
    variant: {
      control: "select",
      options: VARIANTS,
    },
    size: {
      control: "inline-radio",
      options: ["sm", "md"],
    },
    removable: {
      control: "boolean",
    },
  },
};

export default meta;
type Story = StoryObj<typeof GameChip>;

export const Default: Story = {};

export const Variants: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      {VARIANTS.map((variant) => (
        <GameChip key={variant} label={variant} variant={variant} />
      ))}
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <GameChip label="CS2 (sm)" size="sm" variant="pink-outline" />
      <GameChip label="League of Legends (md)" size="md" variant="beige" />
    </div>
  ),
};

export const Removable: Story = {
  args: {
    label: "Valorant",
    variant: "pink-outline",
    size: "md",
    removable: true,
    onRemove: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const removeButton = canvas.getByRole("button", { name: /Valorant/i });

    await userEvent.click(removeButton);
    await expect(args.onRemove).toHaveBeenCalledTimes(1);
  },
};
