import type {
  ActiveAuthSession,
  AuthProvider,
  AuthSession,
  AuthUser,
  AvatarKey,
  OnboardingPayload,
  OnboardingPrefill,
  OnboardingResult,
  SuspensionInfo,
} from "../../types.ts";

export type AuthClientConfig =
  | { adapter: "dev" }
  | { adapter: "http"; apiUrl: string };

export interface AuthGrant {
  token: string;
  session: AuthSession;
}

export type DevSessionKey =
  | "onboarding_required"
  | "active"
  | "suspended"
  | "suspended_permanent";

export type DevOutcome = DevSessionKey | "cancelled";

export interface AuthClient {
  authorizeUrl(
    provider: AuthProvider,
    callbackUrl: URL,
    devOutcome?: DevOutcome,
  ): URL;
  exchangeCode(code: string, callbackUrl: URL): Promise<AuthGrant>;
  fetchSession(token: string): Promise<AuthSession>;
  completeOnboarding(
    token: string,
    payload: OnboardingPayload,
  ): Promise<OnboardingResult>;
  logout(token: string): Promise<void>;
}

const UNAUTHENTICATED: AuthSession = { status: "unauthenticated" };
const DAY_MS = 24 * 60 * 60 * 1000;
const DEV_USER: AuthUser = { id: "dev-user", name: "Dev Duo" };
const DEV_ACTIVE_USER: AuthUser = {
  id: "dev-user",
  name: "Dev Duo",
  avatarKey: "initials",
  tokens: 1,
};
const DEV_PREFIX = "dev:";
export const DEV_ONBOARDED_TOKEN = "dev:onboarded";

let devCompletedSession: {
  user: AuthUser;
  bonusGranted: boolean;
} | null = null;

export function resetDevOnboardingState(): void {
  devCompletedSession = null;
}

const DEV_SESSIONS: Record<DevSessionKey, (now: Date) => AuthSession> = {
  onboarding_required: () => ({
    status: "onboarding_required",
    user: DEV_USER,
    prefill: { nickname: DEV_USER.name },
  }),
  active: () => ({ status: "active", user: DEV_ACTIVE_USER }),
  suspended: (now) => ({
    status: "suspended",
    user: DEV_USER,
    suspension: {
      kind: "temporary",
      days: 7,
      untilIso: new Date(now.getTime() + 7 * DAY_MS).toISOString(),
    },
  }),
  suspended_permanent: () => ({
    status: "suspended",
    user: DEV_USER,
    suspension: { kind: "permanent" },
  }),
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseAvatarKey(value: unknown): AvatarKey | undefined {
  return value === "initials" || value === "neutral_01" ? value : undefined;
}

function parseProvider(value: unknown): AuthProvider | undefined {
  return value === "google" || value === "discord" ? value : undefined;
}

function parseUser(value: unknown): AuthUser | null {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    value.id === "" ||
    typeof value.name !== "string"
  ) {
    return null;
  }
  const user: AuthUser = { id: value.id, name: value.name };
  const avatarKey = parseAvatarKey(value.avatarKey ?? value.avatar_key);
  if (avatarKey) {
    user.avatarKey = avatarKey;
  }
  if (
    typeof value.tokens === "number" &&
    Number.isInteger(value.tokens) &&
    value.tokens >= 0
  ) {
    user.tokens = value.tokens;
  }
  const savedSeconds = value.savedSeconds ?? value.saved_seconds;
  if (
    typeof savedSeconds === "number" &&
    Number.isInteger(savedSeconds) &&
    savedSeconds >= 0
  ) {
    user.savedSeconds = savedSeconds;
  }
  if (typeof value.discord === "string" && value.discord.trim() !== "") {
    user.discord = value.discord.trim();
  }
  if (typeof value.steam === "string" && value.steam.trim() !== "") {
    user.steam = value.steam.trim();
  }
  return user;
}

