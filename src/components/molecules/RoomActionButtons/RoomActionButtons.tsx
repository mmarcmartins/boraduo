import type { ButtonHTMLAttributes, ReactNode } from "react";
import { HeartIcon, SwapIcon } from "../../atoms/Icons";
import { useI18n } from "../../../i18n";
import { cn } from "../../../utils/cn";

export type MatchButtonState = "disabled" | "default" | "waiting" | "matched";

export interface MatchButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  state: MatchButtonState;
  compact?: boolean;
}

const BASE_ROOM_ACTION_CLASS =
  "inline-flex items-center justify-center gap-3 min-h-[46px] py-2 px-5 rounded-md font-ui text-sm font-semibold leading-[1.2] cursor-pointer transition-[transform,translate,box-shadow,background-color,border-color,color] duration-[140ms] ease-[ease] max-[768px]:min-h-[44px] max-[768px]:py-2 max-[768px]:px-3 max-[768px]:gap-2";

const MATCH_STATE_CLASSES: Record<MatchButtonState, string> = {
  disabled:
    "bg-surface-alt text-muted border border-blob opacity-55 cursor-not-allowed",
  default:
    "bg-pink text-white border border-black shadow-offset-pink-dark hover:enabled:translate-x-[2px] hover:enabled:translate-y-[2px] hover:enabled:shadow-[2px_2px_0_0_var(--color-pink-dark)] active:enabled:translate-x-[4px] active:enabled:translate-y-[4px] active:enabled:shadow-[0_0_0_0_var(--color-pink-dark)]",
  waiting: "bg-bg text-pink border-[1.5px] border-pink cursor-default",
  matched:
    "bg-bg text-pink border-[1.5px] border-pink shadow-offset-pink hover:enabled:translate-x-[2px] hover:enabled:translate-y-[2px] hover:enabled:shadow-[2px_2px_0_0_var(--color-pink)]",
};

export function MatchButton({
  state,
  compact = false,
  className = "",
  onClick,
  ...rest
}: MatchButtonProps) {
  const { t } = useI18n();
  const isDisabled = state === "disabled";

  const labelByState: Record<MatchButtonState, string> = {
    disabled: compact ? t.room.controls.likeShort : t.room.controls.likeDuo,
    default: compact ? t.room.controls.likeShort : t.room.controls.likeDuo,
    waiting: compact
      ? t.room.controls.likedWaitingShort
      : t.room.controls.likedWaiting,
    matched: compact ? t.room.controls.matchedShort : t.room.controls.matched,
  };

  return (
    <button
      type="button"
      className={cn(
        BASE_ROOM_ACTION_CLASS,
        MATCH_STATE_CLASSES[state],
        className,
      )}
      disabled={isDisabled}
      aria-pressed={state === "waiting" || state === "matched"}
      onClick={isDisabled ? undefined : onClick}
      {...rest}
    >
      <span className="inline-flex items-center justify-center shrink-0">
        <HeartIcon size={20} />
      </span>
      <span>{labelByState[state]}</span>
    </button>
  );
}

export type SwapButtonState =
  | { status: "disabled"; remaining: number; max?: number }
  | { status: "default"; remaining: number; max?: number }
  | {
      status: "exhausted";
      remaining: 0;
      max?: number;
      sublabelKind?: "token" | "counter";
    };

export interface SwapDuoButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  state: SwapButtonState;
  compact?: boolean;
}

const SWAP_STATE_CLASSES: Record<SwapButtonState["status"], string> = {
  disabled:
    "bg-surface-alt text-muted border border-blob opacity-55 cursor-not-allowed",
  default:
    "bg-beige text-bg border border-black shadow-offset-pink hover:enabled:bg-beige-light hover:enabled:translate-x-[2px] hover:enabled:translate-y-[2px] hover:enabled:shadow-[2px_2px_0_0_var(--color-pink)] active:enabled:translate-x-[4px] active:enabled:translate-y-[4px] active:enabled:shadow-[0_0_0_0_var(--color-pink)]",
  exhausted: "bg-surface-alt text-muted border border-blob cursor-not-allowed",
};

export function SwapDuoButton({
  state,
  compact = false,
  className = "",
  onClick,
  ...rest
}: SwapDuoButtonProps) {
  const { t } = useI18n();
  const max = state.max ?? 10;
  const isDisabled = state.status !== "default";

  let content: ReactNode;
  if (state.status === "exhausted") {
    const sublabel =
      state.sublabelKind === "token"
        ? t.room.controls.noSwapsToken
        : t.room.controls.noSwapsCounter;
    content = (
      <span className="flex flex-col items-center leading-[1.2] gap-[2px]">
        <span>
          {compact ? t.room.controls.swapShort : t.room.controls.swapDuo}
        </span>
        {!compact && (
          <span className="text-[0.7rem] font-medium text-pink">{sublabel}</span>
        )}
      </span>
    );
  } else if (state.status === "disabled") {
    content = (
      <span>
        {compact
          ? t.room.controls.swapShort
          : `${t.room.controls.swapDisabledPrefix} (${state.remaining}/${max})`}
      </span>
    );
  } else {
    content = (
      <span>
        {compact
          ? t.room.controls.swapShort
          : `${t.room.controls.swapDuo} (${state.remaining}/${max})`}
      </span>
    );
  }

  return (
    <button
      type="button"
      className={cn(
        BASE_ROOM_ACTION_CLASS,
        SWAP_STATE_CLASSES[state.status],
        className,
      )}
      disabled={isDisabled}
      onClick={isDisabled ? undefined : onClick}
      {...rest}
    >
      <span className="inline-flex items-center justify-center shrink-0">
        <SwapIcon size={18} />
      </span>
      {content}
    </button>
  );
}
