import { useEffect, useReducer, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { RoomConnectionCard } from "@molecules/RoomConnectionCard";
import { RoomDevicesPopover } from "@molecules/RoomDevicesPopover";
import { RoomMatchBanner } from "@molecules/RoomMatchBanner";
import { RoomPartnerCard } from "@molecules/RoomPartnerCard";
import { RoomSelfCard } from "@molecules/RoomSelfCard";
import { SystemAlert } from "@molecules/SystemAlert";
import { RoomControlBar } from "@organisms/RoomControlBar";
import { RoomHUD } from "@organisms/RoomHUD";
import { useI18n } from "@i18n";
import type {
  AuthUser,
  GameItem,
  RoomDeviceSnapshot,
  RoomSessionState,
  RoomTransport,
} from "@/types";
import { cn } from "@utils/cn";
import { queryClient } from "@utils/query";
import {
  DevRoomTransport,
  SYSTEM_DEFAULT_DEVICE_ID,
  createInitialRoomState,
  enumerateRoomDevices,
  formatRoomCountdown,
  reduceRoomState,
  requestCameraStream,
  stopStreamTracks,
} from "@utils/room";
import { showSuccessToast } from "@utils/toast";
import {
  deriveCameraControlState,
  deriveMatchButtonState,
  deriveSwapButtonState,
  isHudActiveMode,
  isStageConnectionLost,
  resolveRoomGames,
} from "./RoomExperience.utils";

export interface RoomExperienceProps {
  user: AuthUser;
  roomCode?: string | null;
  gameIds?: string[];
  games?: GameItem[];
  transport?: RoomTransport;
  initialStateOverride?: Partial<RoomSessionState>;
  disableAutoConnect?: boolean;
  defaultShowCameraTooltip?: boolean;
  onNavigateHome?: () => void;
  onNavigateFinished?: () => void;
  onReportBlock?: (partnerId: string) => void;
  className?: string;
}

const EMPTY_DEVICES: RoomDeviceSnapshot = {
  audioInputs: [],
  audioOutputs: [],
  videoInputs: [],
  supportsOutputSelection: false,
};

export function RoomExperience({
  user,
  roomCode = null,
  gameIds,
  games,
  transport: providedTransport,
  initialStateOverride,
  disableAutoConnect = false,
  defaultShowCameraTooltip = false,
  onNavigateHome,
  onNavigateFinished,
  onReportBlock,
  className,
}: RoomExperienceProps) {
  const { t } = useI18n();
  const resolvedGames = games ?? resolveRoomGames(gameIds);

  const [state, dispatch] = useReducer(
    reduceRoomState,
    undefined,
    (): RoomSessionState => ({
      ...createInitialRoomState({
        user,
        selectedGames: resolvedGames,
        roomCode,
      }),
      ...initialStateOverride,
    }),
  );

  const transportRef = useRef<RoomTransport | null>(providedTransport ?? null);
  if (!transportRef.current) {
    transportRef.current = new DevRoomTransport({
      initialRoomCode: roomCode,
      sharedGames: resolvedGames,
      initialRemainingSeconds: state.remainingSeconds,
      initialSwapsRemaining: state.swapsRemaining,
      autoPairDelayMs: disableAutoConnect ? null : 1600,
    });
  }

  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const [devicesOpen, setDevicesOpen] = useState(false);
  const [devices, setDevices] = useState<RoomDeviceSnapshot>(EMPTY_DEVICES);
  const [selectedMicId, setSelectedMicId] = useState(
    user.audioPreferences?.inputDeviceId ?? SYSTEM_DEFAULT_DEVICE_ID,
  );
  const [selectedOutputId, setSelectedOutputId] = useState(
    user.audioPreferences?.outputDeviceId ?? SYSTEM_DEFAULT_DEVICE_ID,
  );
  const [selectedCameraId, setSelectedCameraId] = useState(
    SYSTEM_DEFAULT_DEVICE_ID,
  );
  const [copiedDisconnectCode, setCopiedDisconnectCode] = useState(false);

  const navigateHome = () => {
    if (onNavigateHome) {
      onNavigateHome();
      return;
    }
    if (typeof window !== "undefined") {
      window.location.assign("/");
    }
  };

  const navigateFinished = () => {
    if (onNavigateFinished) {
      onNavigateFinished();
      return;
    }
    if (typeof window !== "undefined") {
      window.location.assign("/finished");
    }
  };

  // eslint-disable-next-line no-restricted-syntax -- subscribe to external RoomTransport signaling stream and clean up media tracks on unmount
  useEffect(() => {
    if (disableAutoConnect) {
      return;
    }
    const disconnect = transportRef.current!.connect((event) => {
      dispatch(event);
      if (event.type === "call:ended" && event.reason === "timeout") {
        navigateFinished();
      }
    });
    return () => {
      disconnect();
      stopStreamTracks(localStreamRef.current);
      localStreamRef.current = null;
    };
  }, [disableAutoConnect]);

  // eslint-disable-next-line no-restricted-syntax -- drive 1-second local wall-clock ticks for waiting counter or active call countdown
  useEffect(() => {
    if (disableAutoConnect) {
      return;
    }
    if (state.phase === "searching") {
      const id = window.setInterval(() => {
        dispatch({ type: "queue:tick", waitSeconds: state.waitSeconds + 1 });
      }, 1000);
      return () => window.clearInterval(id);
    }
    if (state.timerRunning && state.remainingSeconds > 0) {
      const id = window.setInterval(() => {
        const nextSeconds = Math.max(0, state.remainingSeconds - 1);
        dispatch({ type: "call:timer_sync", remainingSeconds: nextSeconds });
        if (nextSeconds === 0) {
          navigateFinished();
        }
      }, 1000);
      return () => window.clearInterval(id);
    }
    return undefined;
  }, [
    disableAutoConnect,
    state.phase,
    state.waitSeconds,
    state.timerRunning,
    state.remainingSeconds,
  ]);

  const likeMutation = useMutation(
    {
      mutationFn: async () => {
        dispatch({ type: "local:like_optimistic" });
        await transportRef.current!.send({ type: "match:interest" });
      },
    },
    queryClient,
  );

  const swapMutation = useMutation(
    {
      mutationFn: async () => {
        await transportRef.current!.send({ type: "room:spin" });
      },
    },
    queryClient,
  );

  const exitMutation = useMutation(
    {
      mutationFn: async (kind: "cancel" | "leave") => {
        stopStreamTracks(localStreamRef.current);
        localStreamRef.current = null;
        setLocalStream(null);
        await transportRef.current!.send({
          type: kind === "cancel" ? "queue:cancel" : "room:leave",
        });
        navigateHome();
      },
    },
    queryClient,
  );

  const retryConnectionMutation = useMutation(
    {
      mutationFn: async () => {
        await transportRef.current!.send({ type: "connection:retry" });
      },
    },
    queryClient,
  );

  const cameraMutation = useMutation(
    {
      mutationFn: async (enable: boolean) => {
        if (state.isMinor) {
          return;
        }
        if (!enable) {
          stopStreamTracks(localStreamRef.current);
          localStreamRef.current = null;
          setLocalStream(null);
          dispatch({ type: "local:set_camera", enabled: false });
          await transportRef.current!.send({
            type: "camera:toggle",
            enabled: false,
          });
          return;
        }
        const stream = await requestCameraStream(selectedCameraId);
        localStreamRef.current = stream;
        setLocalStream(stream);
        dispatch({ type: "local:set_camera", enabled: true });
        await transportRef.current!.send({
          type: "camera:toggle",
          enabled: true,
        });
      },
    },
    queryClient,
  );

  const devicesMutation = useMutation(
    {
      mutationFn: async () => {
        const snap = await enumerateRoomDevices({
          micFallback: t.room.stage.devicesMicLabel,
          speakerFallback: t.room.stage.devicesOutputLabel,
          cameraFallback: t.room.stage.devicesCameraLabel,
        });
        setDevices(snap);
      },
    },
    queryClient,
  );

  const handleToggleDevices = () => {
    const nextOpen = !devicesOpen;
    setDevicesOpen(nextOpen);
    if (nextOpen) {
      devicesMutation.mutate();
    }
  };

  const handleCopyCode = async (code: string) => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(code);
      }
      setCopiedDisconnectCode(true);
      showSuccessToast(`${t.room.hud.copied} (${code})`, "room-code-copied");
    } catch {
      setCopiedDisconnectCode(false);
    }
  };

  const handleReportBlock = () => {
    if (onReportBlock && state.partner) {
      onReportBlock(state.partner.id);
      return;
    }
    showSuccessToast(t.room.stage.reportPendingToast, "room-report-pending");
  };

  const elapsedLabel = formatRoomCountdown(state.remainingSeconds);
  const hudActive = isHudActiveMode(state);
  const connectionLost = isStageConnectionLost(state.phase);
  const exitVariant =
    state.phase === "searching" || state.phase === "partner_rotated"
      ? "cancel-search"
      : "leave";

  return (
    <div
      className={cn(
        "min-h-screen flex flex-col bg-bg text-white",
        className,
      )}
    >
      {hudActive && state.roomCode ? (
        <RoomHUD
          mode="active"
          games={(state.sharedGames.length > 0
            ? state.sharedGames
            : state.selectedGames
          ).map((g) => g.name)}
          roomCode={state.roomCode}
          elapsedLabel={elapsedLabel}
          swapsRemaining={state.swapsRemaining}
          swapsMax={state.swapsMax}
          onNavigateHome={() => exitMutation.mutate("leave")}
        />
      ) : (
        <RoomHUD
          mode="searching"
          elapsedLabel={elapsedLabel}
          swapsRemaining={state.swapsRemaining}
          swapsMax={state.swapsMax}
          onNavigateHome={() =>
            exitMutation.mutate(
              exitVariant === "cancel-search" ? "cancel" : "leave",
            )
          }
        />
      )}

      <main className="flex-1 w-full max-w-[1440px] mx-auto px-6 py-5 max-[768px]:px-3 max-[768px]:py-3 flex flex-col gap-4">
        {state.matchStatus === "matched" && state.matchedContacts && (
          <RoomMatchBanner contacts={state.matchedContacts} />
        )}

        {state.audioQuality === "unstable" && !connectionLost && (
          <SystemAlert type="unstable-audio" signalBars={1} />
        )}

        {connectionLost ? (
          <div className="flex-1 flex items-center justify-center py-6">
            {state.phase === "reconnecting" ? (
              <RoomConnectionCard
                variant="reconnecting"
                remainingSeconds={state.remainingSeconds}
                attempt={Math.max(1, state.reconnectAttempt)}
                maxAttempts={state.maxReconnectAttempts}
                retrying={retryConnectionMutation.isPending}
                onRetryNow={() => retryConnectionMutation.mutate()}
                onLeaveRoom={() => exitMutation.mutate("leave")}
              />
            ) : (
              <RoomConnectionCard
                variant="offline"
                roomCode={state.roomCode}
                retrying={retryConnectionMutation.isPending}
                onCopyCode={handleCopyCode}
                onTryAgain={() => retryConnectionMutation.mutate()}
                onBackHome={() => exitMutation.mutate("leave")}
              />
            )}
          </div>
        ) : (
          <div className="flex-1 grid grid-cols-2 gap-5 max-[768px]:grid-cols-1 max-[768px]:gap-3 items-stretch">
            <RoomSelfCard
              nickname={user.name}
              avatarKey={user.avatarKey}
              mode={state.phase === "active" ? "active" : "searching"}
              muted={state.muted}
              cameraEnabled={state.cameraEnabled}
              isMinor={state.isMinor}
              localStream={localStream}
              onToggleCamera={
                state.isMinor
                  ? undefined
                  : () => cameraMutation.mutate(!state.cameraEnabled)
              }
            />

            {state.phase === "searching" && (
              <RoomPartnerCard
                variant="searching"
                waitSeconds={state.waitSeconds}
                selectedGames={state.selectedGames}
                expandSuggestionVisible={state.expandSuggestionVisible}
                onBackToGames={() => exitMutation.mutate("cancel")}
              />
            )}

            {state.phase === "active" && state.partner && (
              <RoomPartnerCard
                variant="active"
                partner={state.partner}
                onReportBlock={handleReportBlock}
              />
            )}

            {state.phase === "partner_rotated" && (
              <RoomPartnerCard variant="partner_rotated" />
            )}

            {state.phase === "partner_disconnected" && (
              <RoomPartnerCard
                variant="partner_disconnected"
                roomCode={state.roomCode ?? "BD-9K4M2P"}
                copiedCode={copiedDisconnectCode}
                onCopyCode={handleCopyCode}
              />
            )}
          </div>
        )}

        {!connectionLost && (
          <div className="relative flex flex-col gap-2 pt-1">
            {devicesOpen && (
              <div className="absolute bottom-[calc(100%+8px)] left-0 z-30 max-[768px]:static">
                <RoomDevicesPopover
                  open={devicesOpen}
                  devices={devices}
                  selectedMicId={selectedMicId}
                  selectedOutputId={selectedOutputId}
                  selectedCameraId={selectedCameraId}
                  isMinor={state.isMinor}
                  onSelectMic={setSelectedMicId}
                  onSelectOutput={setSelectedOutputId}
                  onSelectCamera={setSelectedCameraId}
                  onClose={() => setDevicesOpen(false)}
                />
              </div>
            )}

            <p className="m-0 text-center font-sans text-xs text-muted">
              {state.phase === "searching"
                ? t.room.stage.cancelNoCostFooter
                : state.tokenConsumed
                  ? t.room.stage.likeNoteAfter
                  : t.room.stage.likeNoteBefore}
            </p>

            <RoomControlBar
              muted={state.muted}
              onToggleMute={() => dispatch({ type: "local:toggle_mute" })}
              devicesOpen={devicesOpen}
              onToggleDevices={handleToggleDevices}
              cameraState={deriveCameraControlState(state)}
              onToggleCamera={() =>
                cameraMutation.mutate(!state.cameraEnabled)
              }
              defaultShowCameraTooltip={defaultShowCameraTooltip}
              matchState={deriveMatchButtonState(state)}
              onMatchClick={() => likeMutation.mutate()}
              swapState={deriveSwapButtonState(state)}
              onSwapClick={() => swapMutation.mutate()}
              exitVariant={exitVariant}
              onExitClick={() =>
                exitMutation.mutate(
                  exitVariant === "cancel-search" ? "cancel" : "leave",
                )
              }
            />
          </div>
        )}
      </main>
    </div>
  );
}
