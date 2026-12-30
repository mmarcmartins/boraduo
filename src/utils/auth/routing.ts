import type { Locale, TranslationDictionary } from "../../i18n/types";
import type {
  AuthErrorCode,
  AuthProvider,
  AuthSession,
  AuthStatus,
  SuspensionInfo,
} from "../../types";

export type AuthRoute = "/" | "/onboarding" | "/suspended" | "/auth/error";

const PROVIDERS: Record<AuthProvider, true> = { discord: true, steam: true };

const ERROR_CODES: Record<AuthErrorCode, true> = {
  cancelled: true,
  expired: true,
  provider_error: true,
  server_error: true,
};

const OAUTH_ERROR_CODES = new Map<string, AuthErrorCode>([
  ["access_denied", "cancelled"],
  ["server_error", "server_error"],
  ["temporarily_unavailable", "server_error"],
]);

const POST_AUTH_DESTINATIONS: Record<AuthStatus, AuthRoute> = {
  unauthenticated: "/auth/error",
  onboarding_required: "/onboarding",
  active: "/",
  suspended: "/suspended",
};

const PROTECTED_PREFIXES = ["/room", "/profile", "/tokens", "/buy", "/finished"];

const SUSPENSION_TIME_ZONE = "America/Sao_Paulo";

function isKeyOf<T extends string>(
  table: Record<T, unknown>,
  value: unknown,
): value is T {
  return typeof value === "string" && Object.hasOwn(table, value);
}

function normalizePath(pathname: string): string {
  const trimmed = pathname.replace(/\/+$/, "");
  return trimmed === "" ? "/" : trimmed;
}

function isProtectedAppPath(pathname: string): boolean {
  const path = normalizePath(pathname);
  return (
    path === "/" ||
    PROTECTED_PREFIXES.some(
      (prefix) => path === prefix || path.startsWith(`${prefix}/`),
    )
  );
}

function leaveRestrictedStatusPages(pathname: string): AuthRoute | null {
  const path = normalizePath(pathname);
  return path === "/suspended" || path === "/onboarding" ? "/" : null;
}

function guardUnauthenticatedPath(pathname: string): AuthRoute | null {
  const path = normalizePath(pathname);
  if (
    path === "/suspended" ||
    path === "/onboarding" ||
    path === "/profile" ||
    path.startsWith("/profile/") ||
    path === "/room" ||
    path.startsWith("/room/") ||
    path === "/finished" ||
    path.startsWith("/finished/")
  ) {
    return "/";
  }
  return null;
}

const ROUTE_GUARDS: Record<AuthStatus, (pathname: string) => AuthRoute | null> =
  {
    unauthenticated: guardUnauthenticatedPath,
    onboarding_required: (pathname) => {
      const path = normalizePath(pathname);
      if (isProtectedAppPath(path) || path === "/suspended") {
        return "/onboarding";
      }
      return null;
    },
    active: leaveRestrictedStatusPages,
    suspended: (pathname) => {
      const path = normalizePath(pathname);
      if (isProtectedAppPath(path) || path === "/onboarding") {
        return "/suspended";
      }
      return null;
    },
  };

export function parseAuthProvider(value: unknown): AuthProvider | null {
  return isKeyOf(PROVIDERS, value) ? value : null;
}

export function resolvePostAuthDestination(session: AuthSession): AuthRoute {
  return POST_AUTH_DESTINATIONS[session.status];
}

export function resolveRouteGuardRedirect(
  session: AuthSession,
  pathname: string,
): AuthRoute | null {
  return ROUTE_GUARDS[session.status](pathname);
}

export interface AuthErrorParams {
  provider: AuthProvider | null;
  reason: AuthErrorCode;
}

export function parseAuthErrorParams(params: URLSearchParams): AuthErrorParams {
  const reason = params.get("reason");
  const oauthError = params.get("error");
  return {
    provider: parseAuthProvider(params.get("provider")),
    reason: isKeyOf(ERROR_CODES, reason)
      ? reason
      : (OAUTH_ERROR_CODES.get(oauthError ?? "") ?? "provider_error"),
  };
}

export type SuspensionDeadlineCopy = Pick<
  TranslationDictionary["suspended"],
  "deadlineTemporary" | "deadlinePermanent" | "durationOne" | "durationOther"
>;

export function formatSuspensionDeadline(
  suspension: SuspensionInfo,
  locale: Locale,
  copy: SuspensionDeadlineCopy,
): string {
  if (suspension.kind === "permanent") {
    return copy.deadlinePermanent;
  }
  const duration =
    suspension.days === 1
      ? copy.durationOne
      : copy.durationOther.replace("{days}", String(suspension.days));
  const date = new Intl.DateTimeFormat(locale, {
    day: "2-digit",
    month: "2-digit",
    timeZone: SUSPENSION_TIME_ZONE,
  }).format(new Date(suspension.untilIso));
  return copy.deadlineTemporary
    .replace("{duration}", duration)
    .replace("{date}", date);
}
