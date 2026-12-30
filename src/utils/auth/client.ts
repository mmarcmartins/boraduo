import type {
  ActiveAuthSession,
  AudioPreferences,
  AuthProvider,
  AuthSession,
  AuthUser,
  AvatarKey,
  LinkedProviderAccount,
  OnboardingPayload,
  OnboardingPrefill,
  OnboardingResult,
  ProfileUpdatePayload,
  QueueJoinResult,
  RoomReconnectResult,
  StripeOrderStatusResult,
  SuspensionInfo,
  TokenPackId,
  CheckoutSessionResult,
} from "../../types.ts";
import { findTokenPack } from "../billing/catalog.ts";
import { isValidRoomCodeFormat, normalizeRoomCode } from "../home/games.ts";
import { canUnlinkProvider, normalizeLinkedAccounts } from "../profile/schema.ts";

export class CannotUnlinkLastProviderError extends Error {
  constructor() {
    super("Cannot unlink the last connected authentication provider");
    this.name = "CannotUnlinkLastProviderError";
  }
}

export class InsufficientTokensError extends Error {
  constructor() {
    super("Insufficient tokens or saved time to start search");
    this.name = "InsufficientTokensError";
  }
}

export class InvalidRoomCodeError extends Error {
  constructor() {
    super("Room code is invalid or room has ended");
    this.name = "InvalidRoomCodeError";
  }
}

export class RateLimitedError extends Error {
  constructor() {
    super("Rate limit exceeded");
    this.name = "RateLimitedError";
  }
}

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
  | "active_zero"
  | "active_saved"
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
  updateProfile(
    token: string,
    payload: ProfileUpdatePayload,
  ): Promise<ActiveAuthSession>;
  linkProvider(
    token: string,
    provider: AuthProvider,
  ): Promise<ActiveAuthSession>;
  unlinkProvider(
    token: string,
    provider: AuthProvider,
  ): Promise<ActiveAuthSession>;
  deleteAccount(token: string): Promise<void>;
  startQueue(token: string, gameIds: string[]): Promise<QueueJoinResult>;
  reconnectRoom(token: string, roomCode: string): Promise<RoomReconnectResult>;
  createCheckoutSession(
    token: string,
    packId: TokenPackId,
  ): Promise<CheckoutSessionResult>;
  fetchOrderStatus(
    token: string,
    orderId: string,
  ): Promise<StripeOrderStatusResult>;
  logout(token: string): Promise<void>;
}

