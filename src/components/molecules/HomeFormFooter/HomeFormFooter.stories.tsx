import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { HomeFormFooter } from "./HomeFormFooter";

const meta = {
  title: "Molecules/HomeFormFooter",
  component: HomeFormFooter,
  decorators: [
    (Story) => (
      <div className="relative z-0 max-w-[520px] p-4 bg-bg">
        <Story />
      </div>
    ),
  ],
  argTypes: {
    isJoinRoom: { control: "boolean" },
    disabled: { control: "boolean" },
  },
} satisfies Meta<typeof HomeFormFooter>;

export default meta;

type Story = StoryObj<typeof meta>;

export const CreateRoom: Story = {
  args: {
    isJoinRoom: false,
    disabled: false,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    expect(canvas.getByRole("button", { name: "Criar sala" })).toBeEnabled();
    expect(
      canvas.getByRole("button", { name: "Entrar na sala" }),
    ).toBeDisabled();
  },
};

export const JoinRoom: Story = {
  args: {
    isJoinRoom: true,
    disabled: false,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    expect(canvas.getByRole("button", { name: "Criar sala" })).toBeDisabled();
    expect(
      canvas.getByRole("button", { name: "Entrar na sala" }),
    ).toBeEnabled();
  },
};

export const CreateRoomDisabled: Story = {
  args: {
    isJoinRoom: false,
    disabled: true,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    expect(canvas.getByRole("button", { name: "Criar sala" })).toBeDisabled();
    expect(
      canvas.getByRole("button", { name: "Entrar na sala" }),
    ).toBeDisabled();
  },
};

export const JoinRoomDisabled: Story = {
  args: {
    isJoinRoom: true,
    disabled: true,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    expect(canvas.getByRole("button", { name: "Criar sala" })).toBeDisabled();
    expect(
      canvas.getByRole("button", { name: "Entrar na sala" }),
    ).toBeDisabled();
  },
};

export const AllStates: Story = {
  args: {
    isJoinRoom: false,
    disabled: false,
  },
  render: () => (
    <div className="flex flex-col gap-8 font-ui text-xs text-muted">
      <div className="flex flex-col gap-1">
        <span className="font-semibold uppercase tracking-wider">
          Criar sala (ativo)
        </span>
        <HomeFormFooter
          isJoinRoom={false}
          disabled={false}
          className="mt-2"
        />
      </div>
      <div className="flex flex-col gap-1">
        <span className="font-semibold uppercase tracking-wider">
          Entrar na sala (ativo)
        </span>
        <HomeFormFooter isJoinRoom={true} disabled={false} className="mt-2" />
      </div>
      <div className="flex flex-col gap-1">
        <span className="font-semibold uppercase tracking-wider">
          Criar sala (desabilitado)
        </span>
        <HomeFormFooter isJoinRoom={false} disabled={true} className="mt-2" />
      </div>
      <div className="flex flex-col gap-1">
        <span className="font-semibold uppercase tracking-wider">
          Entrar na sala (desabilitado)
        </span>
        <HomeFormFooter isJoinRoom={true} disabled={true} className="mt-2" />
      </div>
    </div>
  ),
};
