import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { LoggedOutHome } from "./LoggedOutHome";

const meta = {
  title: "Organisms/LoggedOutHome",
  component: LoggedOutHome,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
  },
  args: {
    onOAuthStart: fn(),
    initialPendingProvider: null,
    termsHref: "/terms",
  },
  argTypes: {
    initialPendingProvider: {
      control: "inline-radio",
      options: [null, "google", "discord"],
    },
    termsHref: { control: "text" },
    className: { control: "text" },
    onOAuthStart: { action: "onOAuthStart" },
  },
} satisfies Meta<typeof LoggedOutHome>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Desktop: Story = {
  globals: {
    viewport: { value: "wide", isRotated: false },
    locale: "pt-BR",
  },
};

export const Mobile: Story = {
  globals: {
    viewport: { value: "mobile", isRotated: false },
    locale: "pt-BR",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const googleBtn = canvas.getByRole("button", { name: "Entrar com Google" });
    const discordBtn = canvas.getByRole("button", {
      name: "Entrar com Discord",
    });

    await expect(googleBtn).toBeVisible();
    await expect(discordBtn).toBeVisible();
    await expect(googleBtn.getBoundingClientRect().height).toBeGreaterThanOrEqual(
      44,
    );
    await expect(
      discordBtn.getBoundingClientRect().height,
    ).toBeGreaterThanOrEqual(44);
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(
      document.documentElement.clientWidth,
    );
  },
};

export const EnglishLocale: Story = {
  globals: {
    viewport: { value: "wide", isRotated: false },
    locale: "en",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      await canvas.findByText("Find your duo the simple way!"),
    ).toBeVisible();
    await expect(
      await canvas.findByRole("button", { name: "Sign in with Google" }),
    ).toBeVisible();
    await expect(
      await canvas.findByRole("button", { name: "Sign in with Discord" }),
    ).toBeVisible();
  },
};

export const LoadingGoogle: Story = {
  args: {
    initialPendingProvider: "google",
  },
  globals: {
    viewport: { value: "wide", isRotated: false },
    locale: "pt-BR",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const googleBtn = canvas.getByRole("button", { name: "Entrar com Google" });
    const discordBtn = canvas.getByRole("button", {
      name: "Entrar com Discord",
    });

    await expect(googleBtn).toBeDisabled();
    await expect(googleBtn).toHaveAttribute("aria-busy", "true");
    await expect(discordBtn).toBeDisabled();
    await expect(discordBtn).not.toHaveAttribute("aria-busy");
  },
};

export const LoadingDiscord: Story = {
  args: {
    initialPendingProvider: "discord",
  },
  globals: {
    viewport: { value: "wide", isRotated: false },
    locale: "pt-BR",
  },
};

export const DoubleClickAndSimultaneousGuard: Story = {
  args: {
    onOAuthStart: fn(),
  },
  globals: {
    viewport: { value: "wide", isRotated: false },
    locale: "pt-BR",
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const googleBtn = canvas.getByRole("button", { name: "Entrar com Google" });
    const discordBtn = canvas.getByRole("button", {
      name: "Entrar com Discord",
    });

    await userEvent.click(googleBtn);
    await expect(googleBtn).toBeDisabled();
    await expect(googleBtn).toHaveAttribute("aria-busy", "true");
    await expect(discordBtn).toBeDisabled();

    await userEvent.click(googleBtn, { pointerEventsCheck: 0 });
    await userEvent.click(discordBtn, { pointerEventsCheck: 0 });

    await expect(args.onOAuthStart).toHaveBeenCalledTimes(1);
    await expect(args.onOAuthStart).toHaveBeenCalledWith("google");
  },
};

export const LiveLanguageToggle: Story = {
  globals: {
    viewport: { value: "wide", isRotated: false },
    locale: "pt-BR",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(
      canvas.getByText("Encontre seu duo de maneira mais simples !"),
    ).toBeVisible();

    const enButton = canvas.getByRole("button", { name: "EN" });
    await userEvent.click(enButton);

    await expect(
      canvas.getByText("Find your duo the simple way!"),
    ).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: "Sign in with Google" }),
    ).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Terms of use" })).toHaveAttribute(
      "href",
      "/terms",
    );

    const ptButton = canvas.getByRole("button", { name: "PT-BR" });
    await userEvent.click(ptButton);

    await expect(
      canvas.getByText("Encontre seu duo de maneira mais simples !"),
    ).toBeVisible();
  },
};
