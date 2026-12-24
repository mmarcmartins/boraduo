import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { ActionButton } from "./index";

const meta: Meta<typeof ActionButton> = {
  title: "Atoms/ActionButton",
  component: ActionButton,
  tags: ["autodocs"],
  args: {
    children: "Entrar na sala",
    disabled: false,
    onClick: fn(),
  },
  argTypes: {
    disabled: {
      control: "boolean",
    },
    children: {
      control: "text",
    },
  },
};

export default meta;
type Story = StoryObj<typeof ActionButton>;

export const Default: Story = {
  decorators: [
    (Story) => (
      <div className="relative z-0 max-w-[360px] pb-3 pr-3">
        <Story />
      </div>
    ),
  ],
};

export const Disabled: Story = {
  args: {
    children: "Aguardando sala",
    disabled: true,
  },
  decorators: [
    (Story) => (
      <div className="relative z-0 max-w-[360px] pb-3 pr-3">
        <Story />
      </div>
    ),
  ],
};

export const FullWidth: Story = {
  args: {
    children: "Criar nova sala agora",
  },
  decorators: [
    (Story) => (
      <div className="relative z-0 w-full pb-3 pr-3">
        <Story />
      </div>
    ),
  ],
};

export const ClickWithSpark: Story = {
  args: {
    children: "Clique para disparar ClickSpark",
    onClick: fn(),
  },
  decorators: [
    (Story) => (
      <div className="relative z-0 max-w-[360px] pb-3 pr-3">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", {
      name: "Clique para disparar ClickSpark",
    });

    await userEvent.click(button);
    await expect(args.onClick).toHaveBeenCalledTimes(1);
    await expect(canvasElement.querySelector("canvas")).toBeInTheDocument();
  },
};
