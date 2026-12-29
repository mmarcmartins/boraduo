import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import type { AvatarKey } from "@/types";
import { AvatarSelector } from "./AvatarSelector";

const meta = {
  title: "Molecules/AvatarSelector",
  component: AvatarSelector,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
  },
  decorators: [
    (Story) => (
      <div className="w-[340px] tablet:w-[440px]">
        <Story />
      </div>
    ),
  ],
  args: {
    value: "initials",
    nickname: "Feaven",
    onChange: fn(),
  },
  argTypes: {
    value: {
      control: "inline-radio",
      options: ["initials", "neutral_01"],
    },
    nickname: { control: "text" },
    disabled: { control: "boolean" },
    error: { control: "text" },
    onChange: { action: "onChange" },
  },
} satisfies Meta<typeof AvatarSelector>;

export default meta;
type Story = StoryObj<typeof meta>;

export const InitialsSelected: Story = {
  args: {
    value: "initials",
    nickname: "Feaven",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const radios = canvas.getAllByRole("radio");
    await expect(radios).toHaveLength(2);
    await expect(radios[0]).toHaveAttribute("aria-checked", "true");
    await expect(radios[1]).toHaveAttribute("aria-checked", "false");
    await expect(canvas.getByText("FE")).toBeVisible();
  },
};

export const NeutralSelected: Story = {
  args: {
    value: "neutral_01",
    nickname: "Feaven",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const radios = canvas.getAllByRole("radio");
    await expect(radios[0]).toHaveAttribute("aria-checked", "false");
    await expect(radios[1]).toHaveAttribute("aria-checked", "true");
  },
};

export const InteractiveToggle: Story = {
  render: (args) => {
    const [selected, setSelected] = useState<AvatarKey>(args.value);
    return (
      <AvatarSelector
        {...args}
        value={selected}
        onChange={(next) => {
          setSelected(next);
          args.onChange(next);
        }}
      />
    );
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const [initialsCard, defaultCard] = canvas.getAllByRole("radio");

    await expect(initialsCard).toHaveAttribute("aria-checked", "true");
    await userEvent.click(defaultCard);
    await expect(defaultCard).toHaveAttribute("aria-checked", "true");
    await expect(initialsCard).toHaveAttribute("aria-checked", "false");
    await expect(args.onChange).toHaveBeenCalledWith("neutral_01");
  },
};

export const WithError: Story = {
  args: {
    value: "initials",
    nickname: "",
    error: "Escolha um avatar para continuar.",
  },
};
