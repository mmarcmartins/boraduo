import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { LoginTipBox } from "./LoginTipBox";

const meta = {
  title: "Molecules/LoginTipBox",
  component: LoginTipBox,
  tags: ["autodocs"],
  argTypes: {
    tip: { control: "text" },
    className: { control: "text" },
  },
} satisfies Meta<typeof LoginTipBox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Desktop: Story = {
  globals: {
    viewport: { value: "desktop", isRotated: false },
    locale: "pt-BR",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByText(
        "Confira se a janela de login não foi fechada antes de concluir.",
      ),
    ).toBeVisible();
  },
};

export const Mobile: Story = {
  globals: {
    viewport: { value: "mobile", isRotated: false },
    locale: "pt-BR",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByText(
        "Confira se a janela de login não foi fechada antes de concluir.",
      ),
    ).toBeVisible();
  },
};

export const EnglishLocale: Story = {
  globals: {
    viewport: { value: "desktop", isRotated: false },
    locale: "en",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      await canvas.findByText(
        "Make sure the sign-in window wasn't closed before finishing.",
      ),
    ).toBeVisible();
  },
};

export const CustomTip: Story = {
  args: {
    tip: "Verifique se bloqueadores de pop-up não impediram o login.",
  },
  globals: {
    viewport: { value: "desktop", isRotated: false },
    locale: "pt-BR",
  },
};
