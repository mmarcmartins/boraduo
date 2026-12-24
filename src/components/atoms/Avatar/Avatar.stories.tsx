import type { Meta, StoryObj } from "@storybook/react-vite";
import { Avatar, type AvatarRingTone, type AvatarSize } from "./index";

const SIZES: AvatarSize[] = ["sm", "md", "lg"];
const RING_TONES: AvatarRingTone[] = ["beige", "blue", "lime", "none"];

const meta: Meta<typeof Avatar> = {
  title: "Atoms/Avatar",
  component: Avatar,
  tags: ["autodocs"],
  args: {
    variant: "initials",
    nickname: "Bora Duo",
    size: "md",
    ringTone: "beige",
  },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["initials", "default"],
    },
    size: {
      control: "inline-radio",
      options: SIZES,
    },
    ringTone: {
      control: "select",
      options: RING_TONES,
    },
    label: {
      control: "text",
    },
  },
};

export default meta;
type Story = StoryObj<typeof Avatar>;

export const InitialsTwoWords: Story = {
  args: {
    variant: "initials",
    nickname: "Bora Duo",
    size: "md",
    ringTone: "beige",
  },
};

export const InitialsSingleWord: Story = {
  args: {
    variant: "initials",
    nickname: "Katarina",
    size: "md",
    ringTone: "blue",
  },
};

export const InitialsEmptyFallback: Story = {
  args: {
    variant: "initials",
    nickname: "",
    label: "Avatar padrão Boraduo",
    size: "md",
    ringTone: "lime",
  },
};

export const DefaultSilhouette: Story = {
  args: {
    variant: "default",
    label: "Usuário sem avatar",
    size: "md",
    ringTone: "none",
  },
};

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      {SIZES.map((size) => (
        <Avatar
          key={`initials-${size}`}
          variant="initials"
          nickname="Bora Duo"
          size={size}
          ringTone="beige"
        />
      ))}
      {SIZES.map((size) => (
        <Avatar
          key={`default-${size}`}
          variant="default"
          label={`Avatar ${size}`}
          size={size}
          ringTone="blue"
        />
      ))}
    </div>
  ),
};

export const RingTones: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      {RING_TONES.map((ringTone) => (
        <div key={ringTone} className="flex flex-col items-center gap-2">
          <Avatar
            variant="initials"
            nickname="Duo Player"
            size="lg"
            ringTone={ringTone}
          />
          <span className="font-ui text-xs text-muted">{ringTone}</span>
        </div>
      ))}
    </div>
  ),
};