const UNAUTHENTICATED: AuthSession = { status: "unauthenticated" };
const DAY_MS = 24 * 60 * 60 * 1000;
const DEV_USER: AuthUser = { id: "dev-user", name: "Dev Duo" };
const DEV_DEFAULT_LINKED_ACCOUNTS: LinkedProviderAccount[] = [
  {
    provider: "discord",
    connected: true,
    identifier: "@dev_duo",
    isPrimary: true,
  },
  {
    provider: "steam",
    connected: true,
    identifier: "dev_duo_steam",
  },
];
const DEV_ACTIVE_USER: AuthUser = {
  id: "dev-user",
  name: "Dev Duo",
  avatarKey: "initials",
  age: 22,
  tokens: 1,
  discord: "dev_duo",
  linkedAccounts: DEV_DEFAULT_LINKED_ACCOUNTS,
};
const DEV_ACTIVE_ZERO_USER: AuthUser = {
  ...DEV_ACTIVE_USER,
  tokens: 0,
  savedSeconds: 0,
};
const DEV_ACTIVE_SAVED_USER: AuthUser = {
  ...DEV_ACTIVE_USER,
  tokens: 2,
  savedSeconds: 760,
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

export function resetDevProfileState(): void {
  devCompletedSession = null;
}

const DEV_SESSIONS: Record<DevSessionKey, (now: Date) => AuthSession> = {
  onboarding_required: () => ({
    status: "onboarding_required",
    user: DEV_USER,
    prefill: { nickname: DEV_USER.name },
  }),
  active: () => ({ status: "active", user: DEV_ACTIVE_USER }),
  active_zero: () => ({ status: "active", user: DEV_ACTIVE_ZERO_USER }),
  active_saved: () => ({ status: "active", user: DEV_ACTIVE_SAVED_USER }),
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
  return value === "discord" || value === "steam" ? value : undefined;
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
  if (
    typeof value.age === "number" &&
    Number.isInteger(value.age) &&
    value.age >= 13 &&
    value.age <= 120
  ) {
    user.age = value.age;
  }
  const rawLinked = value.linkedAccounts ?? value.linked_accounts;
  if (Array.isArray(rawLinked)) {
    const parsedAccounts: LinkedProviderAccount[] = [];
    for (const entry of rawLinked) {
      if (!isRecord(entry)) continue;
      const provider = parseProvider(entry.provider);
      if (!provider || typeof entry.connected !== "boolean") continue;
      const account: LinkedProviderAccount = {
        provider,
        connected: entry.connected,
      };
      if (typeof entry.identifier === "string" && entry.identifier.trim() !== "") {
        account.identifier = entry.identifier.trim();
      }
      if (entry.isPrimary === true || entry.is_primary === true) {
        account.isPrimary = true;
      }
      parsedAccounts.push(account);
    }
    if (parsedAccounts.length > 0) {
      user.linkedAccounts = parsedAccounts;
    }
  }
  const rawAudio = value.audioPreferences ?? value.audio_preferences;
  if (isRecord(rawAudio)) {
    const audio: AudioPreferences = {};
    const inputId = rawAudio.inputDeviceId ?? rawAudio.input_device_id;
    const outputId = rawAudio.outputDeviceId ?? rawAudio.output_device_id;
    if (typeof inputId === "string" && inputId.trim() !== "") {
      audio.inputDeviceId = inputId.trim();
    }
    if (typeof outputId === "string" && outputId.trim() !== "") {
      audio.outputDeviceId = outputId.trim();
    }
    if (Object.keys(audio).length > 0) {
      user.audioPreferences = audio;
    }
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
  if (token === `${DEV_PREFIX}active` && devCompletedSession) {
    return {
      status: "active",
      user: devCompletedSession.user,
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
      age: payload.age,
      tokens: 1,
      linkedAccounts: DEV_DEFAULT_LINKED_ACCOUNTS,
    };
    devCompletedSession = { user, bonusGranted: true };
    return {
      session: { status: "active", user },
      tokenBonusGranted: !alreadyGranted,
      token: DEV_ONBOARDED_TOKEN,
    };
  },
  async updateProfile(token, payload) {
    const current = devSessionFromToken(token);
    if (!current || current.status !== "active") {
      throw new Error("Profile update requires an active session");
    }
    const user: AuthUser = {
      ...current.user,
      name: payload.nickname,
      avatarKey: payload.avatarKey,
      age: payload.age,
      ...(payload.audioPreferences
        ? { audioPreferences: payload.audioPreferences }
        : {}),
    };
    devCompletedSession = {
      user,
      bonusGranted: devCompletedSession?.bonusGranted ?? true,
    };
    return { status: "active", user };
  },
  async linkProvider(token, provider) {
    const current = devSessionFromToken(token);
    if (!current || current.status !== "active") {
      throw new Error("Linking provider requires an active session");
    }
    const accounts = normalizeLinkedAccounts(
      current.user.linkedAccounts ?? DEV_DEFAULT_LINKED_ACCOUNTS,
    ).map((account) =>
      account.provider === provider
        ? {
            ...account,
            connected: true,
            identifier:
              account.identifier ??
              (provider === "discord" ? "@dev_duo" : "dev_duo_steam"),
          }
        : account,
    );
    const user: AuthUser = { ...current.user, linkedAccounts: accounts };
    devCompletedSession = {
      user,
      bonusGranted: devCompletedSession?.bonusGranted ?? true,
    };
    return { status: "active", user };
  },
  async unlinkProvider(token, provider) {
    const current = devSessionFromToken(token);
    if (!current || current.status !== "active") {
      throw new Error("Unlinking provider requires an active session");
    }
    const existing = normalizeLinkedAccounts(
      current.user.linkedAccounts ?? DEV_DEFAULT_LINKED_ACCOUNTS,
    );
    if (!canUnlinkProvider(existing, provider)) {
      throw new CannotUnlinkLastProviderError();
    }
    const accounts = existing.map((account) =>
      account.provider === provider
        ? { provider: account.provider, connected: false }
        : account,
    );
    const user: AuthUser = { ...current.user, linkedAccounts: accounts };
    devCompletedSession = {
      user,
      bonusGranted: devCompletedSession?.bonusGranted ?? true,
    };
    return { status: "active", user };
  },
  async deleteAccount(token) {
    const current = devSessionFromToken(token);
    if (!current || current.status !== "active") {
      throw new Error("Deleting account requires an active session");
    }
    devCompletedSession = null;
  },
  async startQueue(token, gameIds) {
    const current = devSessionFromToken(token);
    if (!current || current.status !== "active") {
      throw new Error("Starting queue requires an active session");
    }
    const tokens = current.user.tokens ?? 0;
    const savedSeconds = current.user.savedSeconds ?? 0;
    if (tokens <= 0 && savedSeconds <= 0) {
      throw new InsufficientTokensError();
    }
    if (gameIds.includes("rate-limit-test")) {
      throw new RateLimitedError();
    }
    const params = new URLSearchParams({ games: gameIds.join(",") });
    return { roomUrl: `/room/queue?${params.toString()}` };
  },
  async reconnectRoom(token, roomCode) {
    const current = devSessionFromToken(token);
    if (!current || current.status !== "active") {
      throw new Error("Reconnecting room requires an active session");
    }
    const normalized = normalizeRoomCode(roomCode);
    if (normalized === "BD-RATE" || normalized === "RATE-LIMIT") {
      throw new RateLimitedError();
    }
    if (
      !isValidRoomCodeFormat(normalized) ||
      normalized === "BD-CLOSED" ||
      normalized === "BD-INVALID" ||
      normalized === "INVALID"
    ) {
      throw new InvalidRoomCodeError();
    }
    return {
      roomCode: normalized,
      roomUrl: `/room/${encodeURIComponent(normalized)}`,
    };
  },
  async createCheckoutSession(token, packId) {
    const current = devSessionFromToken(token);
    if (!current || current.status !== "active") {
      throw new Error("Checkout requires an active session");
    }
    const pack = findTokenPack(packId);
    if (!pack) {
      throw new Error("Invalid token pack");
    }
    const orderId = `dev-order-${pack.id}`;
    return {
      orderId,
      checkoutUrl: `/buy?checkout=return&order_id=${encodeURIComponent(orderId)}`,
    };
  },
  async fetchOrderStatus(token, orderId) {
    const current = devSessionFromToken(token);
    if (!current || current.status !== "active") {
      throw new Error("Order lookup requires an active session");
    }
    const baseTokens = current.user.tokens ?? 0;
    const savedSeconds = current.user.savedSeconds ?? 0;
    const normalized = orderId.trim();

    if (normalized === "dev-order-fail") {
      return {
        orderId: normalized,
        status: "failed",
        tokensAdded: 0,
        tokenBalance: baseTokens,
        savedSeconds,
      };
    }
    if (normalized === "dev-order-cancel") {
      return {
        orderId: normalized,
        status: "cancelled",
        tokensAdded: 0,
        tokenBalance: baseTokens,
        savedSeconds,
      };
    }
    if (normalized === "dev-order-pending") {
      return {
        orderId: normalized,
        status: "pending",
        tokensAdded: 0,
        tokenBalance: baseTokens,
        savedSeconds,
      };
    }

    const packId = normalized.replace(/^dev-order-/, "") as TokenPackId;
    const pack = findTokenPack(packId);
    const tokensAdded = pack?.tokens ?? 3;
    return {
      orderId: normalized,
      status: "paid",
      tokensAdded,
      tokenBalance: baseTokens + tokensAdded,
      savedSeconds,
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
    async updateProfile(token, payload) {
      const response = await fetch(endpoint("me"), {
        method: "PATCH",
        headers: {
          ...bearer(token),
          "content-type": "application/json",
        },
        body: JSON.stringify({
          avatar_key: payload.avatarKey,
          nickname: payload.nickname,
          age: payload.age,
          ...(payload.audioPreferences
            ? {
                audio_preferences: {
                  input_device_id: payload.audioPreferences.inputDeviceId,
                  output_device_id: payload.audioPreferences.outputDeviceId,
                },
              }
            : {}),
        }),
      });
      if (!response.ok) {
        throw new Error(`Profile update failed: ${response.status}`);
      }
      const body: unknown = await response.json();
      const parsedSession = isRecord(body)
        ? parseAuthSession(body.session ?? body)
        : null;
      if (!parsedSession || parsedSession.status !== "active") {
        throw new Error("Profile update returned an invalid session");
      }
      return parsedSession;
    },
    async linkProvider(token, provider) {
      const response = await fetch(endpoint(`me/providers/${provider}/link`), {
        method: "POST",
        headers: bearer(token),
      });
      if (!response.ok) {
        throw new Error(`Link provider failed: ${response.status}`);
      }
      const body: unknown = await response.json();
      const parsedSession = isRecord(body)
        ? parseAuthSession(body.session ?? body)
        : null;
      if (!parsedSession || parsedSession.status !== "active") {
        throw new Error("Link provider returned an invalid session");
      }
      return parsedSession;
    },
    async unlinkProvider(token, provider) {
      const response = await fetch(endpoint(`me/providers/${provider}`), {
        method: "DELETE",
        headers: bearer(token),
      });
      if (response.status === 409) {
        throw new CannotUnlinkLastProviderError();
      }
      if (!response.ok) {
        throw new Error(`Unlink provider failed: ${response.status}`);
      }
      const body: unknown = await response.json();
      const parsedSession = isRecord(body)
        ? parseAuthSession(body.session ?? body)
        : null;
      if (!parsedSession || parsedSession.status !== "active") {
        throw new Error("Unlink provider returned an invalid session");
      }
      return parsedSession;
    },
    async deleteAccount(token) {
      const response = await fetch(endpoint("me"), {
        method: "DELETE",
        headers: bearer(token),
      });
      if (!response.ok && response.status !== 204) {
        throw new Error(`Delete account failed: ${response.status}`);
      }
    },
    async startQueue(token, gameIds) {
      const response = await fetch(endpoint("queue/join"), {
        method: "POST",
        headers: {
          ...bearer(token),
          "content-type": "application/json",
        },
        body: JSON.stringify({ game_ids: gameIds }),
      });
      if (response.status === 402) {
        throw new InsufficientTokensError();
      }
      if (response.status === 429) {
        throw new RateLimitedError();
      }
      if (!response.ok) {
        throw new Error(`Queue join failed: ${response.status}`);
      }
      const body: unknown = await response.json();
      const roomUrl =
        isRecord(body) && typeof (body.roomUrl ?? body.room_url) === "string"
          ? String(body.roomUrl ?? body.room_url)
          : `/room/queue?games=${encodeURIComponent(gameIds.join(","))}`;
      return { roomUrl };
    },
    async reconnectRoom(token, roomCode) {
      const normalized = normalizeRoomCode(roomCode);
      const response = await fetch(endpoint("rooms/reconnect"), {
        method: "POST",
        headers: {
          ...bearer(token),
          "content-type": "application/json",
        },
        body: JSON.stringify({ room_code: normalized }),
      });
      if (response.status === 404 || response.status === 410) {
        throw new InvalidRoomCodeError();
      }
      if (response.status === 429) {
        throw new RateLimitedError();
      }
      if (!response.ok) {
        throw new Error(`Room reconnect failed: ${response.status}`);
      }
      const body: unknown = await response.json();
      const resolvedCode =
        isRecord(body) && typeof (body.roomCode ?? body.room_code) === "string"
          ? normalizeRoomCode(String(body.roomCode ?? body.room_code))
          : normalized;
      const roomUrl =
        isRecord(body) && typeof (body.roomUrl ?? body.room_url) === "string"
          ? String(body.roomUrl ?? body.room_url)
          : `/room/${encodeURIComponent(resolvedCode)}`;
      return { roomCode: resolvedCode, roomUrl };
    },
    async createCheckoutSession(token, packId) {
      const response = await fetch(endpoint("billing/checkout"), {
        method: "POST",
        headers: {
          ...bearer(token),
          "content-type": "application/json",
        },
        body: JSON.stringify({ pack_id: packId }),
      });
      if (!response.ok) {
        throw new Error(`Checkout creation failed: ${response.status}`);
      }
      const body: unknown = await response.json();
      const orderId =
        isRecord(body) && typeof (body.orderId ?? body.order_id) === "string"
          ? String(body.orderId ?? body.order_id)
          : "";
      const checkoutUrl =
        isRecord(body) &&
        typeof (body.checkoutUrl ?? body.checkout_url) === "string"
          ? String(body.checkoutUrl ?? body.checkout_url)
          : "";
      if (!orderId || !checkoutUrl) {
        throw new Error("Checkout creation returned an invalid payload");
      }
      return { orderId, checkoutUrl };
    },
    async fetchOrderStatus(token, orderId) {
      const response = await fetch(
        endpoint(`billing/orders/${encodeURIComponent(orderId)}`),
        { headers: bearer(token) },
      );
      if (!response.ok) {
        throw new Error(`Order status lookup failed: ${response.status}`);
      }
      const body: unknown = await response.json();
      if (!isRecord(body)) {
        throw new Error("Order status lookup returned an invalid payload");
      }
      const rawStatus = body.status;
      const status =
        rawStatus === "paid" ||
        rawStatus === "failed" ||
        rawStatus === "cancelled"
          ? rawStatus
          : "pending";
      return {
        orderId,
        status,
        tokensAdded:
          typeof (body.tokensAdded ?? body.tokens_added) === "number"
            ? Number(body.tokensAdded ?? body.tokens_added)
            : 0,
        tokenBalance:
          typeof (body.tokenBalance ?? body.token_balance) === "number"
            ? Number(body.tokenBalance ?? body.token_balance)
            : 0,
        savedSeconds:
          typeof (body.savedSeconds ?? body.saved_seconds) === "number"
            ? Number(body.savedSeconds ?? body.saved_seconds)
            : 0,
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
