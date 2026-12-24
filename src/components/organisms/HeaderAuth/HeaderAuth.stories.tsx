import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { HeaderAuth } from "./HeaderAuth";

const meta = {
  title: "Organisms/HeaderAuth",
  component: HeaderAuth,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
  },
  args: {
    balance: {
      status: "active",
      tokens: 5,
      savedSeconds: 452,
    },
    user: {
      nickname: "KiraPlays",
      avatarVariant: "default",
    },
    tokensHref: "/tokens",
    buyTokensHref: "/tokens#buy",
    profileHref: "/profile",
    onNavigateHome: fn(),
  },
  argTypes: {
    balance: { control: "object" },
    user: { control: "object" },
    tokensHref: { control: "text" },
    buyTokensHref: { control: "text" },
    profileHref: { control: "text" },
    className: { control: "text" },
    onBuyTokens: { action: "onBuyTokens" },
    onNavigateHome: { action: "onNavigateHome" },
  },
} satisfies Meta<typeof HeaderAuth>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ActiveWithSavedTime: Story = {
  globals: {
    viewport: { value: "desktop", isRotated: false },
  },
};

export const ActiveWithoutSavedTime: Story = {
  args: {
    balance: {
      status: "active",
      tokens: 3,
    },
  },
  globals: {
    viewport: { value: "desktop", isRotated: false },
  },
};

export const ActiveSingularToken: Story = {
  args: {
    balance: {
      status: "active",
      tokens: 1,
      savedSeconds: 90,
    },
    user: {
      nickname: "LunaGG",
      avatarVariant: "initials",
    },
  },
  globals: {
    viewport: { value: "desktop", isRotated: false },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("1 token")).toBeVisible();
    await expect(canvas.getByText("01:30 guardados")).toBeVisible();
  },
};

export const ZeroBalanceLink: Story = {
  args: {
    balance: {
      status: "zero",
    },
    onBuyTokens: undefined,
  },
  globals: {
    viewport: { value: "desktop", isRotated: false },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const buyLink = canvas.getByRole("link", { name: "Comprar tokens" });
    await expect(buyLink).toHaveAttribute("href", "/tokens#buy");
  },
};

export const ZeroBalanceAction: Story = {
  args: {
    balance: {
      status: "zero",
    },
    user: {
      nickname: "RafaelBR",
      avatarVariant: "initials",
    },
    onBuyTokens: fn(),
  },
  globals: {
    viewport: { value: "desktop", isRotated: false },
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const buyButton = canvas.getByRole("button", { name: "Comprar tokens" });
    await userEvent.click(buyButton);
    await expect(args.onBuyTokens).toHaveBeenCalledTimes(1);
  },
};

export const AvatarInitials: Story = {
  args: {
    balance: {
      status: "active",
      tokens: 8,
      savedSeconds: 615,
    },
    user: {
      nickname: "NeonFox",
      avatarVariant: "initials",
    },
  },
  globals: {
    viewport: { value: "desktop", isRotated: false },
  },
};

export const MobileActive: Story = {
  globals: {
    viewport: { value: "mobile", isRotated: false },
  },
};

export const MobileZeroBalance: Story = {
  args: {
    balance: {
      status: "zero",
    },
    user: {
      nickname: "KiraPlays",
      avatarVariant: "initials",
    },
    onBuyTokens: fn(),
  },
  globals: {
    viewport: { value: "mobile", isRotated: false },
  },
};
