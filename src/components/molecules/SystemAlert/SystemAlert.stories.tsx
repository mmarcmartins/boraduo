import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { SystemAlert, type SystemAlertProps } from "./SystemAlert";

type SystemAlertStoryArgs = {
  type: SystemAlertProps["type"];
  onRetry?: () => void;
  retrying?: boolean;
  signalBars?: 1 | 2 | 3;
  onDismiss?: () => void;
  onReauthenticate?: () => void;
  loading?: boolean;
  className?: string;
};

function renderSystemAlert(args: SystemAlertStoryArgs) {
  switch (args.type) {
    case "reconnecting":
      return (
        <SystemAlert
          type="reconnecting"
          onRetry={args.onRetry}
          retrying={args.retrying}
          className={args.className}
        />
      );
    case "unstable-audio":
      return (
        <SystemAlert
          type="unstable-audio"
          signalBars={args.signalBars}
          className={args.className}
        />
      );
    case "rate-limit":
      return (
        <SystemAlert
          type="rate-limit"
          onDismiss={args.onDismiss}
          className={args.className}
        />
      );
    case "privacy-guarantee":
      return (
        <SystemAlert type="privacy-guarantee" className={args.className} />
      );
    case "action-error":
      return (
        <SystemAlert
          type="action-error"
          onRetry={args.onRetry}
          retrying={args.retrying}
          className={args.className}
        />
      );
    case "session-expired":
      return (
        <SystemAlert
          type="session-expired"
          onReauthenticate={args.onReauthenticate}
          loading={args.loading}
          className={args.className}
        />
      );
  }
}

const meta = {
  title: "Molecules/SystemAlert",
  component: SystemAlert,
  render: renderSystemAlert,
  decorators: [
    (Story) => (
      <div className="max-w-[540px] p-4 bg-bg">
        <Story />
      </div>
    ),
  ],
  argTypes: {
    type: {
      control: "select",
      options: [
        "reconnecting",
        "unstable-audio",
        "rate-limit",
        "privacy-guarantee",
        "action-error",
        "session-expired",
      ],
    },
    signalBars: {
      control: "inline-radio",
      options: [1, 2, 3],
    },
    retrying: { control: "boolean" },
    loading: { control: "boolean" },
  },
} satisfies Meta<SystemAlertStoryArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Reconnecting: Story = {
  args: {
    type: "reconnecting",
    retrying: false,
    onRetry: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    expect(canvas.getByRole("alert")).toBeInTheDocument();

    const button = canvas.getByRole("button");
    expect(button).toBeEnabled();
    await userEvent.click(button);

    expect(args.onRetry).toHaveBeenCalledTimes(1);
  },
};

export const ReconnectingRetrying: Story = {
  args: {
    type: "reconnecting",
    retrying: true,
    onRetry: fn(),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    expect(canvas.getByRole("button")).toBeDisabled();
  },
};

export const UnstableAudio: Story = {
  args: {
    type: "unstable-audio",
    signalBars: 2,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    expect(canvas.getByRole("status")).toBeInTheDocument();
  },
};

export const UnstableAudioSignalLevels: Story = {
  args: {
    type: "unstable-audio",
    signalBars: 1,
  },
  render: () => (
    <div className="flex flex-col gap-4">
      <SystemAlert type="unstable-audio" signalBars={1} />
      <SystemAlert type="unstable-audio" signalBars={2} />
      <SystemAlert type="unstable-audio" signalBars={3} />
    </div>
  ),
};

export const RateLimit: Story = {
  args: {
    type: "rate-limit",
    onDismiss: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    expect(canvas.getByRole("alert")).toBeInTheDocument();

    const button = canvas.getByRole("button");
    await userEvent.click(button);

    expect(args.onDismiss).toHaveBeenCalledTimes(1);
  },
};

export const PrivacyGuarantee: Story = {
  args: {
    type: "privacy-guarantee",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    expect(canvas.getByRole("status")).toBeInTheDocument();
    expect(canvas.queryByRole("button")).not.toBeInTheDocument();
  },
};

export const ActionError: Story = {
  args: {
    type: "action-error",
    retrying: false,
    onRetry: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    expect(canvas.getByRole("alert")).toBeInTheDocument();

    const button = canvas.getByRole("button");
    await userEvent.click(button);

    expect(args.onRetry).toHaveBeenCalledTimes(1);
  },
};

export const ActionErrorRetrying: Story = {
  args: {
    type: "action-error",
    retrying: true,
    onRetry: fn(),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    expect(canvas.getByRole("button")).toBeDisabled();
  },
};

export const SessionExpired: Story = {
  args: {
    type: "session-expired",
    loading: false,
    onReauthenticate: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    expect(canvas.getByRole("alert")).toBeInTheDocument();

    const button = canvas.getByRole("button");
    await userEvent.click(button);

    expect(args.onReauthenticate).toHaveBeenCalledTimes(1);
  },
};

export const SessionExpiredLoading: Story = {
  args: {
    type: "session-expired",
    loading: true,
    onReauthenticate: fn(),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    expect(canvas.getByRole("button")).toBeDisabled();
  },
};

export const AllAlerts: Story = {
  args: {
    type: "privacy-guarantee",
  },
  render: () => (
    <div className="flex flex-col gap-4">
      <SystemAlert type="reconnecting" onRetry={fn()} />
      <SystemAlert type="unstable-audio" signalBars={2} />
      <SystemAlert type="rate-limit" onDismiss={fn()} />
      <SystemAlert type="privacy-guarantee" />
      <SystemAlert type="action-error" onRetry={fn()} />
      <SystemAlert type="session-expired" onReauthenticate={fn()} />
    </div>
  ),
};