function parsePrefill(value: unknown): OnboardingPrefill | undefined {
  if (!isRecord(value)) {
    return undefined;
  }
  const prefill: OnboardingPrefill = {};
  if (typeof value.nickname === "string" && value.nickname.trim() !== "") {
    prefill.nickname = value.nickname.trim();
  }
  if (typeof value.discord === "string" && value.discord.trim() !== "") {
    prefill.discord = value.discord.trim();
  }
  const provider = parseProvider(value.provider);
  if (provider) {
    prefill.provider = provider;
  }
  return Object.keys(prefill).length > 0 ? prefill : undefined;
}

function parseSuspension(value: unknown): SuspensionInfo | null {
  if (!isRecord(value)) {
    return null;
  }
  if (value.kind === "permanent") {
    return { kind: "permanent" };
  }
  const { days, untilIso } = value;
  if (
    value.kind === "temporary" &&
    typeof days === "number" &&
    Number.isInteger(days) &&
    days > 0 &&
    typeof untilIso === "string" &&
    !Number.isNaN(Date.parse(untilIso))
  ) {
    return { kind: "temporary", days, untilIso };
  }
  return null;
}

export function parseAuthSession(value: unknown): AuthSession | null {
  if (!isRecord(value)) {
    return null;
  }
  if (value.status === "unauthenticated") {
    return UNAUTHENTICATED;
  }
  const user = parseUser(value.user);
  if (!user) {
    return null;
  }
  switch (value.status) {
    case "onboarding_required": {
      const prefill = parsePrefill(value.prefill);
      return prefill
        ? { status: "onboarding_required", user, prefill }
        : { status: "onboarding_required", user };
    }
    case "active":
      return { status: "active", user };
    case "suspended": {
      const suspension = parseSuspension(value.suspension);
      return suspension ? { status: "suspended", user, suspension } : null;
    }
    default:
      return null;
  }
}

export function parseDevOutcome(value: unknown): DevOutcome | null {
  if (value === "cancelled") {
    return value;
  }
  return typeof value === "string" && Object.hasOwn(DEV_SESSIONS, value)
    ? (value as DevSessionKey)
    : null;
}

export function readAuthClientConfig(env: {
  PUBLIC_AUTH_ADAPTER?: string;
  API_URL?: string;
  DEV?: boolean;
}): AuthClientConfig {
  if (env.PUBLIC_AUTH_ADAPTER === "dev") {
    return { adapter: "dev" };
  }
  if (!env.API_URL) {
    if (env.DEV) {
      return { adapter: "dev" };
    }
    throw new Error("API_URL is required unless PUBLIC_AUTH_ADAPTER=dev");
  }
  return { adapter: "http", apiUrl: env.API_URL };
}

function devSessionFromToken(token: string): AuthSession | null {
  if (token === DEV_ONBOARDED_TOKEN) {
    return {
      status: "active",
      user: devCompletedSession?.user ?? DEV_ACTIVE_USER,
    };
  }
  const key = token.startsWith(DEV_PREFIX)
    ? parseDevOutcome(token.slice(DEV_PREFIX.length))
    : null;
  return key && key !== "cancelled" ? DEV_SESSIONS[key](new Date()) : null;
}

const devClient: AuthClient = {
  authorizeUrl(provider, callbackUrl, devOutcome = "active") {
    const url = new URL(callbackUrl);
    url.searchParams.set("provider", provider);
    if (devOutcome === "cancelled") {
      url.searchParams.set("error", "access_denied");
    } else {
      url.searchParams.set("code", `${DEV_PREFIX}${devOutcome}`);
    }
    return url;
  },
  async exchangeCode(code) {
    const session = devSessionFromToken(code);
    if (!session) {
      throw new Error(`Unknown dev auth code: ${code}`);
    }
    return { token: code, session };
  },
  async fetchSession(token) {
    return devSessionFromToken(token) ?? UNAUTHENTICATED;
  },
  async completeOnboarding(token, payload) {
    const current = devSessionFromToken(token);
    if (!current || current.status === "unauthenticated") {
      throw new Error("Onboarding requires an authenticated session");
    }
    if (current.status === "suspended") {
      throw new Error("Suspended accounts cannot complete onboarding");
    }
    if (current.status === "active") {
      return {
        session: current,
        tokenBonusGranted: false,
        token: DEV_ONBOARDED_TOKEN,
      };
    }

    const alreadyGranted = devCompletedSession?.bonusGranted === true;
    const user: AuthUser = {
      id: current.user.id,
      name: payload.nickname,
      avatarKey: payload.avatarKey,
      tokens: 1,
      ...(payload.discord ? { discord: payload.discord } : {}),
      ...(payload.steam ? { steam: payload.steam } : {}),
    };
    devCompletedSession = { user, bonusGranted: true };
    return {
      session: { status: "active", user },
      tokenBonusGranted: !alreadyGranted,
      token: DEV_ONBOARDED_TOKEN,
    };
  },
  async logout() {},
};

