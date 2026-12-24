import {
  Button,
  CameraIcon,
  DevicesIcon,
  MicrophoneIcon,
  MinorWarningIcon,
  MutedIcon,
  Tooltip,
} from "../../atoms";
import {
  MatchButton,
  SwapDuoButton,
  type MatchButtonState,
  type SwapButtonState,
} from "../../molecules";
import { useI18n } from "../../../i18n";
import { cn } from "../../../utils/cn";

export type CameraControlState = "off" | "on" | "minor-disabled";
export type RoomExitVariant = "cancel-search" | "leave";

export interface RoomControlBarProps {
  muted: boolean;
  onToggleMute?: () => void;
  devicesOpen: boolean;
  onToggleDevices?: () => void;
  cameraState: CameraControlState;
  onToggleCamera?: () => void;
  defaultShowCameraTooltip?: boolean;
  matchState: MatchButtonState;
  onMatchClick?: () => void;
  swapState: SwapButtonState;
  onSwapClick?: () => void;
  exitVariant: RoomExitVariant;
  onExitClick?: () => void;
  compactDuoLabels?: boolean;
  className?: string;
}

const mediaBtnBase =
  "inline-flex items-center justify-center gap-2 min-h-[46px] min-w-[46px] py-0 rounded-md font-ui text-sm font-semibold whitespace-nowrap transition-[background-color,border-color,color] duration-[140ms] ease-[ease] max-[768px]:row-start-2 max-[768px]:min-h-[var(--touch-target-min)] max-[768px]:min-w-[44px] max-[768px]:gap-1 max-[768px]:text-[0.7rem]";

const mediaBtnTextPadding = "px-[14px] max-[768px]:px-[6px]";

const duoItemClass =
  "flex-1 max-w-[240px] max-[768px]:max-w-none max-[768px]:w-full";

export function RoomControlBar({
  muted,
  onToggleMute,
  devicesOpen,
  onToggleDevices,
  cameraState,
  onToggleCamera,
  defaultShowCameraTooltip = false,
  matchState,
  onMatchClick,
  swapState,
  onSwapClick,
  exitVariant,
  onExitClick,
  compactDuoLabels = false,
  className = "",
}: RoomControlBarProps) {
  const { t } = useI18n();

  const renderCameraButton = () => {
    if (cameraState === "minor-disabled") {
      return (
        <Tooltip
          content={t.room.controls.cameraMinorTooltip}
          defaultOpen={defaultShowCameraTooltip}
          placement="top"
          className="max-[768px]:row-start-2 max-[768px]:w-full"
        >
          {(triggerProps) => (
            <button
              type="button"
              className={cn(
                mediaBtnBase,
                mediaBtnTextPadding,
                "bg-surface-alt border border-blob text-muted cursor-help hover:enabled:border-muted max-[768px]:w-full",
              )}
              aria-disabled="true"
              aria-label={t.room.controls.cameraMinorAria}
              aria-describedby={triggerProps["aria-describedby"]}
              onClick={triggerProps.onClick}
            >
              <CameraIcon size={18} />
              <span>{t.room.controls.camera}</span>
              <span className="inline-flex items-center text-beige ml-1">
                <MinorWarningIcon size={18} />
              </span>
            </button>
          )}
        </Tooltip>
      );
    }

    return (
      <button
        type="button"
        className={cn(
          mediaBtnBase,
          mediaBtnTextPadding,
          "cursor-pointer",
          cameraState === "on"
            ? "bg-bg border-[1.5px] border-blue text-blue hover:enabled:border-blue hover:enabled:bg-[rgba(76,169,255,0.12)]"
            : "bg-button-bg border border-transparent text-white hover:enabled:border-muted",
        )}
        aria-pressed={cameraState === "on"}
        onClick={onToggleCamera}
      >
        <CameraIcon size={18} />
        <span>{t.room.controls.camera}</span>
      </button>
    );
  };

  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 w-full py-3 px-4 rounded-xl bg-surface border border-blob max-[768px]:grid max-[768px]:grid-cols-[minmax(0,1fr)_44px_minmax(0,1fr)_auto] max-[768px]:grid-rows-[auto_auto] max-[768px]:gap-y-3 max-[768px]:gap-x-[6px] max-[768px]:py-3 max-[768px]:px-2",
        className,
      )}
      role="toolbar"
      aria-label={t.room.controls.devices}
    >
      <div className="flex items-center gap-2 max-[768px]:contents">
        <button
          type="button"
          className={cn(
            mediaBtnBase,
            mediaBtnTextPadding,
            "cursor-pointer",
            muted
              ? "bg-bg border-[1.5px] border-pink text-pink hover:enabled:border-pink hover:enabled:bg-[rgba(255,34,97,0.12)]"
              : "bg-button-bg border border-transparent text-white hover:enabled:border-muted",
          )}
          aria-pressed={muted}
          onClick={onToggleMute}
        >
          {muted ? <MutedIcon size={18} /> : <MicrophoneIcon size={18} />}
          <span>{muted ? t.room.controls.muted : t.room.controls.mute}</span>
        </button>

        <button
          type="button"
          className={cn(
            mediaBtnBase,
            "px-3 text-beige cursor-pointer hover:enabled:border-muted max-[768px]:w-[44px] max-[768px]:px-0",
            devicesOpen
              ? "bg-bg border-[1.5px] border-beige"
              : "bg-button-bg border border-transparent",
          )}
          aria-expanded={devicesOpen}
          aria-label={t.room.controls.devices}
          onClick={onToggleDevices}
        >
          <DevicesIcon size={18} />
        </button>

        {renderCameraButton()}
      </div>

      <span
        className="w-px h-8 bg-blob shrink-0 max-[768px]:hidden"
        aria-hidden="true"
      />

      <div className="flex items-center gap-3 flex-1 justify-center max-[768px]:col-span-full max-[768px]:row-start-1 max-[768px]:grid max-[768px]:grid-cols-[1fr_1fr] max-[768px]:gap-2">
        <MatchButton
          state={matchState}
          compact={compactDuoLabels}
          onClick={onMatchClick}
          className={duoItemClass}
        />
        <SwapDuoButton
          state={swapState}
          compact={compactDuoLabels}
          onClick={onSwapClick}
          className={duoItemClass}
        />
      </div>

      <span
        className="w-px h-8 bg-blob shrink-0 max-[768px]:hidden"
        aria-hidden="true"
      />

      <div className="flex items-center shrink-0 max-[768px]:contents">
        <Button
          variant="danger"
          size="md"
          className="min-w-[140px] max-[768px]:row-start-2 max-[768px]:min-w-[64px] max-[768px]:max-w-[92px] max-[768px]:min-h-[var(--touch-target-min)] max-[768px]:py-1 max-[768px]:px-[10px] max-[768px]:text-[0.72rem] max-[768px]:leading-[1.1] max-[768px]:whitespace-normal max-[768px]:text-center"
          onClick={onExitClick}
        >
          {exitVariant === "cancel-search"
            ? t.room.controls.cancelSearch
            : t.room.controls.leave}
        </Button>
      </div>
    </div>
  );
}
