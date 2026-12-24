import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { BenefitList } from "./BenefitList";

const meta = {
  title: "Molecules/BenefitList",
  component: BenefitList,
  tags: ["autodocs"],
  args: {
    variant: "responsive",
  },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["responsive", "desktop", "mobile"],
    },
    className: { control: "text" },
  },
} satisfies Meta<typeof BenefitList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Desktop: Story = {
  args: {
    variant: "desktop",
  },
  globals: {
    viewport: { value: "desktop", isRotated: false },
    locale: "pt-BR",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Mesmos jogos")).toBeVisible();
    await expect(canvas.getByText("Troca rápida")).toBeVisible();
    await expect(canvas.getByText("Match na hora")).toBeVisible();
    await expect(
      canvas.getByText("Converse ao vivo só com quem joga o que você curte."),
    ).toBeVisible();
  },
};

export const Mobile: Story = {
  args: {
    variant: "mobile",
  },
  globals: {
    viewport: { value: "mobile", isRotated: false },
    locale: "pt-BR",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Mesmos jogos")).toBeVisible();
    await expect(canvas.getByText("Troca rápida")).toBeVisible();
    await expect(canvas.getByText("Match na hora")).toBeVisible();
  },
};

export const EnglishLocale: Story = {
  args: {
    variant: "desktop",
  },
  globals: {
    viewport: { value: "desktop", isRotated: false },
    locale: "en",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByText("Same games")).toBeVisible();
    await expect(await canvas.findByText("Quick swap")).toBeVisible();
    await expect(await canvas.findByText("Instant match")).toBeVisible();
  },
};
