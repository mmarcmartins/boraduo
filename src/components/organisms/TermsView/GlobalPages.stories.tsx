import type { Meta, StoryObj } from "@storybook/react-vite";
import type { AuthUser } from "@/types";
import { NotFoundView } from "@organisms/NotFoundView";
import { ServerErrorView } from "@organisms/ServerErrorView";
import { TermsView } from "./TermsView";

const LOGGED_IN_USER: AuthUser = {
  id: "user-global-01",
  name: "Feaven",
  avatarKey: "initials",
  age: 24,
  tokens: 2,
  savedSeconds: 760,
};

const meta = {
  title: "Organisms/GlobalPages",
  component: TermsView,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
  },
} satisfies Meta<typeof TermsView>;

export default meta;
type Story = StoryObj<typeof meta>;

export const NotFound404Desktop: Story = {
  render: () => <NotFoundView user={LOGGED_IN_USER} />,
};

export const NotFound404Mobile: Story = {
  globals: { viewport: { value: "mobile", isRotated: false } },
  render: () => <NotFoundView user={null} />,
};

export const ServerError500Desktop: Story = {
  render: () => <ServerErrorView user={LOGGED_IN_USER} />,
};

export const ServerError500Mobile: Story = {
  globals: { viewport: { value: "mobile", isRotated: false } },
  render: () => <ServerErrorView user={null} />,
};

export const TermsDesktop: Story = {
  render: () => <TermsView user={LOGGED_IN_USER} />,
};

export const TermsEnglish: Story = {
  globals: { locale: "en" },
  render: () => <TermsView user={null} />,
};
