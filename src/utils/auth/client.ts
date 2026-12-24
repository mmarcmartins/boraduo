import type { AuthProvider, AuthSession, AuthUser, SuspensionInfo } from "../../types";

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
  logout(token: string): Promise<void>;
}

const UNAUTHENTICATED: AuthSession = { status: "unauthenticated" };
const DAY_MS = 24 * 60 * 60 * 1000;
const DEV_USER: AuthUser = { id: "dev-user", name: "Dev Duo" };
const DEV_PREFIX = "dev:";

const DEV_SESSIONS: Record<DevSessionKey, (now: Date) => AuthSession> = {
  onboarding_required: () => ({ status: "onboarding_required", user: DEV_USER }),
  active: () => ({ status: "active", user: DEV_USER }),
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

function parseUser(value: unknown): AuthUser | null {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    value.id === "" ||
    typeof value.name !== "string"
  ) {
    return null;
  }
  return { id: value.id, name: value.name };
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
    case "onboarding_required":
    case "active":
      return { status: value.status, user };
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
  async logout() {},
};

function httpClient(apiUrl: string): AuthClient {
  const base = apiUrl.endsWith("/") ? apiUrl : `${apiUrl}/`;
  const endpoint = (path: string) => new URL(`auth/${path}`, base);
  const bearer = (token: string) => ({ authorization: `Bearer ${token}` });

  return {
    authorizeUrl(provider, callbackUrl) {
      const url = endpoint(provider);
      url.searchParams.set("redirect_uri", callbackUrl.href);
      return url;
    },
    async exchangeCode(code, callbackUrl) {
      const response = await fetch(endpoint("token"), {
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
      const response = await fetch(endpoint("session"), {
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
    async logout(token) {
      const response = await fetch(endpoint("logout"), {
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
