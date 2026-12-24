import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { RoomHUD } from "./RoomHUD";

const meta = {
  title: "Organisms/RoomHUD",
  component: RoomHUD,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
  },
  args: {
    mode: "active",
    games: ["Valorant"],
    roomCode: "BD-7K9P",
    elapsedLabel: "04:12",
    swapsRemaining: 8,
    swapsMax: 10,
    onCopyCode: fn(),
    onNavigateHome: fn(),
  },
  argTypes: {
    mode: {
      control: "inline-radio",
      options: ["searching", "active"],
    },
    elapsedLabel: { control: "text" },
    swapsRemaining: { control: { type: "number", min: 0, max: 10 } },
    swapsMax: { control: { type: "number", min: 1, max: 20 } },
    className: { control: "text" },
    onNavigateHome: { action: "onNavigateHome" },
  },
} satisfies Meta<typeof RoomHUD>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Searching: Story = {
  args: {
    mode: "searching",
    elapsedLabel: "00:00",
    swapsRemaining: 10,
    swapsMax: 10,
  },
  globals: {
    viewport: { value: "desktop", isRotated: false },
  },
};

export const ActiveSingleGame: Story = {
  args: {
    mode: "active",
    games: ["Valorant"],
    roomCode: "BD-7K9P",
    elapsedLabel: "04:12",
    swapsRemaining: 8,
    swapsMax: 10,
    onCopyCode: fn(),
  },
  globals: {
    viewport: { value: "desktop", isRotated: false },
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const ownDescriptor = Object.getOwnPropertyDescriptor(
      navigator,
      "clipboard",
    );
    const writeTextSpy = fn(async (_value: string) => undefined);

    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: writeTextSpy },
    });

    try {
      const copyButton = canvas.getByRole("button", {
        name: "Copiar código da sala BD-7K9P",
      });
      await expect(copyButton).toHaveTextContent("Copiar");

      await userEvent.click(copyButton);

      await waitFor(async () => {
        await expect(copyButton).toHaveTextContent("Copiado!");
      });
      await expect(writeTextSpy).toHaveBeenCalledWith("BD-7K9P");
      if (args.mode === "active") {
        await expect(args.onCopyCode).toHaveBeenCalledWith("BD-7K9P");
      }
    } finally {
      if (ownDescriptor) {
        Object.defineProperty(navigator, "clipboard", ownDescriptor);
      } else {
        delete (navigator as unknown as Record<string, unknown>).clipboard;
      }
    }
  },
};

export const ActiveMultipleGames: Story = {
  args: {
    mode: "active",
    games: ["Valorant", "League of Legends", "Counter-Strike 2"],
    roomCode: "DUO-42X",
    elapsedLabel: "09:45",
    swapsRemaining: 2,
    swapsMax: 10,
    onCopyCode: fn(),
  },
  globals: {
    viewport: { value: "desktop", isRotated: false },
  },
};

export const MobileActive: Story = {
  args: {
    mode: "active",
    games: ["Valorant"],
    roomCode: "BD-7K9P",
    elapsedLabel: "04:12",
    swapsRemaining: 8,
    swapsMax: 10,
    onCopyCode: fn(),
  },
  globals: {
    viewport: { value: "mobile", isRotated: false },
  },
};
