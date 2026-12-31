export type AuthProvider = "discord" | "steam";

export type AvatarKey = "initials" | "neutral_01";

export type AuthErrorCode =
  | "cancelled"
  | "expired"
  | "provider_error"
  | "server_error";

export interface LinkedProviderAccount {
  provider: AuthProvider;
  connected: boolean;
  identifier?: string;
  isPrimary?: boolean;
}

export interface AudioPreferences {
  inputDeviceId?: string;
  outputDeviceId?: string;
}

export interface AuthUser {
  id: string;
  name: string;
  avatarKey?: AvatarKey;
  age?: number;
  tokens?: number;
  savedSeconds?: number;
  discord?: string;
  steam?: string;
  linkedAccounts?: LinkedProviderAccount[];
  audioPreferences?: AudioPreferences;
}

export interface OnboardingPrefill {
  nickname?: string;
  provider?: AuthProvider;
}

export interface OnboardingPayload {
  avatarKey: AvatarKey;
  nickname: string;
  age: number;
}

export interface ProfileUpdatePayload extends OnboardingPayload {
  audioPreferences?: AudioPreferences;
}

export type SuspensionInfo =
  | { kind: "temporary"; days: number; untilIso: string }
  | { kind: "permanent" };

export type AuthSession =
  | { status: "unauthenticated" }
  | {
      status: "onboarding_required";
      user: AuthUser;
      prefill?: OnboardingPrefill;
    }
  | { status: "active"; user: AuthUser }
  | { status: "suspended"; user: AuthUser; suspension: SuspensionInfo };

export type ActiveAuthSession = Extract<AuthSession, { status: "active" }>;

export interface OnboardingResult {
  session: ActiveAuthSession;
  tokenBonusGranted: boolean;
  token?: string;
}

export interface GameItem {
  id: string;
  name: string;
}

export type MicrophoneModalState = "prompt" | "blocked" | "no_device";

export type MicrophoneCheckStatus = "ready" | MicrophoneModalState;

export interface QueueJoinPayload {
  gameIds: string[];
}

export interface QueueJoinResult {
  roomUrl: string;
}

export interface RoomReconnectResult {
  roomCode: string;
  roomUrl: string;
}

export type RoomPhase =
  | "searching"
  | "active"
  | "partner_rotated"
  | "partner_disconnected"
  | "post_block"
  | "reconnecting"
  | "offline"
  | "ended";

export type SafetyReportReason =
  | "offense_disrespect"
  | "harassment_inappropriate"
  | "spam_promotion"
  | "wrong_age_bracket"
  | "other";

export type SafetyActionKind = "report" | "block";

export interface SafetyReportPayload {
  partnerId: string;
  reason: SafetyReportReason;
  details?: string;
  leaveAfter: boolean;
}

export interface SafetyBlockPayload {
  partnerId: string;
}

export type RoomMatchStatus = "idle" | "liked" | "matched";

export type RoomAudioQuality = "good" | "unstable";

export interface RoomMatchContacts {
  discord?: string;
  steam?: string;
}

export interface RoomPartner {
  id: string;
  nickname: string;
  avatarKey: AvatarKey;
  cameraEnabled: boolean;
  speaking: boolean;
  contacts?: RoomMatchContacts;
}

export interface RoomSessionState {
  phase: RoomPhase;
  roomCode: string | null;
  selectedGames: GameItem[];
  sharedGames: GameItem[];
  remainingSeconds: number;
  timerRunning: boolean;
  webrtcConnected: boolean;
  waitSeconds: number;
  expandSuggestionVisible: boolean;
  swapsRemaining: number;
  swapsMax: number;
  matchStatus: RoomMatchStatus;
  tokenConsumed: boolean;
  matchedContacts: RoomMatchContacts | null;
  partner: RoomPartner | null;
  reconnectAttempt: number;
  maxReconnectAttempts: number;
  audioQuality: RoomAudioQuality;
  muted: boolean;
  cameraEnabled: boolean;
  isMinor: boolean;
  lastSafetyAction?: SafetyActionKind | null;
}

export type RoomClientEvent =
  | { type: "queue:join"; gameIds: string[] }
  | { type: "queue:cancel" }
  | { type: "room:reconnect"; roomCode: string }
  | { type: "call:ready" }
  | { type: "match:interest" }
  | { type: "room:spin" }
  | { type: "room:leave" }
  | { type: "camera:toggle"; enabled: boolean }
  | { type: "connection:retry" }
  | { type: "safety:report"; payload: SafetyReportPayload }
  | { type: "safety:block"; payload: SafetyBlockPayload };

export type RoomServerEvent =
  | { type: "queue:tick"; waitSeconds: number }
  | { type: "queue:expand_suggestion" }
  | {
      type: "match:found";
      roomCode: string;
      partner: RoomPartner;
      sharedGames: GameItem[];
    }
  | { type: "call:started"; remainingSeconds: number }
  | { type: "call:timer_sync"; remainingSeconds: number }
  | { type: "match:liked_ack" }
  | { type: "match:mutual"; contacts: RoomMatchContacts }
  | {
      type: "room:rotated";
      reason: "self_spin" | "partner_spin";
      swapsRemaining: number;
      roomCode?: string | null;
    }
  | { type: "room:partner_disconnected" }
  | { type: "room:partner_reconnected" }
  | { type: "room:partner_camera"; enabled: boolean }
  | { type: "connection:lost"; attempt?: number }
  | { type: "connection:attempt"; attempt: number }
  | { type: "connection:offline" }
  | { type: "connection:restored"; phase?: "searching" | "active" }
  | { type: "audio:quality"; quality: RoomAudioQuality }
  | {
      type: "safety:blocked_ack";
      action: SafetyActionKind;
      leaveAfter: boolean;
    }
  | { type: "account:suspended" }
  | { type: "call:ended"; reason: "timeout" | "left" | "cancelled" };

export interface RoomTransport {
  connect(onEvent: (event: RoomServerEvent) => void): () => void;
  send(event: RoomClientEvent): Promise<void>;
}

export interface RoomDeviceOption {
  id: string;
  label: string;
}

export interface RoomDeviceSnapshot {
  audioInputs: RoomDeviceOption[];
  audioOutputs: RoomDeviceOption[];
  videoInputs: RoomDeviceOption[];
  supportsOutputSelection: boolean;
}

export type AuthStatus = AuthSession["status"];
