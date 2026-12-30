import type { AuthProvider, AuthSession } from "../../types.ts";
import { isValidRoomCodeFormat, normalizeRoomCode } from "../home/games.ts";
import { findTokenPack } from "../billing/catalog.ts";
import { parseOnboardingPayload } from "../onboarding/schema.ts";
import { parseProfileUpdatePayload } from "../profile/schema.ts";
import {
  CannotUnlinkLastProviderError,
  InsufficientTokensError,
  InvalidRoomCodeError,
  RateLimitedError,
  createAuthClient,
  parseDevOutcome,
  readAuthClientConfig,
  type AuthClient,
  type DevSessionKey,
} from "./client.ts";
import {
  parseAuthErrorParams,
  parseAuthProvider,
  resolvePostAuthDestination,
  resolveRouteGuardRedirect,
} from "./routing.ts";

export const AUTH_SESSION_COOKIE = "boraduo_session";
export const AUTH_LAST_PROVIDER_COOKIE = "boraduo_last_provider";

const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;
const LAST_PROVIDER_MAX_AGE_SECONDS = 60 * 10;
const UNAUTHENTICATED: AuthSession = { status: "unauthenticated" };

export interface CookieSetOptions {
  httpOnly?: boolean;
  sameSite?: "lax" | "strict" | "none";
  path?: string;
  maxAge?: number;
  secure?: boolean;
}

export interface CookieStore {
  get(name: string): { value: string } | undefined;
  set(name: string, value: string, options?: CookieSetOptions): void;
}

export interface AuthEnv {
  PUBLIC_AUTH_ADAPTER?: string;
  API_URL?: string;
  DEV?: boolean;
}

function cookieOptions(url: URL, maxAge: number): CookieSetOptions {
  return {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge,
    secure: url.protocol === "https:",
  };
}

function clearAuthCookie(cookies: CookieStore, name: string, url: URL): void {
  cookies.set(name, "", cookieOptions(url, 0));
}

