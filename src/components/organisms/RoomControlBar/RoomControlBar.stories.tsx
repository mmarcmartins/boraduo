import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import type { MatchButtonState, SwapButtonState } from "../../molecules";
import {
  RoomControlBar,
  type CameraControlState,
  type RoomControlBarProps,
} from "./RoomControlBar";

function InteractiveRoomControlBar(
  props: Partial<RoomControlBarProps> & { initialSwaps?: number },
) {
  const [muted, setMuted] = useState(props.muted ?? false);
  const [devicesOpen, setDevicesOpen] = useState(props.devicesOpen ?? false);
  const [cameraState, setCameraState] = useState<CameraControlState>(
    props.cameraState ?? "off",
  );
  const [matchState, setMatchState] = useState<MatchButtonState>(
    props.matchState ?? "default",
  );
  const [swapsRemaining, setSwapsRemaining] = useState(
    props.initialSwaps ?? 2,
  );

  const swapState: SwapButtonState =
    swapsRemaining > 0
      ? { status: "default", remaining: swapsRemaining, max: 10 }
      : {
          status: "exhausted",
          remaining: 0,
          max: 10,
          sublabelKind: "counter",
        };

  const cycleMatch = () => {
    setMatchState((current) => {
      if (current === "default") return "waiting";
      if (current === "waiting") return "matched";
      return "default";
    });
    props.onMatchClick?.();
  };

  return (
    <RoomControlBar
      muted={muted}
      onToggleMute={() => {
        setMuted((prev) => !prev);
        props.onToggleMute?.();
      }}
      devicesOpen={devicesOpen}
      onToggleDevices={() => {
        setDevicesOpen((prev) => !prev);
        props.onToggleDevices?.();
      }}
      cameraState={cameraState}
      onToggleCamera={() => {
        setCameraState((prev) => (prev === "on" ? "off" : "on"));
        props.onToggleCamera?.();
      }}
      matchState={matchState}
      onMatchClick={cycleMatch}
      swapState={swapState}
      onSwapClick={() => {
        setSwapsRemaining((prev) => Math.max(0, prev - 1));
        props.onSwapClick?.();
      }}
      exitVariant={props.exitVariant ?? "leave"}
      onExitClick={props.onExitClick}
      compactDuoLabels={props.compactDuoLabels}
    />
  );
}

const meta = {
  title: "Organisms/RoomControlBar",
  component: RoomControlBar,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
  },
  decorators: [
    (Story) => (
      <div className="w-full max-w-[1040px] mx-auto">
        <Story />
      </div>
    ),
  ],
  args: {
    muted: false,
    devicesOpen: false,
    cameraState: "off",
    defaultShowCameraTooltip: false,
    matchState: "default",
    swapState: { status: "default", remaining: 8, max: 10 },
    exitVariant: "leave",
    compactDuoLabels: false,
    onToggleMute: fn(),
    onToggleDevices: fn(),
    onToggleCamera: fn(),
    onMatchClick: fn(),
    onSwapClick: fn(),
    onExitClick: fn(),
  },
  argTypes: {
    muted: { control: "boolean" },
    devicesOpen: { control: "boolean" },
    cameraState: {
      control: "inline-radio",
      options: ["off", "on", "minor-disabled"],
    },
    defaultShowCameraTooltip: { control: "boolean" },
    matchState: {
      control: "inline-radio",
      options: ["disabled", "default", "waiting", "matched"],
    },
    swapState: { control: "object" },
    exitVariant: {
      control: "inline-radio",
      options: ["cancel-search", "leave"],
    },
    compactDuoLabels: { control: "boolean" },
    className: { control: "text" },
  },
} satisfies Meta<typeof RoomControlBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const VariantASearching: Story = {
  args: {
    muted: false,
    devicesOpen: false,
    cameraState: "off",
    matchState: "disabled",
    swapState: { status: "disabled", remaining: 10, max: 10 },
    exitVariant: "cancel-search",
  },
};

export const VariantBActiveRoom: Story = {
  args: {
    muted: false,
    devicesOpen: false,
    cameraState: "off",
    matchState: "default",
    swapState: { status: "default", remaining: 8, max: 10 },
    exitVariant: "leave",
  },
};

export const VariantCMutedDevicesCameraMatched: Story = {
  args: {
    muted: true,
    devicesOpen: true,
    cameraState: "on",
    matchState: "matched",
    swapState: { status: "default", remaining: 6, max: 10 },
    exitVariant: "leave",
  },
};

export const VariantDMinorDisabledExhausted: Story = {
  args: {
    muted: false,
    devicesOpen: false,
    cameraState: "minor-disabled",
    defaultShowCameraTooltip: true,
    matchState: "waiting",
    swapState: {
      status: "exhausted",
      remaining: 0,
      max: 10,
      sublabelKind: "counter",
    },
    exitVariant: "leave",
  },
  decorators: [
    (Story) => (
      <div className="pt-20">
        <Story />
      </div>
    ),
  ],
};

export const CompactDuoLabels: Story = {
  args: {
    muted: false,
    devicesOpen: false,
    cameraState: "off",
    matchState: "default",
    swapState: { status: "default", remaining: 7, max: 10 },
    exitVariant: "leave",
    compactDuoLabels: true,
  },
};

export const MobileCompact: Story = {
  args: {
    muted: false,
    devicesOpen: false,
    cameraState: "off",
    matchState: "default",
    swapState: { status: "default", remaining: 7, max: 10 },
    exitVariant: "leave",
    compactDuoLabels: true,
  },
  globals: {
    viewport: { value: "mobile", isRotated: false },
  },
};

export const Interactive: Story = {
  render: (args) => (
    <InteractiveRoomControlBar {...args} initialSwaps={2} />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const muteButton = canvas.getByRole("button", { name: "Mutar" });
    await expect(muteButton).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(muteButton);
    await expect(
      canvas.getByRole("button", { name: "Mutado" }),
    ).toHaveAttribute("aria-pressed", "true");

    const devicesButton = canvas.getByRole("button", { name: "Dispositivos" });
    await expect(devicesButton).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(devicesButton);
    await expect(devicesButton).toHaveAttribute("aria-expanded", "true");

    const cameraButton = canvas.getByRole("button", { name: "Câmera" });
    await expect(cameraButton).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(cameraButton);
    await expect(cameraButton).toHaveAttribute("aria-pressed", "true");

    const matchButton = canvas.getByRole("button", { name: "Curtir duo" });
    await userEvent.click(matchButton);
    await expect(
      canvas.getByRole("button", { name: "Curtiu • Aguardando" }),
    ).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(
      canvas.getByRole("button", { name: "Curtiu • Aguardando" }),
    );
    await expect(
      canvas.getByRole("button", { name: "Deu Match!" }),
    ).toHaveAttribute("aria-pressed", "true");

    const swapButton = canvas.getByRole("button", { name: "Trocar duo (2/10)" });
    await userEvent.click(swapButton);
    await expect(
      canvas.getByRole("button", { name: "Trocar duo (1/10)" }),
    ).toBeEnabled();
    await userEvent.click(
      canvas.getByRole("button", { name: "Trocar duo (1/10)" }),
    );
    await expect(
      canvas.getByRole("button", { name: /Sem trocas \(0\/10\)/i }),
    ).toBeDisabled();
  },
};