function httpClient(apiUrl: string): AuthClient {
  const base = apiUrl.endsWith("/") ? apiUrl : `${apiUrl}/`;
  const authEndpoint = (path: string) => new URL(`auth/${path}`, base);
  const endpoint = (path: string) => new URL(path, base);
  const bearer = (token: string) => ({ authorization: `Bearer ${token}` });

  return {
    authorizeUrl(provider, callbackUrl) {
      const url = authEndpoint(provider);
      url.searchParams.set("redirect_uri", callbackUrl.href);
      return url;
    },
    async exchangeCode(code, callbackUrl) {
      const response = await fetch(authEndpoint("token"), {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ code, redirect_uri: callbackUrl.href }),
      });
      if (!response.ok) {
        throw new Error(`Auth code exchange failed: ${response.status}`);
      }
      const body: unknown = await response.json();
      const token = isRecord(body) ? body.token : null;
      const session = isRecord(body) ? parseAuthSession(body.session) : null;
      if (typeof token !== "string" || token === "" || !session) {
        throw new Error("Auth code exchange returned an invalid payload");
      }
      return { token, session };
    },
    async fetchSession(token) {
      const response = await fetch(authEndpoint("session"), {
        headers: bearer(token),
      });
      if (response.status === 401) {
        return UNAUTHENTICATED;
      }
      if (!response.ok) {
        throw new Error(`Auth session lookup failed: ${response.status}`);
      }
      const session = parseAuthSession(await response.json());
      if (!session) {
        throw new Error("Auth session lookup returned an invalid payload");
      }
      return session;
    },
    async completeOnboarding(token, payload) {
      const response = await fetch(endpoint("onboarding"), {
        method: "POST",
        headers: {
          ...bearer(token),
          "content-type": "application/json",
        },
        body: JSON.stringify({
          avatar_key: payload.avatarKey,
          nickname: payload.nickname,
          age: payload.age,
          ...(payload.discord ? { discord: payload.discord } : {}),
          ...(payload.steam ? { steam: payload.steam } : {}),
        }),
      });
      if (!response.ok) {
        throw new Error(`Onboarding completion failed: ${response.status}`);
      }
      const body: unknown = await response.json();
      const parsedSession = isRecord(body)
        ? parseAuthSession(body.session)
        : null;
      if (!parsedSession || parsedSession.status !== "active") {
        throw new Error("Onboarding completion returned an invalid session");
      }
      const session: ActiveAuthSession = parsedSession;
      const rawBonus = isRecord(body)
        ? (body.tokenBonusGranted ?? body.token_bonus_granted)
        : undefined;
      const nextToken =
        isRecord(body) && typeof body.token === "string" && body.token !== ""
          ? body.token
          : undefined;
      return {
        session,
        tokenBonusGranted: rawBonus === true,
        ...(nextToken ? { token: nextToken } : {}),
      };
    },
    async logout(token) {
      const response = await fetch(authEndpoint("logout"), {
        method: "POST",
        headers: bearer(token),
      });
      if (!response.ok && response.status !== 401) {
        throw new Error(`Auth logout failed: ${response.status}`);
      }
    },
  };
}

export function createAuthClient(config: AuthClientConfig): AuthClient {
  return config.adapter === "dev" ? devClient : httpClient(config.apiUrl);
}
