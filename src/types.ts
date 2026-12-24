export type AuthProvider = "google" | "discord";

export type AuthErrorCode =
  | "cancelled"
  | "expired"
  | "provider_error"
  | "server_error";

export interface AuthUser {
  id: string;
  name: string;
}

export type SuspensionInfo =
  | { kind: "temporary"; days: number; untilIso: string }
  | { kind: "permanent" };

export type AuthSession =
  | { status: "unauthenticated" }
  | { status: "onboarding_required"; user: AuthUser }
  | { status: "active"; user: AuthUser }
  | { status: "suspended"; user: AuthUser; suspension: SuspensionInfo };

export type AuthStatus = AuthSession["status"];
