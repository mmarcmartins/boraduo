import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { OnboardingCard } from "./OnboardingCard";

const meta = {
  title: "Organisms/OnboardingCard",
  component: OnboardingCard,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
  },
  args: {
    onSubmit: fn(),
    onSignOut: fn(),
  },
  argTypes: {
    initialSubmitting: { control: "boolean" },
    initialServerError: { control: "boolean" },
    className: { control: "text" },
    onSubmit: { action: "onSubmit" },
    onSignOut: { action: "onSignOut" },
  },
} satisfies Meta<typeof OnboardingCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Desktop: Story = {
  globals: {
    viewport: { value: "wide", isRotated: false },
    locale: "pt-BR",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(
      canvas.getByText("Presente de boas-vindas • +1 token grátis"),
    ).toBeVisible();
    await expect(
      canvas.getByText("Complete seu perfil para começar"),
    ).toBeVisible();

    const nicknameInput = canvas.getByLabelText("Apelido");
    await userEvent.type(nicknameInput, "Feaven");
    await expect(canvas.getByText("FE")).toBeVisible();

    const ageInput = canvas.getByLabelText("Idade");
    await userEvent.type(ageInput, "22");

    await userEvent.click(canvas.getByRole("button", { name: "EN" }));
    await expect(
      canvas.getByText("Complete your profile to get started"),
    ).toBeVisible();
    await expect(canvas.getByLabelText("Nickname")).toHaveValue("Feaven");
    await expect(canvas.getByLabelText("Age")).toHaveValue(22);

    await userEvent.click(canvas.getByRole("button", { name: "PT-BR" }));
    await expect(
      canvas.getByText("Complete seu perfil para começar"),
    ).toBeVisible();
    await expect(canvas.getByLabelText("Apelido")).toHaveValue("Feaven");
  },
};

export const Mobile: Story = {
  globals: {
    viewport: { value: "mobile", isRotated: false },
    locale: "pt-BR",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const submitBtn = canvas.getByRole("button", {
      name: "Começar com 1 token grátis",
    });

    await expect(submitBtn).toBeVisible();
    await expect(
      submitBtn.getBoundingClientRect().height,
    ).toBeGreaterThanOrEqual(48);
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(
      document.documentElement.clientWidth,
    );
  },
};

export const English: Story = {
  globals: {
    viewport: { value: "wide", isRotated: false },
    locale: "en",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      await canvas.findByText("Welcome gift • +1 free token"),
    ).toBeVisible();
    await expect(
      await canvas.findByText("Complete your profile to get started"),
    ).toBeVisible();
    await expect(
      await canvas.findByRole("button", { name: "Start with 1 free token" }),
    ).toBeVisible();
  },
};

export const PrefilledDiscord: Story = {
  args: {
    prefill: {
      nickname: "Feaven",
      discord: "feaven_gg",
      provider: "discord",
    },
  },
  globals: {
    viewport: { value: "wide", isRotated: false },
    locale: "pt-BR",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByLabelText("Apelido")).toHaveValue("Feaven");
    await expect(canvas.getByLabelText("Discord")).toHaveValue("feaven_gg");
    await expect(canvas.getByText("FE")).toBeVisible();
  },
};

export const ValidationErrors: Story = {
  globals: {
    viewport: { value: "wide", isRotated: false },
    locale: "pt-BR",
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);

    await userEvent.type(canvas.getByLabelText("Apelido"), "Feaven");
    await userEvent.type(canvas.getByLabelText("Idade"), "22");

    await userEvent.click(
      canvas.getByRole("button", { name: "Começar com 1 token grátis" }),
    );

    await expect(
      await canvas.findByText(
        "Informe pelo menos um contato: Discord ou Steam.",
      ),
    ).toBeVisible();
    await expect(args.onSubmit).not.toHaveBeenCalled();

    await userEvent.click(canvas.getByRole("button", { name: "EN" }));
    await expect(
      await canvas.findByText(
        "Provide at least one contact: Discord or Steam.",
      ),
    ).toBeVisible();
    await expect(canvas.getByLabelText("Nickname")).toHaveValue("Feaven");
  },
};

export const Submitting: Story = {
  args: {
    prefill: {
      nickname: "Feaven",
      discord: "feaven_gg",
      provider: "discord",
    },
    onSubmit: fn(() => new Promise<void>(() => {})),
  },
  globals: {
    viewport: { value: "wide", isRotated: false },
    locale: "pt-BR",
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByLabelText("Idade"), "22");

    const submitBtn = canvas.getByRole("button", {
      name: "Começar com 1 token grátis",
    });
    await userEvent.click(submitBtn);

    await expect(submitBtn).toBeDisabled();
    await expect(submitBtn).toHaveAttribute("aria-busy", "true");
    await expect(submitBtn).toHaveTextContent("Salvando perfil...");

    await userEvent.click(submitBtn, { pointerEventsCheck: 0 });
    await expect(args.onSubmit).toHaveBeenCalledTimes(1);
    await expect(args.onSubmit).toHaveBeenCalledWith({
      avatarKey: "initials",
      nickname: "Feaven",
      age: 22,
      discord: "feaven_gg",
    });
  },
};

export const ServerError: Story = {
  args: {
    prefill: {
      nickname: "Feaven",
      discord: "feaven_gg",
      provider: "discord",
    },
    onSubmit: fn(async () => {
      throw new Error("Network error");
    }),
  },
  globals: {
    viewport: { value: "wide", isRotated: false },
    locale: "pt-BR",
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByLabelText("Idade"), "22");

    await userEvent.click(
      canvas.getByRole("button", { name: "Começar com 1 token grátis" }),
    );

    await expect(await canvas.findByText("Algo deu errado")).toBeVisible();
    await expect(canvas.getByLabelText("Apelido")).toHaveValue("Feaven");
    await expect(canvas.getByLabelText("Idade")).toHaveValue(22);
    await expect(canvas.getByLabelText("Discord")).toHaveValue("feaven_gg");
    await expect(args.onSubmit).toHaveBeenCalledTimes(1);
  },
};
