import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import type {
  AuthUser,
  MicrophoneCheckStatus,
  QueueJoinResult,
  RoomReconnectResult,
} from "@/types";
import { InvalidRoomCodeError } from "@utils/auth";
import { LoggedInHome } from "./LoggedInHome";

const SAVED_TIME_USER: AuthUser = {
  id: "user-saved-01",
  name: "Feaven",
  avatarKey: "initials",
  age: 24,
  tokens: 2,
  savedSeconds: 760,
  discord: "feaven_gg",
};

const ZERO_TOKENS_USER: AuthUser = {
  id: "user-zero-01",
  name: "Feaven",
  avatarKey: "initials",
  age: 24,
  tokens: 0,
  savedSeconds: 0,
  discord: "feaven_gg",
};

const VALORANT_ID = "71d52c86-56ab-4fb2-b034-b21ee225e7f7";
const LOL_ID = "726421e6-b7d8-43a3-8708-59c8f6ff78cc";

const meta = {
  title: "Organisms/LoggedInHome",
  component: LoggedInHome,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
  },
  args: {
    user: SAVED_TIME_USER,
    onCheckMic: fn(async (): Promise<MicrophoneCheckStatus> => "ready"),
    onRequestMic: fn(async (): Promise<MicrophoneCheckStatus> => "ready"),
    onJoinQueue: fn(
      async (gameIds: string[]): Promise<QueueJoinResult> => ({
        roomUrl: `/room/queue?games=${gameIds.join(",")}`,
      }),
    ),
    onReconnectRoom: fn(
      async (roomCode: string): Promise<RoomReconnectResult> => ({
        roomCode,
        roomUrl: `/room/${roomCode}`,
      }),
    ),
  },
  argTypes: {
    initialRoomCodeError: { control: "boolean" },
    initialRateLimited: { control: "boolean" },
    initialMicModal: {
      control: "select",
      options: [null, "prompt", "blocked", "no_device"],
    },
    buyTokensHref: { control: "text" },
    termsHref: { control: "text" },
    className: { control: "text" },
  },
} satisfies Meta<typeof LoggedInHome>;

export default meta;
type Story = StoryObj<typeof meta>;

export const DesktopSavedTime: Story = {
  globals: {
    viewport: { value: "wide", isRotated: false },
    locale: "pt-BR",
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);

    await expect(
      canvas.getByRole("heading", { name: "Bora achar seu duo, Feaven?" }),
    ).toBeVisible();
    await expect(canvas.getByText(/12:40 guardados/i)).toBeVisible();

    await userEvent.click(
      canvas.getByRole("button", { name: "Encontrar duo" }),
    );
    await expect(
      canvas.getByText("Escolha pelo menos 1 jogo para começar a busca."),
    ).toBeVisible();
    await expect(args.onJoinQueue).not.toHaveBeenCalled();

    const searchInput = canvas.getByRole("combobox");
    await userEvent.click(searchInput);
    await userEvent.type(searchInput, "Valorant");
    await userEvent.click(canvas.getByRole("button", { name: "Valorant" }));

    await expect(canvas.getByText("Selecionados (1)")).toBeVisible();
    await expect(
      canvas.queryByText("Escolha pelo menos 1 jogo para começar a busca."),
    ).not.toBeInTheDocument();

    await userEvent.click(searchInput);
    await userEvent.type(searchInput, "League of Legends");
    await userEvent.click(
      canvas.getByRole("button", { name: "League of Legends" }),
    );
    await expect(canvas.getByText("Selecionados (2)")).toBeVisible();

    await userEvent.click(
      canvas.getByRole("button", { name: /Remover League of Legends/i }),
    );
    await expect(canvas.getByText("Selecionados (1)")).toBeVisible();

    await userEvent.click(
      canvas.getByRole("button", { name: "Encontrar duo" }),
    );
    await expect(args.onCheckMic).toHaveBeenCalledTimes(1);
    await expect(args.onJoinQueue).toHaveBeenCalledWith([VALORANT_ID]);
  },
};

export const DesktopZeroTokens: Story = {
  args: {
    user: ZERO_TOKENS_USER,
    initialSelectedGameIds: [VALORANT_ID],
  },
  globals: {
    viewport: { value: "wide", isRotated: false },
    locale: "pt-BR",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(
      canvas.getByText(
        "Seus tokens acabaram — compre tokens para liberar novas buscas.",
      ),
    ).toBeVisible();

    const buyCta = canvas.getByRole("link", { name: "Comprar tokens" });
    await expect(buyCta).toBeVisible();
    await expect(buyCta).toHaveAttribute("href", "/buy");
    await expect(
      canvas.queryByRole("button", { name: "Encontrar duo" }),
    ).not.toBeInTheDocument();
  },
};

export const RoomCodeError: Story = {
  args: {
    user: SAVED_TIME_USER,
    initialSelectedGameIds: [VALORANT_ID],
    initialRoomCode: "BD-CLOSED",
    initialRoomCodeError: true,
    onReconnectRoom: fn(
      async (_roomCode: string): Promise<RoomReconnectResult> => {
        throw new InvalidRoomCodeError();
      },
    ),
  },
  globals: {
    viewport: { value: "wide", isRotated: false },
    locale: "pt-BR",
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);

    await expect(
      canvas.getByText(
        "Código inválido ou sala já encerrada. Confira e tente de novo.",
      ),
    ).toBeVisible();

    const input = canvas.getByLabelText("Código da sala");
    await userEvent.clear(input);
    await userEvent.type(input, "bd-invalid");
    await userEvent.click(canvas.getByRole("button", { name: "Entrar" }));

    await expect(args.onReconnectRoom).toHaveBeenCalledWith("BD-INVALID");
    await expect(
      await canvas.findByText(
        "Código inválido ou sala já encerrada. Confira e tente de novo.",
      ),
    ).toBeVisible();
  },
};