function redirectResponse(location: string): Response {
  return new Response(null, {
    status: 302,
    headers: { location },
  });
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

function buildErrorRedirect(
  reason: string,
  provider: AuthProvider | null,
): string {
  const params = new URLSearchParams();
  if (provider) {
    params.set("provider", provider);
  }
  params.set("reason", reason);
  return `/auth/error?${params.toString()}`;
}

export async function resolveRequestSession(
  cookies: CookieStore,
  getClient: () => AuthClient,
): Promise<AuthSession> {
  const token = cookies.get(AUTH_SESSION_COOKIE)?.value;
  if (!token) {
    return UNAUTHENTICATED;
  }
  try {
    return await getClient().fetchSession(token);
  } catch {
    return UNAUTHENTICATED;
  }
}

export async function handleSessionMiddleware(params: {
  url: URL;
  cookies: CookieStore;
  locals: { session: AuthSession };
  getClient: () => AuthClient;
  next: () => Promise<Response>;
  redirect: (path: string, status?: 302) => Response;
}): Promise<Response> {
  const session = await resolveRequestSession(params.cookies, params.getClient);
  params.locals.session = session;
  const target = resolveRouteGuardRedirect(session, params.url.pathname);
  if (target) {
    return params.redirect(target, 302);
  }
  return params.next();
}

export function handleAuthStart(params: {
  url: URL;
  cookies: CookieStore;
  env: AuthEnv;
  client?: AuthClient;
}): Response {
  const provider = parseAuthProvider(params.url.searchParams.get("provider"));
  if (!provider) {
    return jsonResponse({ error: "invalid_provider" }, 400);
  }

  const config = readAuthClientConfig(params.env);
  const client = params.client ?? createAuthClient(config);
  const callbackUrl = new URL("/api/auth/callback", params.url.origin);
  const devOutcome =
    config.adapter === "dev"
      ? (parseDevOutcome(params.url.searchParams.get("outcome")) ?? undefined)
      : undefined;

  params.cookies.set(
    AUTH_LAST_PROVIDER_COOKIE,
    provider,
    cookieOptions(params.url, LAST_PROVIDER_MAX_AGE_SECONDS),
  );

  const destination = client.authorizeUrl(provider, callbackUrl, devOutcome);
  return redirectResponse(destination.toString());
}

export async function handleAuthCallback(params: {
  url: URL;
  cookies: CookieStore;
  env: AuthEnv;
  client?: AuthClient;
}): Promise<Response> {
  const fallbackProvider = parseAuthProvider(
    params.cookies.get(AUTH_LAST_PROVIDER_COOKIE)?.value,
  );
  const queryProvider = parseAuthProvider(
    params.url.searchParams.get("provider"),
  );
  const provider = queryProvider ?? fallbackProvider;

  if (
    params.url.searchParams.has("error") ||
    params.url.searchParams.has("reason")
  ) {
    const parsed = parseAuthErrorParams(params.url.searchParams);
    return redirectResponse(
      buildErrorRedirect(parsed.reason, parsed.provider ?? provider),
    );
  }

  const code = params.url.searchParams.get("code");
  if (!code) {
    return redirectResponse(buildErrorRedirect("provider_error", provider));
  }

  const client =
    params.client ?? createAuthClient(readAuthClientConfig(params.env));
  const callbackUrl = new URL("/api/auth/callback", params.url.origin);

  let grant;
  try {
    grant = await client.exchangeCode(code, callbackUrl);
  } catch {
    return redirectResponse(buildErrorRedirect("server_error", provider));
  }

  if (grant.session.status === "unauthenticated") {
    return redirectResponse(buildErrorRedirect("server_error", provider));
  }

  params.cookies.set(
    AUTH_SESSION_COOKIE,
    grant.token,
    cookieOptions(params.url, SESSION_MAX_AGE_SECONDS),
  );
  clearAuthCookie(params.cookies, AUTH_LAST_PROVIDER_COOKIE, params.url);

  return redirectResponse(resolvePostAuthDestination(grant.session));
}

function wantsFormRedirect(request: Request): boolean {
  const contentType = request.headers.get("content-type") ?? "";
  if (
    contentType.includes("application/x-www-form-urlencoded") ||
    contentType.includes("multipart/form-data")
  ) {
    return true;
  }
  const accept = request.headers.get("accept") ?? "";
  return accept.includes("text/html") && !accept.includes("application/json");
}

export async function handleAuthLogout(params: {
  request: Request;
  url: URL;
  cookies: CookieStore;
  env: AuthEnv;
  client?: AuthClient;
}): Promise<Response> {
  const token = params.cookies.get(AUTH_SESSION_COOKIE)?.value;
  if (token) {
    try {
      const client =
        params.client ?? createAuthClient(readAuthClientConfig(params.env));
      await client.logout(token);
    } catch {}
  }

  clearAuthCookie(params.cookies, AUTH_SESSION_COOKIE, params.url);
  clearAuthCookie(params.cookies, AUTH_LAST_PROVIDER_COOKIE, params.url);

  if (wantsFormRedirect(params.request)) {
    return redirectResponse("/");
  }
  return jsonResponse({ ok: true }, 200);
}

type DevSessionInput = DevSessionKey | "unauthenticated";

function parseDevSessionInput(body: unknown): DevSessionInput | null {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return null;
  }
  const record = body as Record<string, unknown>;
  const raw = record.outcome ?? record.status;
  if (raw === "unauthenticated") {
    return "unauthenticated";
  }
  const parsed = parseDevOutcome(raw);
  return parsed && parsed !== "cancelled" ? parsed : null;
}

export async function handleDevSession(params: {
  request: Request;
  url: URL;
  cookies: CookieStore;
  env: AuthEnv;
}): Promise<Response> {
  if (!params.env.DEV) {
    return jsonResponse({ error: "not_found" }, 404);
  }

  let body: unknown;
  try {
    body = await params.request.json();
  } catch {
    return jsonResponse({ error: "invalid_json" }, 400);
  }

  const state = parseDevSessionInput(body);
  if (!state) {
    return jsonResponse({ error: "invalid_session_state" }, 400);
  }

  if (state === "unauthenticated") {
    clearAuthCookie(params.cookies, AUTH_SESSION_COOKIE, params.url);
    return jsonResponse({ session: UNAUTHENTICATED }, 200);
  }

  const token = `dev:${state}`;
  params.cookies.set(
    AUTH_SESSION_COOKIE,
    token,
    cookieOptions(params.url, SESSION_MAX_AGE_SECONDS),
  );
  const session = await createAuthClient({ adapter: "dev" }).fetchSession(
    token,
  );
  return jsonResponse({ session }, 200);
}

