import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { AuthErrorView, resolveAuthErrorRetryHref } from "./AuthErrorView";

const meta = {
  title: "Organisms/AuthErrorView",
  component: AuthErrorView,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
  },
  args: {
    provider: "discord",
    reason: "cancelled",
    onRetry: fn(),
    onBackHome: fn(),
  },
  argTypes: {
    provider: {
      control: "inline-radio",
      options: [null, "google", "discord"],
    },
    reason: {
      control: "select",
      options: ["cancelled", "expired", "provider_error", "server_error"],
    },
    className: { control: "text" },
    onRetry: { action: "onRetry" },
    onBackHome: { action: "onBackHome" },
  },
} satisfies Meta<typeof AuthErrorView>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Desktop: Story = {
  globals: {
    viewport: { value: "wide", isRotated: false },
    locale: "pt-BR",
  },
};

export const Mobile: Story = {
  args: {
    provider: "google",
    reason: "provider_error",
  },
  globals: {
    viewport: { value: "mobile", isRotated: false },
    locale: "pt-BR",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const retryBtn = canvas.getByRole("button", { name: "Tentar novamente" });
    const homeBtn = canvas.getByRole("button", { name: "Voltar ao início" });

    await expect(retryBtn).toBeVisible();
    await expect(homeBtn).toBeVisible();
    await expect(retryBtn.getBoundingClientRect().height).toBeGreaterThanOrEqual(
      44,
    );
    await expect(homeBtn.getBoundingClientRect().height).toBeGreaterThanOrEqual(
      44,
    );
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(
      document.documentElement.clientWidth,
    );
  },
};

export const KnownProviderRetry: Story = {
  args: {
    provider: "discord",
    reason: "cancelled",
    onRetry: fn(),
  },
  globals: {
    viewport: { value: "wide", isRotated: false },
    locale: "pt-BR",
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const retryBtn = canvas.getByRole("button", { name: "Tentar novamente" });

    await expect(resolveAuthErrorRetryHref("discord")).toBe(
      "/api/auth/start?provider=discord",
    );

    await userEvent.click(retryBtn);
    await expect(retryBtn).toBeDisabled();
    await expect(retryBtn).toHaveAttribute("aria-busy", "true");

    await userEvent.click(retryBtn, { pointerEventsCheck: 0 });
    await expect(args.onRetry).toHaveBeenCalledTimes(1);
    await expect(args.onRetry).toHaveBeenCalledWith("discord");
  },
};

export const UnknownProviderFallback: Story = {
  args: {
    provider: null,
    reason: "server_error",
    onRetry: fn(),
  },
  globals: {
    viewport: { value: "wide", isRotated: false },
    locale: "pt-BR",
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const retryBtn = canvas.getByRole("button", { name: "Tentar novamente" });

    await expect(resolveAuthErrorRetryHref(null)).toBe("/");

    await userEvent.click(retryBtn);
    await expect(retryBtn).toBeDisabled();
    await expect(args.onRetry).toHaveBeenCalledTimes(1);
    await expect(args.onRetry).toHaveBeenCalledWith(null);
  },
};

export const BackHomeAction: Story = {
  args: {
    provider: "discord",
    onBackHome: fn(),
  },
  globals: {
    viewport: { value: "wide", isRotated: false },
    locale: "pt-BR",
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const homeBtn = canvas.getByRole("button", { name: "Voltar ao início" });

    await userEvent.click(homeBtn);
    await expect(args.onBackHome).toHaveBeenCalledTimes(1);
  },
};

export const EnglishLocale: Story = {
  globals: {
    viewport: { value: "wide", isRotated: false },
    locale: "en",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByText("Access error")).toBeVisible();
    await expect(
      await canvas.findByText("We couldn't sign you in"),
    ).toBeVisible();
    await expect(
      await canvas.findByText(
        "Make sure the sign-in window wasn't closed before finishing.",
      ),
    ).toBeVisible();
    await expect(
      await canvas.findByRole("button", { name: "Try again" }),
    ).toBeVisible();
    await expect(
      await canvas.findByRole("button", { name: "Back to home" }),
    ).toBeVisible();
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
      canvas.getByText("Não conseguimos entrar na sua conta"),
    ).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: "EN" }));
    await expect(canvas.getByText("We couldn't sign you in")).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: "Try again" }),
    ).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: "Back to home" }),
    ).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: "PT-BR" }));
    await expect(
      canvas.getByText("Não conseguimos entrar na sua conta"),
    ).toBeVisible();
  },
};
