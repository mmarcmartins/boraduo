export type AuthProvider = "google" | "discord";

export type AvatarKey = "initials" | "neutral_01";

export type AuthErrorCode =
  | "cancelled"
  | "expired"
  | "provider_error"
  | "server_error";

export interface AuthUser {
  id: string;
  name: string;
  avatarKey?: AvatarKey;
  tokens?: number;
  savedSeconds?: number;
  discord?: string;
  steam?: string;
}

export interface OnboardingPrefill {
  nickname?: string;
  discord?: string;
  provider?: AuthProvider;
}

export interface OnboardingPayload {
  avatarKey: AvatarKey;
  nickname: string;
  age: number;
  discord?: string;
  steam?: string;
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

export type AuthStatus = AuthSession["status"];
