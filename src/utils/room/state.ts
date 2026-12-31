import type {
  AuthUser,
  GameItem,
  RoomPhase,
  RoomServerEvent,
  RoomSessionState,
  SafetyReportPayload,
  SafetyReportReason,
} from "../../types";

export const DEFAULT_SESSION_SECONDS = 1200;
export const DEFAULT_MAX_SWAPS = 10;
export const DEFAULT_MAX_RECONNECT_ATTEMPTS = 5;
export const QUEUE_EXPAND_THRESHOLD_SECONDS = 120;
export const SAFETY_DETAILS_MAX_LENGTH = 500;

export const SAFETY_REPORT_REASONS: readonly SafetyReportReason[] = [
  "offense_disrespect",
  "harassment_inappropriate",
  "spam_promotion",
  "wrong_age_bracket",
  "other",
];

export function validateSafetyReportPayload(input: {
  partnerId: string;
  reason: SafetyReportReason | null;
  details?: string;
  leaveAfter?: boolean;
}): SafetyReportPayload | null {
  if (!input.partnerId.trim() || !input.reason) {
    return null;
  }
  if (!SAFETY_REPORT_REASONS.includes(input.reason)) {
    return null;
  }
  const trimmedDetails = input.details?.trim().slice(0, SAFETY_DETAILS_MAX_LENGTH);
  return {
    partnerId: input.partnerId.trim(),
    reason: input.reason,
    ...(trimmedDetails ? { details: trimmedDetails } : {}),
    leaveAfter: Boolean(input.leaveAfter),
  };
}

export function isMinorUser(user: Pick<AuthUser, "age">): boolean {
  return typeof user.age === "number" && user.age < 18;
}

export function canEnableCamera(state: Pick<RoomSessionState, "isMinor">): boolean {
  return !state.isMinor;
}

export function canSwapDuo(
  state: Pick<RoomSessionState, "phase" | "swapsRemaining">,
): boolean {
  return (
    (state.phase === "active" || state.phase === "partner_disconnected") &&
    state.swapsRemaining > 0
  );
}

export function shouldConsumeTokenOnLeave(
  state: Pick<RoomSessionState, "tokenConsumed" | "matchStatus">,
): boolean {
  return state.tokenConsumed || state.matchStatus !== "idle";
}

