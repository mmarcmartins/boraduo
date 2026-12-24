import type { ButtonHTMLAttributes } from "react";
import { HeartIcon, SwapIcon } from "./Icons";
import { useI18n } from "../../i18n";
import "./RoomActionButtons.scss";

export type MatchButtonState = "disabled" | "default" | "waiting" | "matched";

export interface MatchButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  state: MatchButtonState;
  compact?: boolean;
}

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
      className={[
        "bd-room-action",
        `bd-room-action--match-${state}`,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      disabled={isDisabled}
      aria-pressed={state === "waiting" || state === "matched"}
      onClick={isDisabled ? undefined : onClick}
      {...rest}
    >
      <span className="bd-room-action__icon">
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

  let content: JSX.Element;
  if (state.status === "exhausted") {
    const sublabel =
      state.sublabelKind === "token"
        ? t.room.controls.noSwapsToken
        : t.room.controls.noSwapsCounter;
    content = (
      <span className="bd-room-action__stack">
        <span>{compact ? t.room.controls.swapShort : t.room.controls.swapDuo}</span>
        {!compact && <span className="bd-room-action__sublabel">{sublabel}</span>}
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
      className={[
        "bd-room-action",
        `bd-room-action--swap-${state.status}`,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      disabled={isDisabled}
      onClick={isDisabled ? undefined : onClick}
      {...rest}
    >
      <span className="bd-room-action__icon">
        <SwapIcon size={18} />
      </span>
      {content}
    </button>
  );
}
