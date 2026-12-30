import { useState } from "react";
import { Button, CopyIcon, SpinnerIcon, StatusBadge } from "@atoms";
import { useI18n } from "@i18n";
import { cn } from "@utils/cn";
import { formatRoomCountdown } from "@utils/room";

export type RoomConnectionCardProps =
  | {
      variant: "reconnecting";
      remainingSeconds: number;
      attempt: number;
      maxAttempts: number;
      retrying?: boolean;
      onRetryNow?: () => void;
      onLeaveRoom?: () => void;
      className?: string;
    }
  | {
      variant: "offline";
      roomCode: string | null;
      retrying?: boolean;
      onCopyCode?: (code: string) => void;
      onTryAgain?: () => void;
      onBackHome?: () => void;
      className?: string;
    };

export function RoomConnectionCard(props: RoomConnectionCardProps) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);

  const handleCopy = async (code: string) => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(code);
      }
      setCopied(true);
      if (props.variant === "offline") {
        props.onCopyCode?.(code);
      }
    } catch {
      setCopied(false);
    }
  };

  if (props.variant === "reconnecting") {
    const timeLabel = formatRoomCountdown(props.remainingSeconds);
    const metaText = t.room.stage.reconnectingMeta
      .replace("{time}", timeLabel)
      .replace("{attempt}", String(props.attempt))
      .replace("{max}", String(props.maxAttempts));

    return (
      <section
        role="alert"
        aria-live="assertive"
        className={cn(
          "w-full max-w-[540px] mx-auto flex flex-col items-center gap-5 p-8 max-[768px]:p-5 rounded-xl bg-surface border-[1.5px] border-blue shadow-calm text-center",
          props.className,
        )}
      >
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-pill bg-bg border border-blue/50 text-blue">
          <SpinnerIcon size={28} />
        </div>

        <div className="flex flex-col gap-2">
          <h2 className="m-0 font-ui text-xl font-bold text-white">
            {t.room.stage.reconnectingTitle}
          </h2>
          <p className="m-0 font-sans text-sm text-muted leading-[1.55]">
            {t.room.stage.reconnectingBody}
          </p>
        </div>

        <StatusBadge tone="blue" dot>
          {metaText}
        </StatusBadge>

        <div className="flex flex-wrap items-center justify-center gap-3 w-full pt-2">
          <Button
            variant="primary"
            size="md"
            loading={props.retrying}
            onClick={props.onRetryNow}
          >
            {t.room.stage.tryNowAction}
          </Button>
          <Button variant="secondary" size="md" onClick={props.onLeaveRoom}>
            {t.room.stage.leaveRoomAction}
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section
      role="alert"
      aria-live="assertive"
      className={cn(
        "w-full max-w-[560px] mx-auto flex flex-col items-center gap-5 p-8 max-[768px]:p-5 rounded-xl bg-surface border-[1.5px] border-pink shadow-calm text-center",
        props.className,
      )}
    >
      <div className="flex flex-col gap-2">
        <h2 className="m-0 font-ui text-xl font-bold text-white">
          {t.room.stage.offlineTitle}
        </h2>
        <p className="m-0 font-sans text-sm text-muted leading-[1.55]">
          {t.room.stage.offlineBody}
        </p>
      </div>

      {props.roomCode && (
        <div className="w-full flex flex-col items-center gap-3 p-4 rounded-lg bg-bg border border-blob">
          <p className="m-0 font-sans text-xs text-muted">
            {t.room.stage.offlineReturnPrompt}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <span className="font-ui text-base font-bold text-white tracking-[0.04em]">
              {t.room.hud.roomPrefix} {props.roomCode}
            </span>
            <Button
              variant="beige"
              size="sm"
              leftIcon={<CopyIcon size={15} />}
              onClick={() => handleCopy(props.roomCode!)}
            >
              {copied ? t.room.hud.copied : t.room.stage.copyCodeAction}
            </Button>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-center gap-3 w-full pt-1">
        <Button
          variant="primary"
          size="md"
          loading={props.retrying}
          onClick={props.onTryAgain}
        >
          {t.room.stage.tryAgainAction}
        </Button>
        <Button variant="secondary" size="md" onClick={props.onBackHome}>
          {t.room.stage.backHomeAction}
        </Button>
      </div>
    </section>
  );
}
