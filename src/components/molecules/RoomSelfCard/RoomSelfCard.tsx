import {
  Avatar,
  Button,
  CameraIcon,
  CameraOffIcon,
  MicrophoneIcon,
  MutedIcon,
  StatusBadge,
} from "@atoms";
import { useI18n } from "@i18n";
import type { AvatarKey } from "@/types";
import { cn } from "@utils/cn";

export interface RoomSelfCardProps {
  nickname: string;
  avatarKey?: AvatarKey;
  mode: "searching" | "active";
  muted: boolean;
  cameraEnabled: boolean;
  isMinor: boolean;
  localStream?: MediaStream | null;
  onToggleCamera?: () => void;
  className?: string;
}

export function RoomSelfCard({
  nickname,
  avatarKey = "initials",
  mode,
  muted,
  cameraEnabled,
  isMinor,
  localStream = null,
  onToggleCamera,
  className,
}: RoomSelfCardProps) {
  const { t } = useI18n();
  const showCameraPreview = !isMinor && cameraEnabled;

  return (
    <section
      aria-label={`${nickname} ${t.room.stage.youSuffix}`}
      className={cn(
        "relative flex flex-col justify-between min-h-[340px] max-[768px]:min-h-[220px] p-6 max-[768px]:p-4 rounded-xl bg-surface border border-blob overflow-hidden",
        className,
      )}
    >
      <div className="relative z-[1] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-ui text-sm font-bold text-white truncate">
            {nickname}{" "}
            <span className="text-muted font-medium">
              {t.room.stage.youSuffix}
            </span>
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {showCameraPreview ? (
            <StatusBadge tone="blue" dot>
              {t.room.stage.cameraOnBadge}
            </StatusBadge>
          ) : mode === "active" ? (
            <StatusBadge tone="neutral">{t.room.stage.voiceOnlyBadge}</StatusBadge>
          ) : (
            <StatusBadge tone={muted ? "pink" : "lime"} dot>
              {muted ? t.room.stage.micMuted : t.room.stage.micReady}
            </StatusBadge>
          )}
        </div>
      </div>

      <div className="relative flex-1 flex flex-col items-center justify-center gap-4 py-6 max-[768px]:py-4">
        {showCameraPreview ? (
          <div className="relative w-full aspect-video max-h-[340px] rounded-lg bg-bg border border-blue/60 overflow-hidden flex items-center justify-center">
            {localStream ? (
              <video
                ref={(el) => {
                  if (el && el.srcObject !== localStream) {
                    el.srcObject = localStream;
                  }
                }}
                autoPlay
                muted
                playsInline
                aria-label={t.room.stage.cameraPreviewLabel}
                className="w-full h-full object-cover -scale-x-100"
              />
            ) : (
              <div className="flex flex-col items-center gap-3 text-center px-4">
                {avatarKey === "initials" ? (
                  <Avatar
                    variant="initials"
                    nickname={nickname}
                    size="lg"
                    ringTone="blue"
                  />
                ) : (
                  <Avatar variant="default" size="lg" ringTone="blue" />
                )}
                <span className="font-ui text-xs font-semibold text-blue">
                  {t.room.stage.cameraPreviewLabel}
                </span>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 text-center max-w-[320px]">
            {avatarKey === "initials" ? (
              <Avatar
                variant="initials"
                nickname={nickname}
                size="lg"
                ringTone={muted ? "none" : "beige"}
              />
            ) : (
              <Avatar
                variant="default"
                size="lg"
                ringTone={muted ? "none" : "beige"}
              />
            )}

            <p className="m-0 font-sans text-sm text-muted leading-[1.5]">
              {mode === "searching"
                ? isMinor
                  ? t.room.stage.testAudioOnlyHint
                  : t.room.stage.testAudioCameraHint
                : t.room.stage.voiceOnlyHint}
            </p>

            {!isMinor && onToggleCamera && (
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<CameraIcon size={16} />}
                onClick={onToggleCamera}
              >
                {t.room.stage.enableCamera}
              </Button>
            )}
          </div>
        )}
      </div>

      <div className="relative z-[1] flex items-center justify-between gap-2 pt-2 border-t border-[rgba(57,58,62,0.5)]">
        <span className="inline-flex items-center gap-1.5 font-ui text-xs text-muted">
          {muted ? (
            <>
              <MutedIcon size={15} className="text-pink" />
              <span className="text-pink font-semibold">
                {t.room.stage.micMuted}
              </span>
            </>
          ) : (
            <>
              <MicrophoneIcon size={15} className="text-lime" />
              <span>{t.room.stage.micReady}</span>
            </>
          )}
        </span>

        {showCameraPreview && onToggleCamera && (
          <button
            type="button"
            onClick={onToggleCamera}
            className="inline-flex items-center gap-1.5 min-h-[32px] px-2.5 rounded-sm bg-button-bg border border-transparent text-xs font-ui font-semibold text-white cursor-pointer hover:border-muted"
          >
            <CameraOffIcon size={14} />
            <span>{t.room.stage.disableCamera}</span>
          </button>
        )}
      </div>
    </section>
  );
}
