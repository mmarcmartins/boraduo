import type { Meta, StoryObj } from "@storybook/react-vite";
import type { AuthUser } from "@/types";
import { FinishedView } from "./FinishedView";

const AVAILABLE_USER: AuthUser = {
  id: "user-fin-01",
  name: "Feaven",
  avatarKey: "initials",
  age: 24,
  tokens: 2,
  savedSeconds: 760,
  discord: "@feaven_gg",
};

const ZERO_TOKENS_USER: AuthUser = {
  id: "user-fin-02",
  name: "Feaven",
  avatarKey: "initials",
  age: 24,
  tokens: 0,
  savedSeconds: 0,
  discord: "@feaven_gg",
};

const meta = {
  title: "Organisms/FinishedView",
  component: FinishedView,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
  },
  args: {
    user: AVAILABLE_USER,
  },
} satisfies Meta<typeof FinishedView>;

export default meta;
type Story = StoryObj<typeof meta>;

export const DesktopAvailable: Story = {};

export const DesktopZeroTokens: Story = {
  args: {
    user: ZERO_TOKENS_USER,
  },
};

export const MobileAvailable: Story = {
  globals: {
    viewport: { value: "mobile", isRotated: false },
    locale: "pt-BR",
  },
};

export const MobileZeroTokens: Story = {
  globals: {
    viewport: { value: "mobile", isRotated: false },
    locale: "pt-BR",
  },
  args: {
    user: ZERO_TOKENS_USER,
  },
};

export const English: Story = {
  globals: {
    viewport: { value: "wide", isRotated: false },
    locale: "en",
  },
  args: {
    user: ZERO_TOKENS_USER,
  },
};
