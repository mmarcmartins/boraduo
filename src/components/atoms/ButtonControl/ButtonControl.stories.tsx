import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { IoIosExit } from "react-icons/io";
import { fn } from "storybook/test";
import {
  CameraIcon,
  CameraOffIcon,
  CopyIcon,
  MicrophoneIcon,
  MutedIcon,
} from "../Icons";
import { ButtonControl, type ButtonControlProps } from "./index";

const meta: Meta<typeof ButtonControl> = {
  title: "Atoms/ButtonControl",
  component: ButtonControl,
  tags: ["autodocs"],
  args: {
    disabled: false,
    onClick: fn(),
  },
  argTypes: {
    disabled: {
      control: "boolean",
    },
    children: {
      control: false,
    },
  },
};

export default meta;
type Story = StoryObj<typeof ButtonControl>;

export const CameraStates: Story = {
  render: (args) => (
    <div className="flex items-center gap-4">
      <ButtonControl
        {...args}
        className="camera text-white"
        aria-label="Câmera ligada"
        aria-pressed
      >
        <CameraIcon size={24} />
      </ButtonControl>
      <ButtonControl
        {...args}
        className="camera text-muted"
        aria-label="Câmera desligada"
        aria-pressed={false}
      >
        <CameraOffIcon size={24} />
      </ButtonControl>
    </div>
  ),
};

export const MicrophoneStates: Story = {
  render: (args) => (
    <div className="flex items-center gap-4">
      <ButtonControl
        {...args}
        className="microphone text-white"
        aria-label="Microfone ligado"
        aria-pressed
      >
        <MicrophoneIcon size={24} />
      </ButtonControl>
      <ButtonControl
        {...args}
        className="microphone text-muted"
        aria-label="Microfone mutado"
        aria-pressed={false}
      >
        <MutedIcon size={24} />
      </ButtonControl>
    </div>
  ),
};

export const CopyControl: Story = {
  render: (args) => (
    <ButtonControl
      {...args}
      className="copy text-white"
      aria-label="Copiar link da sala"
    >
      <CopyIcon size={24} />
    </ButtonControl>
  ),
};

export const ExitControl: Story = {
  render: (args) => (
    <ButtonControl
      {...args}
      className="exit border-pink text-pink"
      aria-label="Sair da sala"
    >
      <IoIosExit size={26} aria-hidden="true" />
    </ButtonControl>
  ),
};

function RoomControlStripDemo({ onClick }: { onClick?: ButtonControlProps["onClick"] }) {
  const [cameraOn, setCameraOn] = useState(true);
  const [micOn, setMicOn] = useState(true);
  const [copied, setCopied] = useState(false);

  return (
    <div className="inline-flex items-center gap-4 rounded-lg border border-blob bg-surface p-4">
      <ButtonControl
        className="camera text-white"
        aria-label={cameraOn ? "Desligar câmera" : "Ligar câmera"}
        aria-pressed={cameraOn}
        onClick={(event) => {
          setCameraOn((prev) => !prev);
          onClick?.(event);
        }}
      >
        {cameraOn ? <CameraIcon size={24} /> : <CameraOffIcon size={24} />}
      </ButtonControl>
      <ButtonControl
        className="microphone text-white"
        aria-label={micOn ? "Mutar microfone" : "Desmutar microfone"}
        aria-pressed={micOn}
        onClick={(event) => {
          setMicOn((prev) => !prev);
          onClick?.(event);
        }}
      >
        {micOn ? <MicrophoneIcon size={24} /> : <MutedIcon size={24} />}
      </ButtonControl>
      <ButtonControl
        className={copied ? "copy border-lime text-lime" : "copy text-white"}
        aria-label={copied ? "Link copiado" : "Copiar link da sala"}
        onClick={(event) => {
          setCopied(true);
          onClick?.(event);
        }}
      >
        <CopyIcon size={24} />
      </ButtonControl>
      <ButtonControl
        className="exit border-pink text-pink"
        aria-label="Sair da sala"
        onClick={onClick}
      >
        <IoIosExit size={26} aria-hidden="true" />
      </ButtonControl>
    </div>
  );
}

export const InteractiveRoomStrip: Story = {
  render: (args) => <RoomControlStripDemo onClick={args.onClick} />,
};