export function formatRoomCountdown(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export interface InitialRoomStateParams {
  user: Pick<AuthUser, "age" | "savedSeconds">;
  selectedGames: GameItem[];
  initialPhase?: RoomPhase;
  roomCode?: string | null;
  swapsRemaining?: number;
  swapsMax?: number;
}

export function createInitialRoomState(
  params: InitialRoomStateParams,
): RoomSessionState {
  const remainingSeconds =
    typeof params.user.savedSeconds === "number" &&
    params.user.savedSeconds > 0
      ? params.user.savedSeconds
      : DEFAULT_SESSION_SECONDS;

  return {
    phase: params.initialPhase ?? "searching",
    roomCode: params.roomCode ?? null,
    selectedGames: [...params.selectedGames],
    sharedGames: [],
    remainingSeconds,
    timerRunning: false,
    webrtcConnected: false,
    waitSeconds: 0,
    expandSuggestionVisible: false,
    swapsRemaining: params.swapsRemaining ?? DEFAULT_MAX_SWAPS,
    swapsMax: params.swapsMax ?? DEFAULT_MAX_SWAPS,
    matchStatus: "idle",
    tokenConsumed: false,
    matchedContacts: null,
    partner: null,
    reconnectAttempt: 0,
    maxReconnectAttempts: DEFAULT_MAX_RECONNECT_ATTEMPTS,
    audioQuality: "good",
    muted: false,
    cameraEnabled: false,
    isMinor: isMinorUser(params.user),
  };
}

export type LocalRoomAction =
  | { type: "local:toggle_mute" }
  | { type: "local:set_camera"; enabled: boolean }
  | { type: "local:like_optimistic" };

export type RoomStateEvent = RoomServerEvent | LocalRoomAction;

export function reduceRoomState(
  state: RoomSessionState,
  event: RoomStateEvent,
): RoomSessionState {
  switch (event.type) {
    case "local:toggle_mute":
      return { ...state, muted: !state.muted };

    case "local:set_camera":
      if (state.isMinor && event.enabled) {
        return { ...state, cameraEnabled: false };
      }
      return { ...state, cameraEnabled: event.enabled };

    case "local:like_optimistic":
      if (state.phase !== "active" || state.matchStatus !== "idle") {
        return state;
      }
      return {
        ...state,
        matchStatus: "liked",
        tokenConsumed: true,
      };

    case "queue:tick": {
      const waitSeconds = Math.max(0, Math.floor(event.waitSeconds));
      return {
        ...state,
        waitSeconds,
        expandSuggestionVisible:
          state.expandSuggestionVisible ||
          waitSeconds >= QUEUE_EXPAND_THRESHOLD_SECONDS,
      };
    }

    case "queue:expand_suggestion":
      return {
        ...state,
        expandSuggestionVisible: true,
      };

    case "match:found":
      return {
        ...state,
        phase: "active",
        roomCode: event.roomCode,
        partner: state.isMinor
          ? { ...event.partner, cameraEnabled: false }
          : event.partner,
        sharedGames:
          event.sharedGames.length > 0 ? event.sharedGames : state.selectedGames,
        matchStatus: "idle",
        matchedContacts: null,
        waitSeconds: 0,
        expandSuggestionVisible: false,
        reconnectAttempt: 0,
        timerRunning: false,
        webrtcConnected: false,
      };

    case "call:started": {
      const remainingSeconds = Math.max(0, Math.floor(event.remainingSeconds));
      return {
        ...state,
        phase: remainingSeconds === 0 ? "ended" : "active",
        remainingSeconds,
        webrtcConnected: remainingSeconds > 0,
        timerRunning: remainingSeconds > 0,
      };
    }

    case "call:timer_sync": {
      const remainingSeconds = Math.max(0, Math.floor(event.remainingSeconds));
      if (remainingSeconds === 0) {
        return {
          ...state,
          phase: "ended",
          remainingSeconds: 0,
          timerRunning: false,
          webrtcConnected: false,
        };
      }
      return {
        ...state,
        remainingSeconds,
      };
    }

    case "match:liked_ack":
      return {
        ...state,
        matchStatus: state.matchStatus === "matched" ? "matched" : "liked",
        tokenConsumed: true,
      };

    case "match:mutual":
      return {
        ...state,
        matchStatus: "matched",
        tokenConsumed: true,
        matchedContacts: {
          ...(event.contacts.discord ? { discord: event.contacts.discord } : {}),
          ...(event.contacts.steam ? { steam: event.contacts.steam } : {}),
        },
      };

    case "room:rotated": {
      const nextPhase: RoomPhase =
        event.reason === "partner_spin" ? "partner_rotated" : "searching";
      return {
        ...state,
        phase: nextPhase,
        roomCode: event.roomCode ?? null,
        swapsRemaining: Math.max(0, Math.min(state.swapsMax, event.swapsRemaining)),
        partner: null,
        matchStatus: "idle",
        matchedContacts: null,
        timerRunning: false,
        webrtcConnected: false,
        waitSeconds: 0,
        expandSuggestionVisible: false,
      };
    }

    case "room:partner_disconnected":
      if (state.phase !== "active") {
        return state;
      }
      return {
        ...state,
        phase: "partner_disconnected",
        // RF05: when the partner drops, the user's remaining timer keeps running.
        timerRunning: state.remainingSeconds > 0,
        webrtcConnected: false,
      };

    case "room:partner_reconnected":
      if (state.phase !== "partner_disconnected") {
        return state;
      }
      return {
        ...state,
        phase: "active",
        timerRunning: state.remainingSeconds > 0,
        webrtcConnected: true,
      };

    case "room:partner_camera":
      if (!state.partner) {
        return state;
      }
      return {
        ...state,
        partner: {
          ...state.partner,
          cameraEnabled: state.isMinor ? false : event.enabled,
        },
      };

    case "connection:lost": {
      const attempt = Math.max(1, event.attempt ?? 1);
      if (attempt > state.maxReconnectAttempts) {
        return {
          ...state,
          phase: "offline",
          reconnectAttempt: state.maxReconnectAttempts,
          timerRunning: false,
          webrtcConnected: false,
        };
      }
      return {
        ...state,
        phase: "reconnecting",
        reconnectAttempt: attempt,
        timerRunning: false,
        webrtcConnected: false,
      };
    }

    case "connection:attempt": {
      if (event.attempt > state.maxReconnectAttempts) {
        return {
          ...state,
          phase: "offline",
          reconnectAttempt: state.maxReconnectAttempts,
          timerRunning: false,
          webrtcConnected: false,
        };
      }
      return {
        ...state,
        phase: "reconnecting",
        reconnectAttempt: Math.max(1, event.attempt),
        timerRunning: false,
        webrtcConnected: false,
      };
    }

    case "connection:offline":
      return {
        ...state,
        phase: "offline",
        reconnectAttempt: state.maxReconnectAttempts,
        timerRunning: false,
        webrtcConnected: false,
      };

    case "connection:restored": {
      const restoredPhase: RoomPhase =
        event.phase ?? (state.partner ? "active" : "searching");
      return {
        ...state,
        phase: restoredPhase,
        reconnectAttempt: 0,
        webrtcConnected: restoredPhase === "active",
        timerRunning: restoredPhase === "active" && state.remainingSeconds > 0,
      };
    }

    case "audio:quality":
      return {
        ...state,
        audioQuality: event.quality,
      };

    case "safety:blocked_ack": {
      const shouldEnd = event.leaveAfter || state.remainingSeconds <= 0;
      return {
        ...state,
        phase: shouldEnd ? "ended" : "post_block",
        roomCode: null,
        partner: null,
        matchStatus: "idle",
        matchedContacts: null,
        timerRunning: false,
        webrtcConnected: false,
        waitSeconds: 0,
        expandSuggestionVisible: false,
        lastSafetyAction: event.action,
      };
    }

    case "account:suspended":
    case "call:ended":
      return {
        ...state,
        phase: "ended",
        partner: null,
        matchedContacts: null,
        timerRunning: false,
        webrtcConnected: false,
      };
  }
}
