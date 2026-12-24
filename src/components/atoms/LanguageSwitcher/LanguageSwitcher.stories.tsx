import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { LanguageSwitcher } from "./index";

const meta: Meta<typeof LanguageSwitcher> = {
  title: "Atoms/LanguageSwitcher",
  component: LanguageSwitcher,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof LanguageSwitcher>;

export const PortugueseBR: Story = {
  globals: {
    locale: "pt-BR",
  },
};

export const English: Story = {
  globals: {
    locale: "en",
  },
};

export const InteractiveToggle: Story = {
  globals: {
    locale: "pt-BR",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const ptButton = canvas.getByRole("button", { name: /^PT/i });
    const enButton = canvas.getByRole("button", { name: /^EN/i });

    await waitFor(() => {
      expect(ptButton).toHaveAttribute("aria-pressed", "true");
      expect(enButton).toHaveAttribute("aria-pressed", "false");
      expect(document.documentElement.lang).toBe("pt-BR");
    });

    await userEvent.click(enButton);
    await waitFor(() => {
      expect(enButton).toHaveAttribute("aria-pressed", "true");
      expect(ptButton).toHaveAttribute("aria-pressed", "false");
      expect(document.documentElement.lang).toBe("en");
    });

    await userEvent.click(ptButton);
    await waitFor(() => {
      expect(ptButton).toHaveAttribute("aria-pressed", "true");
      expect(enButton).toHaveAttribute("aria-pressed", "false");
      expect(document.documentElement.lang).toBe("pt-BR");
    });
  },
};
