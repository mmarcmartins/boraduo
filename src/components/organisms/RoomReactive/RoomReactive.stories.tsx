import type { Meta, StoryObj } from "@storybook/react-vite";
import { ToastContainer } from "react-toastify";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { RoomReactive } from "./RoomReactive";

const meta = {
  title: "Organisms/RoomReactive",
  component: RoomReactive,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
  },
  decorators: [
    (Story) => (
      <div className="h-[680px] w-full p-4 bg-bg">
        <Story />
        <ToastContainer />
      </div>
    ),
  ],
} satisfies Meta<typeof RoomReactive>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const cameraButton =
      canvasElement.querySelector<HTMLButtonElement>("button.camera");
    const micButton =
      canvasElement.querySelector<HTMLButtonElement>("button.microphone");

    await expect(cameraButton).not.toBeNull();
    await expect(micButton).not.toBeNull();

    if (!cameraButton || !micButton) {
      return;
    }

    const initialCameraSvg = cameraButton.querySelector("svg")?.innerHTML;
    const initialMicSvg = micButton.querySelector("svg")?.innerHTML;

    await expect(initialCameraSvg).toBeTruthy();
    await expect(initialMicSvg).toBeTruthy();

    await userEvent.click(cameraButton);
    await expect(cameraButton.querySelector("svg")?.innerHTML).not.toBe(
      initialCameraSvg,
    );

    await userEvent.click(cameraButton);
    await expect(cameraButton.querySelector("svg")?.innerHTML).toBe(
      initialCameraSvg,
    );

    await userEvent.click(micButton);
    await expect(micButton.querySelector("svg")?.innerHTML).not.toBe(
      initialMicSvg,
    );

    await userEvent.click(micButton);
    await expect(micButton.querySelector("svg")?.innerHTML).toBe(initialMicSvg);
  },
};

export const CopyLinkToast: Story = {
  play: async ({ canvasElement }) => {
    const body = within(document.body);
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
      const copyButton =
        canvasElement.querySelector<HTMLButtonElement>("button.copy");
      await expect(copyButton).not.toBeNull();

      if (copyButton) {
        await userEvent.click(copyButton);
      }

      await waitFor(async () => {
        await expect(writeTextSpy).toHaveBeenCalledTimes(1);
        await expect(
          body.getByText(
            "Link da sala copiado para a área de transferência!",
          ),
        ).toBeInTheDocument();
      });
    } finally {
      if (ownDescriptor) {
        Object.defineProperty(navigator, "clipboard", ownDescriptor);
      } else {
        delete (navigator as unknown as Record<string, unknown>).clipboard;
      }
    }
  },
};