export async function handleOnboardingSubmit(params: {
  request: Request;
  url: URL;
  cookies: CookieStore;
  env: AuthEnv;
  client?: AuthClient;
}): Promise<Response> {
  const token = params.cookies.get(AUTH_SESSION_COOKIE)?.value;
  if (!token) {
    return jsonResponse({ error: "unauthenticated" }, 401);
  }

  const client =
    params.client ?? createAuthClient(readAuthClientConfig(params.env));

  let session: AuthSession;
  try {
    session = await client.fetchSession(token);
  } catch {
    return jsonResponse({ error: "onboarding_failed" }, 502);
  }

  if (session.status === "unauthenticated") {
    return jsonResponse({ error: "unauthenticated" }, 401);
  }
  if (session.status === "suspended") {
    return jsonResponse({ error: "account_suspended" }, 403);
  }

  let body: unknown;
  try {
    body = await params.request.json();
  } catch {
    return jsonResponse({ error: "invalid_json" }, 400);
  }

  const parsed = parseOnboardingPayload(body);
  if (!parsed.ok) {
    return jsonResponse(
      { error: "validation_error", fields: parsed.errors },
      400,
    );
  }

  if (session.status === "active") {
    return jsonResponse({ session, tokenBonusGranted: false }, 200);
  }

  try {
    const result = await client.completeOnboarding(token, parsed.data);
    if (result.token) {
      params.cookies.set(
        AUTH_SESSION_COOKIE,
        result.token,
        cookieOptions(params.url, SESSION_MAX_AGE_SECONDS),
      );
    }
    return jsonResponse(
      {
        session: result.session,
        tokenBonusGranted: result.tokenBonusGranted,
      },
      200,
    );
  } catch {
    return jsonResponse({ error: "onboarding_failed" }, 502);
  }
}

type ActiveSessionResult =
  | { ok: true; token: string; client: AuthClient }
  | { ok: false; response: Response };

async function requireActiveSession(params: {
  cookies: CookieStore;
  env: AuthEnv;
  client?: AuthClient;
  upstreamErrorCode: string;
}): Promise<ActiveSessionResult> {
  const token = params.cookies.get(AUTH_SESSION_COOKIE)?.value;
  if (!token) {
    return {
      ok: false,
      response: jsonResponse({ error: "unauthenticated" }, 401),
    };
  }

  const client =
    params.client ?? createAuthClient(readAuthClientConfig(params.env));

  let session: AuthSession;
  try {
    session = await client.fetchSession(token);
  } catch {
    return {
      ok: false,
      response: jsonResponse({ error: params.upstreamErrorCode }, 502),
    };
  }

  if (session.status === "unauthenticated") {
    return {
      ok: false,
      response: jsonResponse({ error: "unauthenticated" }, 401),
    };
  }
  if (session.status === "suspended") {
    return {
      ok: false,
      response: jsonResponse({ error: "account_suspended" }, 403),
    };
  }
  if (session.status === "onboarding_required") {
    return {
      ok: false,
      response: jsonResponse({ error: "onboarding_required" }, 403),
    };
  }

  return { ok: true, token, client };
}

export async function handleProfileUpdate(params: {
  request: Request;
  cookies: CookieStore;
  env: AuthEnv;
  client?: AuthClient;
}): Promise<Response> {
  const auth = await requireActiveSession({
    cookies: params.cookies,
    env: params.env,
    client: params.client,
    upstreamErrorCode: "profile_update_failed",
  });
  if (!auth.ok) {
    return auth.response;
  }

  let body: unknown;
  try {
    body = await params.request.json();
  } catch {
    return jsonResponse({ error: "invalid_json" }, 400);
  }

  const parsed = parseProfileUpdatePayload(body);
  if (!parsed.ok) {
    return jsonResponse(
      { error: "validation_error", fields: parsed.errors },
      400,
    );
  }

  try {
    const session = await auth.client.updateProfile(auth.token, parsed.data);
    return jsonResponse({ session }, 200);
  } catch {
    return jsonResponse({ error: "profile_update_failed" }, 502);
  }
}