export const Mobile: Story = {
  args: {
    user: SAVED_TIME_USER,
    initialSelectedGameIds: [VALORANT_ID, LOL_ID],
  },
  globals: {
    viewport: { value: "mobile", isRotated: false },
    locale: "pt-BR",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const findDuoBtn = canvas.getByRole("button", { name: "Encontrar duo" });
    await expect(findDuoBtn).toBeVisible();
    await expect(
      findDuoBtn.getBoundingClientRect().height,
    ).toBeGreaterThanOrEqual(48);
    await expect(
      canvas.getByRole("link", { name: "Termos de uso" }),
    ).toBeVisible();
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(
      document.documentElement.clientWidth,
    );
  },
};

export const English: Story = {
  args: {
    user: SAVED_TIME_USER,
    initialSelectedGameIds: [VALORANT_ID],
  },
  globals: {
    viewport: { value: "wide", isRotated: false },
    locale: "en",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(
      await canvas.findByRole("heading", {
        name: "Ready to find your duo, Feaven?",
      }),
    ).toBeVisible();
    await expect(canvas.getByText("Selected (1)")).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: "Find duo" }),
    ).toBeVisible();
    await expect(canvas.getByLabelText("Room code")).toBeVisible();
  },
};

export const MicPromptModal: Story = {
  args: {
    user: SAVED_TIME_USER,
    initialSelectedGameIds: [VALORANT_ID],
    onCheckMic: fn(async (): Promise<MicrophoneCheckStatus> => "prompt"),
    onRequestMic: fn()
      .mockResolvedValueOnce("blocked")
      .mockResolvedValueOnce("ready"),
  },
  globals: {
    viewport: { value: "wide", isRotated: false },
    locale: "pt-BR",
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);

    await userEvent.click(
      canvas.getByRole("button", { name: "Encontrar duo" }),
    );

    const dialog = await canvas.findByRole("dialog");
    await expect(
      within(dialog).getByRole("heading", { name: "Ative seu microfone" }),
    ).toBeVisible();

    await userEvent.click(
      within(dialog).getByRole("button", { name: "Permitir microfone" }),
    );

    await expect(
      await within(canvas.getByRole("dialog")).findByRole("heading", {
        name: "Microfone bloqueado",
      }),
    ).toBeVisible();

    await userEvent.click(
      within(canvas.getByRole("dialog")).getByRole("button", {
        name: /Tentar de novo/i,
      }),
    );

    await expect(args.onJoinQueue).toHaveBeenCalledWith([VALORANT_ID]);
  },
};

export const MicBlockedModal: Story = {
  args: {
    user: SAVED_TIME_USER,
    initialSelectedGameIds: [VALORANT_ID],
    initialMicModal: "blocked",
    onRequestMic: fn(async (): Promise<MicrophoneCheckStatus> => "ready"),
  },
  globals: {
    viewport: { value: "wide", isRotated: false },
    locale: "pt-BR",
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);

    const dialog = await canvas.findByRole("dialog");
    const modal = within(dialog);
    await expect(
      modal.getByRole("heading", { name: "Microfone bloqueado" }),
    ).toBeVisible();
    await expect(modal.getByText("1")).toBeVisible();
    await expect(modal.getByText("2")).toBeVisible();
    await expect(modal.getByText("3")).toBeVisible();

    await userEvent.click(
      modal.getByRole("button", { name: /Tentar de novo/i }),
    );
    await expect(args.onRequestMic).toHaveBeenCalledTimes(1);
    await expect(args.onJoinQueue).toHaveBeenCalledWith([VALORANT_ID]);
  },
};

export const NoMicrophoneModal: Story = {
  args: {
    user: SAVED_TIME_USER,
    initialSelectedGameIds: [VALORANT_ID],
    initialMicModal: "no_device",
    onRequestMic: fn(async (): Promise<MicrophoneCheckStatus> => "no_device"),
  },
  globals: {
    viewport: { value: "wide", isRotated: false },
    locale: "pt-BR",
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);

    const dialog = await canvas.findByRole("dialog");
    const modal = within(dialog);
    await expect(
      modal.getByRole("heading", { name: "Nenhum microfone encontrado" }),
    ).toBeVisible();
    await expect(
      modal.getByText(/verifique se o cabo USB ou P2/i),
    ).toBeVisible();

    await userEvent.click(
      modal.getByRole("button", { name: "Testar de novo" }),
    );
    await expect(args.onRequestMic).toHaveBeenCalledTimes(1);
  },
};

export const RateLimitAlert: Story = {
  args: {
    user: SAVED_TIME_USER,
    initialSelectedGameIds: [VALORANT_ID],
    initialRateLimited: true,
  },
  globals: {
    viewport: { value: "wide", isRotated: false },
    locale: "pt-BR",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByText("Calma aí!")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Entendi" }));
    await expect(canvas.queryByText("Calma aí!")).not.toBeInTheDocument();
  },
};
