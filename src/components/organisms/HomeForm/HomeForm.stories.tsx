import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { HomeForm } from "./HomeForm";

const meta = {
  title: "Organisms/HomeForm",
  component: HomeForm,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
  },
  decorators: [
    (Story) => (
      <div className="p-6 max-w-full">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof HomeForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const CreateRoomMode: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const gameInput =
      canvasElement.querySelector<HTMLInputElement>('input[name="game"]');
    const roomCodeInput = canvasElement.querySelector<HTMLInputElement>(
      'input[name="roomCode"]',
    );

    await expect(gameInput).not.toBeNull();
    await expect(roomCodeInput).not.toBeNull();
    await expect(gameInput).toBeEnabled();
    await expect(roomCodeInput).toBeDisabled();
    await expect(
      canvas.getByRole("button", { name: "Criar sala" }),
    ).toBeEnabled();
    await expect(
      canvas.getByRole("button", { name: "Entrar na sala" }),
    ).toBeDisabled();
  },
};

export const JoinRoomMode: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const switchInput = canvas.getByRole("checkbox");
    const switchLabel = switchInput.parentElement ?? switchInput;

    await userEvent.click(switchLabel);

    const gameInput =
      canvasElement.querySelector<HTMLInputElement>('input[name="game"]');
    const roomCodeInput = canvasElement.querySelector<HTMLInputElement>(
      'input[name="roomCode"]',
    );

    await waitFor(async () => {
      await expect(roomCodeInput).toBeEnabled();
      await expect(gameInput).toBeDisabled();
      await expect(
        canvas.getByRole("button", { name: "Entrar na sala" }),
      ).toBeEnabled();
      await expect(
        canvas.getByRole("button", { name: "Criar sala" }),
      ).toBeDisabled();
    });
  },
};

export const ValidationErrors: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const nameInput =
      canvasElement.querySelector<HTMLInputElement>('input[name="name"]');
    const createButton = canvas.getByRole("button", { name: "Criar sala" });

    await expect(nameInput).not.toBeNull();

    await userEvent.click(createButton);

    await waitFor(async () => {
      await expect(
        canvas.getByText("Minimo de 5 caracteres"),
      ).toBeInTheDocument();
      await expect(canvas.getByText("Selecione um jogo")).toBeInTheDocument();
    });

    if (nameInput) {
      await userEvent.type(nameInput, "JogadorValido");
    }

    const switchInput = canvas.getByRole("checkbox");
    const switchLabel = switchInput.parentElement ?? switchInput;
    await userEvent.click(switchLabel);

    const joinButton = canvas.getByRole("button", { name: "Entrar na sala" });
    await waitFor(async () => {
      await expect(
        canvas.queryByText("Selecione um jogo"),
      ).not.toBeInTheDocument();
      await expect(joinButton).toBeEnabled();
    });

    await userEvent.click(joinButton);

    await waitFor(async () => {
      await expect(
        canvas.getByText("Código da sala é obrigatório"),
      ).toBeInTheDocument();
    });
  },
};