export async function handleProfileProviderLink(params: {
  provider: string | undefined;
  cookies: CookieStore;
  env: AuthEnv;
  client?: AuthClient;
}): Promise<Response> {
  const provider = parseAuthProvider(params.provider);
  if (!provider) {
    return jsonResponse({ error: "invalid_provider" }, 400);
  }

  const auth = await requireActiveSession({
    cookies: params.cookies,
    env: params.env,
    client: params.client,
    upstreamErrorCode: "provider_link_failed",
  });
  if (!auth.ok) {
    return auth.response;
  }

  try {
    const session = await auth.client.linkProvider(auth.token, provider);
    return jsonResponse({ session }, 200);
  } catch {
    return jsonResponse({ error: "provider_link_failed" }, 502);
  }
}

export async function handleProfileProviderUnlink(params: {
  provider: string | undefined;
  cookies: CookieStore;
  env: AuthEnv;
  client?: AuthClient;
}): Promise<Response> {
  const provider = parseAuthProvider(params.provider);
  if (!provider) {
    return jsonResponse({ error: "invalid_provider" }, 400);
  }

  const auth = await requireActiveSession({
    cookies: params.cookies,
    env: params.env,
    client: params.client,
    upstreamErrorCode: "provider_unlink_failed",
  });
  if (!auth.ok) {
    return auth.response;
  }

  try {
    const session = await auth.client.unlinkProvider(auth.token, provider);
    return jsonResponse({ session }, 200);
  } catch (error) {
    if (error instanceof CannotUnlinkLastProviderError) {
      return jsonResponse({ error: "cannot_unlink_last_provider" }, 409);
    }
    return jsonResponse({ error: "provider_unlink_failed" }, 502);
  }
}

export async function handleAccountDelete(params: {
  url: URL;
  cookies: CookieStore;
  env: AuthEnv;
  client?: AuthClient;
}): Promise<Response> {
  const auth = await requireActiveSession({
    cookies: params.cookies,
    env: params.env,
    client: params.client,
    upstreamErrorCode: "account_delete_failed",
  });
  if (!auth.ok) {
    return auth.response;
  }

  try {
    await auth.client.deleteAccount(auth.token);
  } catch {
    return jsonResponse({ error: "account_delete_failed" }, 502);
  }

  clearAuthCookie(params.cookies, AUTH_SESSION_COOKIE, params.url);
  clearAuthCookie(params.cookies, AUTH_LAST_PROVIDER_COOKIE, params.url);

  return jsonResponse({ ok: true }, 200);
}

function parseQueueGameIds(body: unknown): string[] | null {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return null;
  }
  const record = body as Record<string, unknown>;
  const raw = record.gameIds ?? record.game_ids;
  if (!Array.isArray(raw)) {
    return null;
  }
  const seen = new Set<string>();
  const gameIds: string[] = [];
  for (const entry of raw) {
    if (typeof entry !== "string") {
      return null;
    }
    const trimmed = entry.trim();
    if (trimmed === "") {
      return null;
    }
    if (!seen.has(trimmed)) {
      seen.add(trimmed);
      gameIds.push(trimmed);
    }
  }
  return gameIds.length > 0 ? gameIds : null;
}

export async function handleQueueJoin(params: {
  request: Request;
  cookies: CookieStore;
  env: AuthEnv;
  client?: AuthClient;
}): Promise<Response> {
  const auth = await requireActiveSession({
    cookies: params.cookies,
    env: params.env,
    client: params.client,
    upstreamErrorCode: "queue_join_failed",
  });
  if (!auth.ok) {
    return auth.response;
  }

  let body: unknown;
  try {
    body = await params.request.json();
  } catch {
    return jsonResponse({ error: "invalid_json" }, 400);
  }

  const gameIds = parseQueueGameIds(body);
  if (!gameIds) {
    return jsonResponse(
      { error: "validation_error", fields: { gameIds: "min_one_game" } },
      400,
    );
  }

  try {
    const result = await auth.client.startQueue(auth.token, gameIds);
    return jsonResponse({ roomUrl: result.roomUrl }, 200);
  } catch (error) {
    if (error instanceof InsufficientTokensError) {
      return jsonResponse({ error: "no_tokens" }, 402);
    }
    if (error instanceof RateLimitedError) {
      return jsonResponse({ error: "rate_limited" }, 429);
    }
    return jsonResponse({ error: "queue_join_failed" }, 502);
  }
}

