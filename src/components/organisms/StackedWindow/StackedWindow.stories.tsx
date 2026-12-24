import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button, GameChip } from "../../atoms";
import { StackedWindow } from "./StackedWindow";

function SampleWindowContent() {
  return (
    <div className="min-h-[480px] flex flex-col justify-between gap-6">
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-2 flex-wrap">
          <GameChip label="Valorant" variant="beige" size="sm" />
          <GameChip label="League of Legends" variant="beige" size="sm" />
        </div>
        <h2 className="font-display text-lg text-white leading-[1.6]">
          StackedWindow Reutilizável
        </h2>
        <p className="font-sans text-sm text-muted-light leading-[1.6] max-w-[52ch]">
          Estrutura em camadas (#393A3E, #EDCFAA, #23262D) preservando a
          identidade visual do Boraduo com contraste consistente e suporte
          opcional ao plano de fundo animado MetaBalls.
        </p>
      </div>
      <div className="flex items-center gap-3 flex-wrap">
        <Button variant="solid-pink">Entrar na fila</Button>
        <Button variant="secondary">Escolher jogos</Button>
      </div>
    </div>
  );
}

const meta = {
  title: "Organisms/StackedWindow",
  component: StackedWindow,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
  },
  decorators: [
    (Story) => (
      <div className="w-[640px] max-w-full p-4">
        <Story />
      </div>
    ),
  ],
  args: {
    showMetaBalls: false,
    children: <SampleWindowContent />,
  },
  argTypes: {
    showMetaBalls: { control: "boolean" },
    className: { control: "text" },
    children: { control: false },
  },
} satisfies Meta<typeof StackedWindow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    showMetaBalls: false,
  },
};

export const WithMetaBalls: Story = {
  args: {
    showMetaBalls: true,
  },
};

export const Mobile: Story = {
  args: {
    showMetaBalls: false,
  },
  globals: {
    viewport: { value: "mobile", isRotated: false },
  },
  decorators: [
    (Story) => (
      <div className="w-full max-w-[358px] p-2">
        <Story />
      </div>
    ),
  ],
};
