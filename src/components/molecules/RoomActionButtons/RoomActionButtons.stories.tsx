import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import {
  MatchButton,
  SwapDuoButton,
  type SwapButtonState,
} from "./RoomActionButtons";

const meta = {
  title: "Molecules/RoomActionButtons",
  component: MatchButton,
  argTypes: {
    state: {
      control: "select",
      options: ["disabled", "default", "waiting", "matched"],
    },
    compact: { control: "boolean" },
  },
} satisfies Meta<typeof MatchButton>;

export default meta;

type Story = StoryObj<typeof meta>;

export const MatchDefault: Story = {
  args: {
    state: "default",
    compact: false,
    onClick: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button");

    expect(button).toBeEnabled();
    expect(button).toHaveAttribute("aria-pressed", "false");

    await userEvent.click(button);
    expect(args.onClick).toHaveBeenCalledTimes(1);
  },
};

export const MatchDisabled: Story = {
  args: {
    state: "disabled",
    compact: false,
    onClick: fn(),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button");

    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-pressed", "false");
  },
};

export const MatchWaiting: Story = {
  args: {
    state: "waiting",
    compact: false,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button");

    expect(button).toHaveAttribute("aria-pressed", "true");
  },
};

export const MatchMatched: Story = {
  args: {
    state: "matched",
    compact: false,
    onClick: fn(),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button");

    expect(button).toBeEnabled();
    expect(button).toHaveAttribute("aria-pressed", "true");
  },
};

export const MatchCompact: Story = {
  args: {
    state: "default",
    compact: true,
    onClick: fn(),
  },
};

const swapClickSpy = fn();

function SwapStoryWrapper({
  state,
  compact = false,
  onClick,
}: {
  state: SwapButtonState;
  compact?: boolean;
  onClick?: () => void;
}) {
  return <SwapDuoButton state={state} compact={compact} onClick={onClick} />;
}

export const SwapDefault: Story = {
  args: {
    state: "default",
  },
  render: () => (
    <SwapStoryWrapper
      state={{ status: "default", remaining: 7, max: 10 }}
      onClick={swapClickSpy}
    />
  ),
  play: async ({ canvasElement }) => {
    swapClickSpy.mockClear();
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button");

    expect(button).toBeEnabled();
    await userEvent.click(button);
    expect(swapClickSpy).toHaveBeenCalledTimes(1);
  },
};

export const SwapDisabled: Story = {
  args: {
    state: "disabled",
  },
  render: () => (
    <SwapStoryWrapper state={{ status: "disabled", remaining: 10, max: 10 }} />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    expect(canvas.getByRole("button")).toBeDisabled();
  },
};

export const SwapExhaustedCounter: Story = {
  args: {
    state: "disabled",
  },
  render: () => (
    <SwapStoryWrapper
      state={{
        status: "exhausted",
        remaining: 0,
        max: 10,
        sublabelKind: "counter",
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    expect(canvas.getByRole("button")).toBeDisabled();
  },
};

export const SwapExhaustedToken: Story = {
  args: {
    state: "disabled",
  },
  render: () => (
    <SwapStoryWrapper
      state={{
        status: "exhausted",
        remaining: 0,
        max: 10,
        sublabelKind: "token",
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    expect(canvas.getByRole("button")).toBeDisabled();
  },
};

export const SwapCompact: Story = {
  args: {
    state: "default",
    compact: true,
  },
  render: () => (
    <SwapStoryWrapper
      state={{ status: "default", remaining: 5, max: 10 }}
      compact
    />
  ),
};

export const Gallery: Story = {
  args: {
    state: "default",
  },
  render: () => (
    <div className="flex flex-col gap-6 p-4 bg-bg text-white font-ui">
      <div className="flex flex-col gap-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted">
          MatchButton (full)
        </span>
        <div className="flex flex-wrap items-center gap-4">
          <MatchButton state="disabled" />
          <MatchButton state="default" />
          <MatchButton state="waiting" />
          <MatchButton state="matched" />
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted">
          MatchButton (compact)
        </span>
        <div className="flex flex-wrap items-center gap-4">
          <MatchButton state="disabled" compact />
          <MatchButton state="default" compact />
          <MatchButton state="waiting" compact />
          <MatchButton state="matched" compact />
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted">
          SwapDuoButton (full)
        </span>
        <div className="flex flex-wrap items-center gap-4">
          <SwapDuoButton
            state={{ status: "disabled", remaining: 10, max: 10 }}
          />
          <SwapDuoButton state={{ status: "default", remaining: 7, max: 10 }} />
          <SwapDuoButton
            state={{
              status: "exhausted",
              remaining: 0,
              max: 10,
              sublabelKind: "counter",
            }}
          />
          <SwapDuoButton
            state={{
              status: "exhausted",
              remaining: 0,
              max: 10,
              sublabelKind: "token",
            }}
          />
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted">
          SwapDuoButton (compact)
        </span>
        <div className="flex flex-wrap items-center gap-4">
          <SwapDuoButton
            state={{ status: "disabled", remaining: 10, max: 10 }}
            compact
          />
          <SwapDuoButton
            state={{ status: "default", remaining: 7, max: 10 }}
            compact
          />
          <SwapDuoButton
            state={{
              status: "exhausted",
              remaining: 0,
              max: 10,
              sublabelKind: "counter",
            }}
            compact
          />
        </div>
      </div>
    </div>
  ),
};
