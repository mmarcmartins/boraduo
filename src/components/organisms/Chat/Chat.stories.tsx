import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Chat } from "./Chat";

const meta = {
  title: "Organisms/Chat",
  component: Chat,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
  },
  decorators: [
    (Story) => (
      <div className="w-[350px] max-w-full h-[540px] bg-surface-alt border border-beige rounded-md overflow-hidden grid">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Chat>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const MessageInputInteraction: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByPlaceholderText("Digite uma mensagem");
    const submitButton = canvas.getByRole("button");

    await expect(submitButton).toBeVisible();
    await userEvent.type(input, "Bora fechar um duo no Valorant?");
    await expect(input).toHaveValue("Bora fechar um duo no Valorant?");

    await userEvent.clear(input);
    await expect(input).toHaveValue("");

    await userEvent.type(input, "Partiu!");
    await expect(input).toHaveValue("Partiu!");
  },
};