function parseRoomCode(body: unknown): string | null {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return null;
  }
  const record = body as Record<string, unknown>;
  const raw = record.roomCode ?? record.room_code;
  if (typeof raw !== "string") {
    return null;
  }
  const normalized = normalizeRoomCode(raw);
  return isValidRoomCodeFormat(normalized) ? normalized : null;
}

export async function handleRoomReconnect(params: {
  request: Request;
  cookies: CookieStore;
  env: AuthEnv;
  client?: AuthClient;
}): Promise<Response> {
  const auth = await requireActiveSession({
    cookies: params.cookies,
    env: params.env,
    client: params.client,
    upstreamErrorCode: "room_reconnect_failed",
  });
  if (!auth.ok) {
    return auth.response;
  }

  let body: unknown;
  try {
    body = await params.request.json();
  } catch {
    return jsonResponse({ error: "invalid_json" }, 400);
  }

  const normalized = parseRoomCode(body);
  if (!normalized) {
    return jsonResponse(
      { error: "validation_error", fields: { roomCode: "invalid_room_code" } },
      400,
    );
  }

  try {
    const result = await auth.client.reconnectRoom(auth.token, normalized);
    return jsonResponse(
      { roomCode: result.roomCode, roomUrl: result.roomUrl },
      200,
    );
  } catch (error) {
    if (error instanceof InvalidRoomCodeError) {
      return jsonResponse({ error: "invalid_room_code" }, 404);
    }
    if (error instanceof RateLimitedError) {
      return jsonResponse({ error: "rate_limited" }, 429);
    }
    return jsonResponse({ error: "room_reconnect_failed" }, 502);
  }
}

export async function handleBillingCheckout(params: {
  request: Request;
  cookies: CookieStore;
  env: AuthEnv;
  client?: AuthClient;
}): Promise<Response> {
  const auth = await requireActiveSession({
    cookies: params.cookies,
    env: params.env,
    client: params.client,
    upstreamErrorCode: "checkout_failed",
  });
  if (!auth.ok) {
    return auth.response;
  }

  let body: unknown;
  try {
    body = await params.request.json();
  } catch {
    return jsonResponse({ error: "invalid_json" }, 400);
  }

  const rawPackId =
    typeof body === "object" && body !== null && !Array.isArray(body)
      ? ((body as Record<string, unknown>).packId ??
        (body as Record<string, unknown>).pack_id)
      : null;
  const pack = findTokenPack(rawPackId);
  if (!pack) {
    return jsonResponse({ error: "invalid_pack" }, 400);
  }

  try {
    const result = await auth.client.createCheckoutSession(auth.token, pack.id);
    return jsonResponse(result, 200);
  } catch {
    return jsonResponse({ error: "checkout_failed" }, 502);
  }
}

export async function handleBillingOrderStatus(params: {
  orderId: string;
  cookies: CookieStore;
  env: AuthEnv;
  client?: AuthClient;
}): Promise<Response> {
  const auth = await requireActiveSession({
    cookies: params.cookies,
    env: params.env,
    client: params.client,
    upstreamErrorCode: "order_lookup_failed",
  });
  if (!auth.ok) {
    return auth.response;
  }

  const trimmed = params.orderId.trim();
  if (!trimmed) {
    return jsonResponse({ error: "invalid_order_id" }, 400);
  }

  try {
    const result = await auth.client.fetchOrderStatus(auth.token, trimmed);
    return jsonResponse(result, 200);
  } catch {
    return jsonResponse({ error: "order_lookup_failed" }, 502);
  }
}
