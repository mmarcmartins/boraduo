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

export type AuthStatus = AuthSession["status"];
