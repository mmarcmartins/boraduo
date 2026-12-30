import type { Meta, StoryObj } from "@storybook/react-vite";
import type { AuthUser } from "@/types";
import { BuyTokensView } from "./BuyTokensView";

const SAMPLE_USER: AuthUser = {
  id: "user-buy-01",
  name: "Feaven",
  avatarKey: "initials",
  age: 24,
  tokens: 2,
  savedSeconds: 760,
};

const ZERO_USER: AuthUser = {
  id: "user-buy-02",
  name: "Feaven",
  avatarKey: "initials",
  age: 24,
  tokens: 0,
  savedSeconds: 0,
};

const meta = {
  title: "Organisms/BuyTokensView",
  component: BuyTokensView,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
  },
  args: {
    user: SAMPLE_USER,
    disableOrderPolling: true,
    onCreateCheckout: async (packId) => ({
      orderId: `sb-${packId}`,
      checkoutUrl: `/buy?checkout=return&order_id=sb-${packId}`,
    }),
  },
} satisfies Meta<typeof BuyTokensView>;

export default meta;
type Story = StoryObj<typeof meta>;

export const DesktopDefault: Story = {};

export const DesktopZeroTokens: Story = {
  args: { user: ZERO_USER },
};

export const ModalConfirming: Story = {
  args: {
    user: ZERO_USER,
    initialOrderId: "dev-order-pending",
    initialReturnStatus: "pending",
  },
};

export const ModalConfirmed: Story = {
  args: {
    user: { ...ZERO_USER, tokens: 3 },
    initialOrderId: "dev-order-pack_3",
    initialReturnStatus: "paid",
    initialModalTokensAdded: 3,
  },
};

export const ModalFailed: Story = {
  args: {
    user: ZERO_USER,
    initialOrderId: "dev-order-fail",
    initialReturnStatus: "failed",
  },
};

export const Mobile: Story = {
  globals: {
    viewport: { value: "mobile", isRotated: false },
    locale: "pt-BR",
  },
  args: { user: ZERO_USER },
};

export const English: Story = {
  globals: {
    viewport: { value: "wide", isRotated: false },
    locale: "en",
  },
};
