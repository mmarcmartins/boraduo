import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import type { AuthProvider, AuthUser, ProfileUpdatePayload } from "@/types";
import { ProfileView } from "./ProfileView";

const TWO_PROVIDERS_USER: AuthUser = {
  id: "user-01",
  name: "Feaven",
  avatarKey: "initials",
  age: 24,
  tokens: 5,
  savedSeconds: 1800,
  discord: "feaven_gg",
  steam: "feaven_steam",
  linkedAccounts: [
    {
      provider: "google",
      connected: true,
      identifier: "feaven@gmail.com",
      isPrimary: true,
    },
    {
      provider: "discord",
      connected: true,
      identifier: "feaven_gg",
      isPrimary: false,
    },
  ],
  audioPreferences: {
    inputDeviceId: "default",
    outputDeviceId: "default",
  },
};

const SINGLE_PROVIDER_USER: AuthUser = {
  ...TWO_PROVIDERS_USER,
  linkedAccounts: [
    {
      provider: "google",
      connected: true,
      identifier: "feaven@gmail.com",
      isPrimary: true,
    },
    {
      provider: "discord",
      connected: false,
    },
  ],
};

function createMockSaveProfile(baseUser: AuthUser) {
  return fn(async (payload: ProfileUpdatePayload): Promise<AuthUser> => ({
    ...baseUser,
    name: payload.nickname,
    avatarKey: payload.avatarKey,
    age: payload.age,
    discord: payload.discord,
    steam: payload.steam,
    audioPreferences: payload.audioPreferences,
  }));
}

function createMockLinkProvider(baseUser: AuthUser) {
  return fn(async (provider: AuthProvider): Promise<AuthUser> => ({
    ...baseUser,
    linkedAccounts: (baseUser.linkedAccounts ?? []).map((account) =>
      account.provider === provider
        ? {
            ...account,
            connected: true,
            identifier:
              provider === "google" ? "feaven@gmail.com" : "feaven_gg",
          }
        : account,
    ),
  }));
}

function createMockUnlinkProvider(baseUser: AuthUser) {
  return fn(async (provider: AuthProvider): Promise<AuthUser> => ({
    ...baseUser,
    linkedAccounts: (baseUser.linkedAccounts ?? []).map((account) =>
      account.provider === provider
        ? { provider, connected: false }
        : account,
    ),
  }));
}

const meta = {
  title: "Organisms/ProfileView",
  component: ProfileView,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
  },
  args: {
    user: TWO_PROVIDERS_USER,
    onSaveProfile: createMockSaveProfile(TWO_PROVIDERS_USER),
    onLinkProvider: createMockLinkProvider(TWO_PROVIDERS_USER),
    onUnlinkProvider: createMockUnlinkProvider(TWO_PROVIDERS_USER),
    onSignOut: fn(async () => {}),
    onDeleteAccount: fn(async () => {}),
  },
  argTypes: {
    initialSaveError: { control: "boolean" },
    className: { control: "text" },
  },
} satisfies Meta<typeof ProfileView>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Desktop: Story = {
  globals: {
    viewport: { value: "wide", isRotated: false },
    locale: "pt-BR",
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByRole("heading", { name: "Meu perfil" })).toBeVisible();
    const preview = within(canvas.getByTestId("profile-avatar-preview"));
    await expect(preview.getByText("FE")).toBeVisible();

    const defaultAvatarOption = canvas.getByRole("radio", {
      name: /Avatar padrão/i,
    });
    await userEvent.click(defaultAvatarOption);
    await expect(defaultAvatarOption).toHaveAttribute("aria-checked", "true");
    await expect(preview.queryByText("FE")).not.toBeInTheDocument();

    const nicknameInput = canvas.getByLabelText("Apelido");
    await userEvent.clear(nicknameInput);
    await userEvent.type(nicknameInput, "DuoMaster");
    await expect(preview.getByText("DuoMaster")).toBeVisible();

    await userEvent.click(
      canvas.getByRole("button", { name: "Salvar alterações" }),
    );

    await expect(args.onSaveProfile).toHaveBeenCalledTimes(1);
    await expect(args.onSaveProfile).toHaveBeenCalledWith(
      expect.objectContaining({
        avatarKey: "neutral_01",
        nickname: "DuoMaster",
        age: 24,
        discord: "feaven_gg",
        steam: "feaven_steam",
      }),
    );

    await expect(
      canvas.getByRole("link", { name: /Perfil: DuoMaster/i }),
    ).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: "EN" }));
    await expect(
      canvas.getByRole("heading", { name: "My profile" }),
    ).toBeVisible();
    await expect(canvas.getByLabelText("Nickname")).toHaveValue("DuoMaster");

    await userEvent.click(canvas.getByRole("button", { name: "PT-BR" }));
    await expect(
      canvas.getByRole("heading", { name: "Meu perfil" }),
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
    const saveBtn = canvas.getByRole("button", { name: "Salvar alterações" });

    await expect(saveBtn).toBeVisible();
    await expect(
      saveBtn.getBoundingClientRect().height,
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
      await canvas.findByRole("heading", { name: "My profile" }),
    ).toBeVisible();
    await expect(
      canvas.getByRole("heading", { name: "Player details" }),
    ).toBeVisible();
    await expect(
      canvas.getByRole("heading", { name: "Linked accounts" }),
    ).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: "Save changes" }),
    ).toBeVisible();
  },
};

export const SingleProviderLocked: Story = {
  args: {
    user: SINGLE_PROVIDER_USER,
    onSaveProfile: createMockSaveProfile(SINGLE_PROVIDER_USER),
    onLinkProvider: createMockLinkProvider(SINGLE_PROVIDER_USER),
    onUnlinkProvider: createMockUnlinkProvider(SINGLE_PROVIDER_USER),
  },
  globals: {
    viewport: { value: "wide", isRotated: false },
    locale: "pt-BR",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(
      canvas.queryByRole("button", { name: "Desvincular" }),
    ).not.toBeInTheDocument();
    await expect(
      canvas.getByText(
        "Mantenha pelo menos uma conta ativa para fazer login.",
      ),
    ).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: "Conectar" }),
    ).toBeVisible();
  },
};

export const DeleteAccountModal: Story = {
  globals: {
    viewport: { value: "wide", isRotated: false },
    locale: "pt-BR",
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);

    await userEvent.click(
      canvas.getByRole("button", { name: "Excluir conta" }),
    );

    const dialog = await canvas.findByRole("dialog");
    const modal = within(dialog);
    await expect(
      modal.getByRole("heading", { name: "Excluir conta permanentemente" }),
    ).toBeVisible();
    await expect(modal.getByText(/LGPD/i)).toBeVisible();

    await userEvent.click(
      modal.getByRole("button", { name: "Excluir conta" }),
    );
    await expect(args.onDeleteAccount).toHaveBeenCalledTimes(1);
  },
};

export const ServerError: Story = {
  args: {
    onSaveProfile: fn(async (_payload: ProfileUpdatePayload): Promise<AuthUser> => {
      throw new Error("Network error");
    }),
  },
  globals: {
    viewport: { value: "wide", isRotated: false },
    locale: "pt-BR",
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);

    await userEvent.click(
      canvas.getByRole("button", { name: "Salvar alterações" }),
    );

    await expect(await canvas.findByText("Algo deu errado")).toBeVisible();
    await expect(canvas.getByLabelText("Apelido")).toHaveValue("Feaven");
    await expect(canvas.getByLabelText("Idade")).toHaveValue(24);
    await expect(args.onSaveProfile).toHaveBeenCalledTimes(1);
  },
};
