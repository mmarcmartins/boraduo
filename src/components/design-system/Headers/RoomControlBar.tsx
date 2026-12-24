import { Button } from "../Button";
import {
  CameraIcon,
  DevicesIcon,
  MicrophoneIcon,
  MinorWarningIcon,
  MutedIcon,
} from "../Icons";
import {
  MatchButton,
  SwapDuoButton,
  type MatchButtonState,
  type SwapButtonState,
} from "../RoomActionButtons";
import { Tooltip } from "../Tooltip";
import { useI18n } from "../../../i18n";
import "./Headers.scss";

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
        >
          {(triggerProps) => (
            <button
              type="button"
              className="bd-control-bar__media-btn bd-control-bar__media-btn--camera-minor"
              aria-disabled="true"
              aria-label={t.room.controls.cameraMinorAria}
              aria-describedby={triggerProps["aria-describedby"]}
              onClick={triggerProps.onClick}
            >
              <CameraIcon size={18} />
              <span>{t.room.controls.camera}</span>
              <span className="bd-control-bar__minor-badge">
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
        className={[
          "bd-control-bar__media-btn",
          cameraState === "on" ? "bd-control-bar__media-btn--camera-on" : "",
        ]
          .filter(Boolean)
          .join(" ")}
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
      className={["bd-control-bar", className].filter(Boolean).join(" ")}
      role="toolbar"
      aria-label={t.room.controls.devices}
    >
      <div className="bd-control-bar__media">
        <button
          type="button"
          className={[
            "bd-control-bar__media-btn",
            muted ? "bd-control-bar__media-btn--muted" : "",
          ]
            .filter(Boolean)
            .join(" ")}
          aria-pressed={muted}
          onClick={onToggleMute}
        >
          {muted ? <MutedIcon size={18} /> : <MicrophoneIcon size={18} />}
          <span>{muted ? t.room.controls.muted : t.room.controls.mute}</span>
        </button>

        <button
          type="button"
          className={[
            "bd-control-bar__media-btn",
            "bd-control-bar__media-btn--icon-only",
            devicesOpen ? "bd-control-bar__media-btn--devices-open" : "",
          ]
            .filter(Boolean)
            .join(" ")}
          aria-expanded={devicesOpen}
          aria-label={t.room.controls.devices}
          onClick={onToggleDevices}
        >
          <DevicesIcon size={18} />
        </button>

        {renderCameraButton()}
      </div>

      <span className="bd-control-bar__divider" aria-hidden="true" />

      <div className="bd-control-bar__duo">
        <MatchButton
          state={matchState}
          compact={compactDuoLabels}
          onClick={onMatchClick}
          className="bd-control-bar__duo-item"
        />
        <SwapDuoButton
          state={swapState}
          compact={compactDuoLabels}
          onClick={onSwapClick}
          className="bd-control-bar__duo-item"
        />
      </div>

      <span className="bd-control-bar__divider" aria-hidden="true" />

      <div className="bd-control-bar__exit">
        <Button
          variant="danger"
          size="md"
          className="bd-control-bar__exit-btn"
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
