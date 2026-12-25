import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import {
  DEFAULT_SUPPORT_EMAIL,
  SuspendedAccountView,
} from "./SuspendedAccountView";

const TEMPORARY_SUSPENSION = {
  kind: "temporary" as const,
  days: 7,
  untilIso: "2026-12-30T15:00:00.000Z",
};

const PERMANENT_SUSPENSION = {
  kind: "permanent" as const,
};

const meta = {
  title: "Organisms/SuspendedAccountView",
  component: SuspendedAccountView,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
  },
  args: {
    suspension: TEMPORARY_SUSPENSION,
    supportEmail: DEFAULT_SUPPORT_EMAIL,
    onCopyEmail: fn(),
    onSignOut: fn(),
  },
  argTypes: {
    supportEmail: { control: "text" },
    initialSigningOut: { control: "boolean" },
    className: { control: "text" },
    onCopyEmail: { action: "onCopyEmail" },
    onSignOut: { action: "onSignOut" },
  },
} satisfies Meta<typeof SuspendedAccountView>;

export default meta;
type Story = StoryObj<typeof meta>;

export const TemporaryDesktop: Story = {
  globals: {
    viewport: { value: "wide", isRotated: false },
    locale: "pt-BR",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Conta suspensa")).toBeVisible();
    await expect(canvas.getByText("Sua conta está suspensa")).toBeVisible();
    await expect(canvas.getByTestId("suspension-deadline")).toHaveTextContent(
      "Prazo: 7 dias • Até 30/12",
    );
    await expect(canvas.getByText(DEFAULT_SUPPORT_EMAIL)).toBeVisible();
  },
};

export const TemporaryMobile: Story = {
  globals: {
    viewport: { value: "mobile", isRotated: false },
    locale: "pt-BR",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const signOutBtn = canvas.getByRole("button", { name: "Sair da conta" });

    await expect(signOutBtn).toBeVisible();
    await expect(
      signOutBtn.getBoundingClientRect().height,
    ).toBeGreaterThanOrEqual(44);
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(
      document.documentElement.clientWidth,
    );
  },
};

export const PermanentPtBR: Story = {
  args: {
    suspension: PERMANENT_SUSPENSION,
  },
  globals: {
    viewport: { value: "wide", isRotated: false },
    locale: "pt-BR",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByTestId("suspension-deadline")).toHaveTextContent(
      "Suspensão permanente",
    );
  },
};

export const PermanentEnglish: Story = {
  args: {
    suspension: PERMANENT_SUSPENSION,
  },
  globals: {
    viewport: { value: "wide", isRotated: false },
    locale: "en",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByText("Account suspended")).toBeVisible();
    await expect(
      await canvas.findByText("Your account is suspended"),
    ).toBeVisible();
    await expect(canvas.getByTestId("suspension-deadline")).toHaveTextContent(
      "Permanent suspension",
    );
    await expect(
      await canvas.findByRole("button", { name: "Sign out" }),
    ).toBeVisible();
  },
};

export const CopySupportEmailFeedback: Story = {
  args: {
    onCopyEmail: fn(),
  },
  globals: {
    viewport: { value: "wide", isRotated: false },
    locale: "pt-BR",
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const copyBtn = canvas.getByRole("button", { name: /Copiar/i });

    await userEvent.click(copyBtn);
    await expect(copyBtn).toHaveTextContent("Copiado!");
    await expect(args.onCopyEmail).toHaveBeenCalledTimes(1);
    await expect(args.onCopyEmail).toHaveBeenCalledWith(DEFAULT_SUPPORT_EMAIL);
  },
};

export const SignOutLoadingLock: Story = {
  args: {
    onSignOut: fn(() => new Promise<void>(() => {})),
  },
  globals: {
    viewport: { value: "wide", isRotated: false },
    locale: "pt-BR",
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const signOutBtn = canvas.getByRole("button", { name: "Sair da conta" });

    await userEvent.click(signOutBtn);
    await expect(signOutBtn).toBeDisabled();
    await expect(signOutBtn).toHaveAttribute("aria-busy", "true");

    await userEvent.click(signOutBtn, { pointerEventsCheck: 0 });
    await expect(args.onSignOut).toHaveBeenCalledTimes(1);
  },
};

export const LiveLanguageToggle: Story = {
  globals: {
    viewport: { value: "wide", isRotated: false },
    locale: "pt-BR",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByText("Sua conta está suspensa")).toBeVisible();
    await expect(canvas.getByTestId("suspension-deadline")).toHaveTextContent(
      "Prazo: 7 dias • Até 30/12",
    );

    await userEvent.click(canvas.getByRole("button", { name: "EN" }));
    await expect(canvas.getByText("Your account is suspended")).toBeVisible();
    await expect(canvas.getByTestId("suspension-deadline")).toHaveTextContent(
      "Duration: 7 days • Until 12/30",
    );
    await expect(
      canvas.getByRole("button", { name: "Sign out" }),
    ).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: "PT-BR" }));
    await expect(canvas.getByText("Sua conta está suspensa")).toBeVisible();
  },
};
