import type { Meta, StoryObj } from "@storybook/react-vite";
import type { AuthUser, WalletPageResponse } from "@/types";
import { TokensWalletView } from "./TokensWalletView";

const SAMPLE_USER: AuthUser = {
  id: "user-wallet-01",
  name: "Feaven",
  avatarKey: "initials",
  age: 24,
  tokens: 2,
  savedSeconds: 760,
};

const NOW = Date.now();
const DAY = 24 * 60 * 60 * 1000;

const WALLET_WITH_HISTORY: WalletPageResponse = {
  tokenBalance: 2,
  savedSeconds: 760,
  nextCursor: "page2",
  entries: [
    {
      id: "led-1",
      type: "purchase",
      delta: 3,
      paymentMethod: "Stripe • Cartão",
      createdAtIso: new Date(NOW - 2 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: "led-2",
      type: "session_consume",
      delta: -1,
      gameName: "Valorant",
      createdAtIso: new Date(NOW - DAY).toISOString(),
    },
    {
      id: "led-3",
      type: "refund",
      delta: 1,
      createdAtIso: new Date(NOW - 2 * DAY).toISOString(),
    },
    {
      id: "led-4",
      type: "signup_bonus",
      delta: 1,
      createdAtIso: new Date(NOW - 5 * DAY).toISOString(),
    },
  ],
};

const WALLET_ZERO_TOKENS: WalletPageResponse = {
  tokenBalance: 0,
  savedSeconds: 0,
  nextCursor: null,
  entries: [
    {
      id: "led-z1",
      type: "session_consume",
      delta: -1,
      gameName: "Valorant",
      createdAtIso: new Date(NOW - 3 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: "led-z2",
      type: "signup_bonus",
      delta: 1,
      createdAtIso: new Date(NOW - 4 * DAY).toISOString(),
    },
  ],
};

const meta = {
  title: "Organisms/TokensWalletView",
  component: TokensWalletView,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
  },
  args: {
    user: SAMPLE_USER,
    initialWallet: WALLET_WITH_HISTORY,
    fetchWalletPage: async () => ({
      tokenBalance: 2,
      savedSeconds: 760,
      nextCursor: null,
      entries: [
        {
          id: "led-5",
          type: "admin_adjustment",
          delta: 1,
          subtitle: "Ajuste de suporte",
          createdAtIso: new Date(NOW - 10 * DAY).toISOString(),
        },
      ],
    }),
  },
} satisfies Meta<typeof TokensWalletView>;

export default meta;
type Story = StoryObj<typeof meta>;

export const DesktopWithHistory: Story = {};

export const DesktopZeroTokens: Story = {
  args: {
    user: { ...SAMPLE_USER, tokens: 0, savedSeconds: 0 },
    initialWallet: WALLET_ZERO_TOKENS,
  },
};

export const LoadingSkeleton: Story = {
  args: {
    initialWallet: undefined,
    forceLoading: true,
  },
};

export const ErrorState: Story = {
  args: {
    initialWallet: undefined,
    forceError: true,
  },
};

export const Mobile: Story = {
  globals: {
    viewport: { value: "mobile", isRotated: false },
    locale: "pt-BR",
  },
};

export const English: Story = {
  globals: {
    viewport: { value: "wide", isRotated: false },
    locale: "en",
  },
};
