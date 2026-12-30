import {
  Avatar,
  Button,
  CopyIcon,
  GameChip,
  ReportIcon,
  SpinnerIcon,
  StatusBadge,
} from "@atoms";
import { useI18n } from "@i18n";
import type { GameItem, RoomPartner } from "@/types";
import { cn } from "@utils/cn";
import { formatRoomCountdown } from "@utils/room";

export type RoomPartnerCardProps =
  | {
      variant: "searching";
      waitSeconds: number;
      selectedGames: GameItem[];
      expandSuggestionVisible: boolean;
      onBackToGames?: () => void;
      className?: string;
    }
  | {
      variant: "active";
      partner: RoomPartner;
      remoteStream?: MediaStream | null;
      onReportBlock?: () => void;
      className?: string;
    }
  | {
      variant: "partner_rotated";
      className?: string;
    }
  | {
      variant: "partner_disconnected";
      roomCode: string;
      copiedCode?: boolean;
      onCopyCode?: (code: string) => void;
      className?: string;
    }
  | {
      variant: "post_block";
      swapsRemaining: number;
      swapsMax: number;
      className?: string;
    };

export function RoomPartnerCard(props: RoomPartnerCardProps) {
  const { t } = useI18n();

  if (props.variant === "searching") {
    return (
      <section
        aria-label={t.room.stage.searchingTitle}
        className={cn(
          "relative flex flex-col justify-between min-h-[340px] max-[768px]:min-h-[260px] p-6 max-[768px]:p-4 rounded-xl bg-surface border border-blue/60 overflow-hidden",
          props.className,
        )}
      >
        <div className="flex items-center justify-between gap-2">
          <StatusBadge tone="blue" dot>
            {t.room.stage.searchingWaitPrefix}{" "}
            <span className="tabular-nums">
              {formatRoomCountdown(props.waitSeconds)}
            </span>
          </StatusBadge>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center py-6 max-[768px]:py-4">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-pill bg-bg border border-blue/50 text-blue">
            <SpinnerIcon size={28} />
          </div>

          <div className="flex flex-col gap-1.5 max-w-[380px]">
            <h2 className="m-0 font-ui text-xl font-bold text-white">
              {t.room.stage.searchingTitle}
            </h2>
            <p className="m-0 font-sans text-sm text-muted">
              {t.room.stage.searchingSubtitle}
            </p>
          </div>

          {props.selectedGames.length > 0 && (
            <div className="flex flex-col items-center gap-2 w-full max-w-[420px]">
              <span className="font-ui text-xs font-semibold uppercase tracking-[0.06em] text-muted">
                {t.room.stage.chosenGamesLabel}
              </span>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {props.selectedGames.map((game) => (
                  <GameChip
                    key={game.id}
                    label={game.name}
                    variant="beige"
                    size="sm"
                  />
                ))}
              </div>
            </div>
          )}

          {props.expandSuggestionVisible && (
            <div
              role="status"
              className="w-full max-w-[440px] flex flex-col gap-3 p-4 rounded-lg bg-bg border border-beige/60 text-left"
            >
              <p className="m-0 font-sans text-xs text-beige leading-[1.5]">
                {t.room.stage.expandQueueBanner}
              </p>
              {props.onBackToGames && (
                <div>
                  <Button
                    variant="beige"
                    size="sm"
                    onClick={props.onBackToGames}
                  >
                    {t.room.stage.expandQueueAction}
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>

        <p className="m-0 pt-2 border-t border-[rgba(57,58,62,0.5)] font-sans text-xs text-muted text-center">
          {t.room.stage.instantConnectNote}
        </p>
      </section>
    );
  }

  if (props.variant === "partner_rotated") {
    return (
      <section
        aria-label={t.room.stage.partnerRotatedTitle}
        className={cn(
          "relative flex flex-col justify-between min-h-[340px] max-[768px]:min-h-[240px] p-6 max-[768px]:p-4 rounded-xl bg-surface border border-beige/70 overflow-hidden",
          props.className,
        )}
      >
        <div className="flex items-center justify-between gap-2">
          <StatusBadge tone="lime" dot>
            {t.room.stage.partnerRotatedChip}
          </StatusBadge>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center py-6 max-[768px]:py-4">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-pill bg-bg border border-beige/50 text-beige">
            <SpinnerIcon size={28} />
          </div>
          <div className="flex flex-col gap-1.5 max-w-[360px]">
            <h2 className="m-0 font-ui text-xl font-bold text-white">
              {t.room.stage.partnerRotatedTitle}
            </h2>
            <p className="m-0 font-sans text-sm text-muted leading-[1.5]">
              {t.room.stage.partnerRotatedBody}
            </p>
          </div>
        </div>

        <div className="h-4" aria-hidden="true" />
      </section>
    );
  }

  if (props.variant === "partner_disconnected") {
    const body = t.room.stage.partnerDisconnectedBody.replace(
      "{code}",
      props.roomCode,
    );

    return (
      <section
        aria-label={t.room.stage.partnerDisconnectedTitle}
        className={cn(
          "relative flex flex-col justify-between min-h-[340px] max-[768px]:min-h-[240px] p-6 max-[768px]:p-4 rounded-xl bg-surface border border-beige/70 overflow-hidden",
          props.className,
        )}
      >
        <div className="flex items-center justify-between gap-2">
          <StatusBadge tone="gold" dot>
            {t.room.hud.roomPrefix} {props.roomCode}
          </StatusBadge>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center py-6 max-[768px]:py-4">
          <div className="flex flex-col gap-2 max-w-[380px]">
            <h2 className="m-0 font-ui text-xl font-bold text-white">
              {t.room.stage.partnerDisconnectedTitle}
            </h2>
            <p className="m-0 font-sans text-sm text-muted leading-[1.5]">
              {body}
            </p>
          </div>

          <Button
            variant="beige"
            size="sm"
            leftIcon={<CopyIcon size={16} />}
            onClick={() => props.onCopyCode?.(props.roomCode)}
          >
            {props.copiedCode
              ? t.room.hud.copied
              : t.room.stage.copyCodeAction}
          </Button>
        </div>

        <div className="h-4" aria-hidden="true" />
      </section>
    );
  }

  if (props.variant === "post_block") {
    const mobileChip = t.room.safety.postBlockChipMobile
      .replace("{remaining}", String(props.swapsRemaining))
      .replace("{max}", String(props.swapsMax));

    return (
      <section
        aria-label={t.room.safety.postBlockTitle}
        className={cn(
          "relative flex flex-col justify-between min-h-[340px] max-[768px]:min-h-[260px] p-6 max-[768px]:p-4 rounded-xl bg-surface border border-lime/70 overflow-hidden",
          props.className,
        )}
      >
        <div className="flex items-center justify-between gap-2">
          <StatusBadge tone="lime" dot>
            <span className="max-[768px]:hidden">
              {t.room.safety.postBlockChipDesktop}
            </span>
            <span className="hidden max-[768px]:inline">{mobileChip}</span>
          </StatusBadge>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center py-6 max-[768px]:py-4">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-pill bg-bg border border-lime/50 text-lime">
            <SpinnerIcon size={28} />
          </div>

          <div className="flex flex-col gap-1.5 max-w-[400px]">
            <h2 className="m-0 font-ui text-xl font-bold text-white">
              {t.room.safety.postBlockTitle}
            </h2>
            <p className="m-0 font-sans text-sm text-muted leading-[1.5]">
              {t.room.safety.postBlockBody}
            </p>
          </div>

          <div className="w-full max-w-[420px] px-4 py-3 rounded-lg bg-bg border border-blue/50">
            <p className="m-0 font-ui text-xs font-semibold text-blue">
              {t.room.safety.postBlockPausedBox}
            </p>
          </div>
        </div>

        <div className="h-4" aria-hidden="true" />
      </section>
    );
  }

  const { partner, remoteStream = null, onReportBlock, className } = props;

  return (
    <section
      aria-label={partner.nickname}
      className={cn(
        "relative flex flex-col justify-between min-h-[340px] max-[768px]:min-h-[220px] p-6 max-[768px]:p-4 rounded-xl bg-surface border border-blob overflow-hidden",
        className,
      )}
    >
      <div className="relative z-[1] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-ui text-sm font-bold text-white truncate">
            {partner.nickname}
          </span>
          {partner.cameraEnabled && (
            <StatusBadge tone="blue" dot>
              {t.room.stage.cameraOnBadge}
            </StatusBadge>
          )}
        </div>

        {onReportBlock && (
          <button
            type="button"
            onClick={onReportBlock}
            className="inline-flex items-center gap-1.5 min-h-[32px] px-2.5 rounded-sm bg-transparent border border-blob text-xs font-ui font-medium text-muted cursor-pointer transition-colors hover:border-pink hover:text-pink"
          >
            <ReportIcon size={14} />
            <span>{t.room.stage.reportBlockAction}</span>
          </button>
        )}
      </div>

      <div className="relative flex-1 flex flex-col items-center justify-center gap-4 py-6 max-[768px]:py-4">
        {partner.cameraEnabled ? (
          <div className="relative w-full aspect-video max-h-[340px] rounded-lg bg-bg border border-blue/60 overflow-hidden flex items-center justify-center">
            {remoteStream ? (
              <video
                ref={(el) => {
                  if (el && el.srcObject !== remoteStream) {
                    el.srcObject = remoteStream;
                  }
                }}
                autoPlay
                playsInline
                aria-label={t.room.stage.partnerVideoLabel}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center gap-3 text-center px-4">
                {partner.avatarKey === "initials" ? (
                  <Avatar
                    variant="initials"
                    nickname={partner.nickname}
                    size="lg"
                    ringTone="blue"
                  />
                ) : (
                  <Avatar variant="default" size="lg" ringTone="blue" />
                )}
                <span className="font-ui text-xs font-semibold text-blue">
                  {t.room.stage.cameraOnBadge}
                </span>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 text-center">
            {partner.avatarKey === "initials" ? (
              <Avatar
                variant="initials"
                nickname={partner.nickname}
                size="lg"
                ringTone="lime"
              />
            ) : (
              <Avatar variant="default" size="lg" ringTone="lime" />
            )}
            <span className="font-ui text-sm font-semibold text-white">
              {partner.nickname}
            </span>
          </div>
        )}
      </div>

      <div className="h-4" aria-hidden="true" />
    </section>
  );
}
