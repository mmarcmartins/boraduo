import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { AuthSession } from "../../types.ts";
import {
  DEV_ONBOARDED_TOKEN,
  createAuthClient,
  resetDevOnboardingState,
  resetDevProfileState,
  type AuthClient,
} from "./client.ts";
import {
  AUTH_LAST_PROVIDER_COOKIE,
  AUTH_SESSION_COOKIE,
  handleAccountDelete,
  handleAuthCallback,
  handleAuthLogout,
  handleAuthStart,
  handleDevSession,
  handleOnboardingSubmit,
  handleProfileProviderLink,
  handleProfileProviderUnlink,
  handleProfileUpdate,
  handleQueueJoin,
  handleRoomReconnect,
  handleSessionMiddleware,
  type CookieSetOptions,
  type CookieStore,
} from "./server.ts";

interface RecordedCookie {
  value: string;
  options: CookieSetOptions | undefined;
}

class MemoryCookies implements CookieStore {
  readonly values = new Map<string, string>();
  readonly sets = new Map<string, RecordedCookie>();

  constructor(initial: Record<string, string> = {}) {
    for (const [key, value] of Object.entries(initial)) {
      this.values.set(key, value);
    }
  }

  get(name: string): { value: string } | undefined {
    const value = this.values.get(name);
    return value === undefined ? undefined : { value };
  }

  set(name: string, value: string, options?: CookieSetOptions): void {
    this.sets.set(name, { value, options });
    if (options?.maxAge === 0) {
      this.values.delete(name);
    } else {
      this.values.set(name, value);
    }
  }
}

const DEV_ENV = { DEV: true, PUBLIC_AUTH_ADAPTER: "dev" };
const PROD_ENV = { DEV: false, API_URL: "https://api.boraduo.com" };

describe("handleSessionMiddleware", () => {
  it("uses zero-round-trip fast-path when no session cookie is present", async () => {
    let clientRequested = false;
    let nextCalled = false;
    const locals: { session: AuthSession } = {
      session: { status: "unauthenticated" },
    };

    const response = await handleSessionMiddleware({
      url: new URL("http://localhost:4402/"),
      cookies: new MemoryCookies(),
      locals,
      getClient: () => {
        clientRequested = true;
        return createAuthClient({ adapter: "dev" });
      },
      next: async () => {
        nextCalled = true;
        return new Response("ok", { status: 200 });
      },
      redirect: (path, status = 302) =>
        new Response(null, { status, headers: { location: path } }),
    });

    assert.equal(clientRequested, false);
    assert.equal(nextCalled, true);
    assert.equal(response.status, 200);
    assert.deepEqual(locals.session, { status: "unauthenticated" });
  });

  it("fails closed to unauthenticated when fetchSession throws", async () => {
    const locals: { session: AuthSession } = {
      session: { status: "unauthenticated" },
    };
    const brokenClient: AuthClient = {
      ...createAuthClient({ adapter: "dev" }),
      async fetchSession() {
        throw new Error("upstream down");
      },
    };

    const response = await handleSessionMiddleware({
      url: new URL("http://localhost:4402/"),
      cookies: new MemoryCookies({ [AUTH_SESSION_COOKIE]: "stale-token" }),
      locals,
      getClient: () => brokenClient,
      next: async () => new Response("ok", { status: 200 }),
      redirect: (path, status = 302) =>
        new Response(null, { status, headers: { location: path } }),
    });

    assert.equal(response.status, 200);
    assert.deepEqual(locals.session, { status: "unauthenticated" });
  });

  it("redirects suspended users to /suspended on protected routes", async () => {
    const protectedPaths = ["/", "/room/demo", "/profile", "/tokens", "/buy"];
    const client = createAuthClient({ adapter: "dev" });

    for (const pathname of protectedPaths) {
      let nextCalled = false;
      const locals: { session: AuthSession } = {
        session: { status: "unauthenticated" },
      };

      const response = await handleSessionMiddleware({
        url: new URL(`http://localhost:4402${pathname}`),
        cookies: new MemoryCookies({
          [AUTH_SESSION_COOKIE]: "dev:suspended",
        }),
        locals,
        getClient: () => client,
        next: async () => {
          nextCalled = true;
          return new Response("ok", { status: 200 });
        },
        redirect: (path, status = 302) =>
          new Response(null, { status, headers: { location: path } }),
      });

      assert.equal(nextCalled, false, `Expected redirect for ${pathname}`);
      assert.equal(response.status, 302);
      assert.equal(response.headers.get("location"), "/suspended");
      assert.equal(locals.session.status, "suspended");
    }
  });

  it("allows suspended users on /suspended and /api/auth/logout", async () => {
    const client = createAuthClient({ adapter: "dev" });
    for (const pathname of ["/suspended", "/api/auth/logout"]) {
      let nextCalled = false;
      const locals: { session: AuthSession } = {
        session: { status: "unauthenticated" },
      };

      const response = await handleSessionMiddleware({
        url: new URL(`http://localhost:4402${pathname}`),
        cookies: new MemoryCookies({
          [AUTH_SESSION_COOKIE]: "dev:suspended_permanent",
        }),
        locals,
        getClient: () => client,
        next: async () => {
          nextCalled = true;
          return new Response("ok", { status: 200 });
        },
        redirect: (path, status = 302) =>
          new Response(null, { status, headers: { location: path } }),
      });

      assert.equal(nextCalled, true);
      assert.equal(response.status, 200);
      assert.equal(locals.session.status, "suspended");
    }
  });

  it("redirects non-suspended users away from /suspended to /", async () => {
    const client = createAuthClient({ adapter: "dev" });
    const locals: { session: AuthSession } = {
      session: { status: "unauthenticated" },
    };

    const response = await handleSessionMiddleware({
      url: new URL("http://localhost:4402/suspended"),
      cookies: new MemoryCookies({ [AUTH_SESSION_COOKIE]: "dev:active" }),
      locals,
      getClient: () => client,
      next: async () => new Response("ok", { status: 200 }),
      redirect: (path, status = 302) =>
        new Response(null, { status, headers: { location: path } }),
    });

    assert.equal(response.status, 302);
    assert.equal(response.headers.get("location"), "/");
    assert.equal(locals.session.status, "active");
  });

  it("redirects onboarding_required users to /onboarding on protected routes and /suspended", async () => {
    const blockedPaths = [
      "/",
      "/room/demo",
      "/profile",
      "/tokens",
      "/buy",
      "/suspended",
    ];
    const client = createAuthClient({ adapter: "dev" });

    for (const pathname of blockedPaths) {
      let nextCalled = false;
      const locals: { session: AuthSession } = {
        session: { status: "unauthenticated" },
      };

      const response = await handleSessionMiddleware({
        url: new URL(`http://localhost:4402${pathname}`),
        cookies: new MemoryCookies({
          [AUTH_SESSION_COOKIE]: "dev:onboarding_required",
        }),
        locals,
        getClient: () => client,
        next: async () => {
          nextCalled = true;
          return new Response("ok", { status: 200 });
        },
        redirect: (path, status = 302) =>
          new Response(null, { status, headers: { location: path } }),
      });

      assert.equal(nextCalled, false, `Expected redirect for ${pathname}`);
      assert.equal(response.status, 302);
      assert.equal(response.headers.get("location"), "/onboarding");
      assert.equal(locals.session.status, "onboarding_required");
    }
  });

  it("allows onboarding_required users on /onboarding, /api/onboarding, and /api/auth/logout", async () => {
    const allowedPaths = ["/onboarding", "/api/onboarding", "/api/auth/logout"];
    const client = createAuthClient({ adapter: "dev" });

    for (const pathname of allowedPaths) {
      let nextCalled = false;
      const locals: { session: AuthSession } = {
        session: { status: "unauthenticated" },
      };

      const response = await handleSessionMiddleware({
        url: new URL(`http://localhost:4402${pathname}`),
        cookies: new MemoryCookies({
          [AUTH_SESSION_COOKIE]: "dev:onboarding_required",
        }),
        locals,
        getClient: () => client,
        next: async () => {
          nextCalled = true;
          return new Response("ok", { status: 200 });
        },
        redirect: (path, status = 302) =>
          new Response(null, { status, headers: { location: path } }),
      });

      assert.equal(nextCalled, true, `Expected allow for ${pathname}`);
      assert.equal(response.status, 200);
      assert.equal(locals.session.status, "onboarding_required");
    }
  });

  it("redirects active and unauthenticated users from /onboarding to /", async () => {
    const client = createAuthClient({ adapter: "dev" });
    const cases: Array<{ cookies: MemoryCookies; expectedStatus: AuthSession["status"] }> = [
      {
        cookies: new MemoryCookies({ [AUTH_SESSION_COOKIE]: "dev:active" }),
        expectedStatus: "active",
      },
      {
        cookies: new MemoryCookies(),
        expectedStatus: "unauthenticated",
      },
    ];

    for (const { cookies, expectedStatus } of cases) {
      let nextCalled = false;
      const locals: { session: AuthSession } = {
        session: { status: "unauthenticated" },
      };

      const response = await handleSessionMiddleware({
        url: new URL("http://localhost:4402/onboarding"),
        cookies,
        locals,
        getClient: () => client,
        next: async () => {
          nextCalled = true;
          return new Response("ok", { status: 200 });
        },
        redirect: (path, status = 302) =>
          new Response(null, { status, headers: { location: path } }),
      });

      assert.equal(nextCalled, false);
      assert.equal(response.status, 302);
      assert.equal(response.headers.get("location"), "/");
      assert.equal(locals.session.status, expectedStatus);
    }
  });

  it("redirects suspended users from /onboarding to /suspended", async () => {
    const client = createAuthClient({ adapter: "dev" });
    let nextCalled = false;
    const locals: { session: AuthSession } = {
      session: { status: "unauthenticated" },
    };

    const response = await handleSessionMiddleware({
      url: new URL("http://localhost:4402/onboarding"),
      cookies: new MemoryCookies({ [AUTH_SESSION_COOKIE]: "dev:suspended" }),
      locals,
      getClient: () => client,
      next: async () => {
        nextCalled = true;
        return new Response("ok", { status: 200 });
      },
      redirect: (path, status = 302) =>
        new Response(null, { status, headers: { location: path } }),
    });

    assert.equal(nextCalled, false);
    assert.equal(response.status, 302);
    assert.equal(response.headers.get("location"), "/suspended");
    assert.equal(locals.session.status, "suspended");
  });

  it("redirects unauthenticated users from /profile to /", async () => {
    const client = createAuthClient({ adapter: "dev" });
    let nextCalled = false;
    const locals: { session: AuthSession } = {
      session: { status: "unauthenticated" },
    };

    const response = await handleSessionMiddleware({
      url: new URL("http://localhost:4402/profile"),
      cookies: new MemoryCookies(),
      locals,
      getClient: () => client,
      next: async () => {
        nextCalled = true;
        return new Response("ok", { status: 200 });
      },
      redirect: (path, status = 302) =>
        new Response(null, { status, headers: { location: path } }),
    });

    assert.equal(nextCalled, false);
    assert.equal(response.status, 302);
    assert.equal(response.headers.get("location"), "/");
    assert.equal(locals.session.status, "unauthenticated");
  });
});

describe("handleAuthStart", () => {
  it("returns 400 when provider is missing or invalid", () => {
    const cookies = new MemoryCookies();
    const response = handleAuthStart({
      url: new URL("http://localhost:4402/api/auth/start?provider=github"),
      cookies,
      env: DEV_ENV,
    });

    assert.equal(response.status, 400);
    assert.equal(cookies.sets.has(AUTH_LAST_PROVIDER_COOKIE), false);
  });

  it("sets HttpOnly last-provider cookie and redirects in dev mode", () => {
    const cookies = new MemoryCookies();
    const response = handleAuthStart({
      url: new URL(
        "http://localhost:4402/api/auth/start?provider=steam&outcome=cancelled",
      ),
      cookies,
      env: DEV_ENV,
    });

    assert.equal(response.status, 302);
    assert.equal(
      response.headers.get("location"),
      "http://localhost:4402/api/auth/callback?provider=steam&error=access_denied",
    );
    const cookie = cookies.sets.get(AUTH_LAST_PROVIDER_COOKIE);
    assert.ok(cookie);
    assert.equal(cookie.value, "steam");
    assert.equal(cookie.options?.httpOnly, true);
    assert.equal(cookie.options?.sameSite, "lax");
    assert.equal(cookie.options?.path, "/");
    assert.equal(cookie.options?.maxAge, 600);
    assert.equal(cookie.options?.secure, false);
  });

  it("redirects to backend OAuth URL with secure cookie on HTTPS in prod", () => {
    const cookies = new MemoryCookies();
    const response = handleAuthStart({
      url: new URL("https://boraduo.com/api/auth/start?provider=discord"),
      cookies,
      env: PROD_ENV,
    });

    assert.equal(response.status, 302);
    assert.equal(
      response.headers.get("location"),
      "https://api.boraduo.com/auth/discord?redirect_uri=https%3A%2F%2Fboraduo.com%2Fapi%2Fauth%2Fcallback",
    );
    assert.equal(cookies.sets.get(AUTH_LAST_PROVIDER_COOKIE)?.options?.secure, true);
  });
});

describe("handleAuthCallback", () => {
  it("redirects cancelled OAuth to /auth/error using fallback provider cookie", async () => {
    const cookies = new MemoryCookies({
      [AUTH_LAST_PROVIDER_COOKIE]: "discord",
    });
    const response = await handleAuthCallback({
      url: new URL("http://localhost:4402/api/auth/callback?error=access_denied"),
      cookies,
      env: DEV_ENV,
    });

    assert.equal(response.status, 302);
    assert.equal(
      response.headers.get("location"),
      "/auth/error?provider=discord&reason=cancelled",
    );
  });

  it("redirects to /auth/error when code is missing or exchange fails", async () => {
    const missingCode = await handleAuthCallback({
      url: new URL("http://localhost:4402/api/auth/callback?provider=steam"),
      cookies: new MemoryCookies(),
      env: DEV_ENV,
    });
    assert.equal(missingCode.status, 302);
    assert.equal(
      missingCode.headers.get("location"),
      "/auth/error?provider=steam&reason=provider_error",
    );

    const badCode = await handleAuthCallback({
      url: new URL(
        "http://localhost:4402/api/auth/callback?provider=steam&code=bad",
      ),
      cookies: new MemoryCookies(),
      env: DEV_ENV,
    });
    assert.equal(badCode.status, 302);
    assert.equal(
      badCode.headers.get("location"),
      "/auth/error?provider=steam&reason=server_error",
    );
  });

  it("sets HttpOnly session cookie and redirects by session status", async () => {
    const cases: Array<[string, string]> = [
      ["dev:active", "/"],
      ["dev:onboarding_required", "/onboarding"],
      ["dev:suspended", "/suspended"],
      ["dev:suspended_permanent", "/suspended"],
    ];

    for (const [code, expectedDestination] of cases) {
      const cookies = new MemoryCookies({
        [AUTH_LAST_PROVIDER_COOKIE]: "steam",
      });
      const response = await handleAuthCallback({
        url: new URL(
          `http://localhost:4402/api/auth/callback?provider=steam&code=${encodeURIComponent(code)}`,
        ),
        cookies,
        env: DEV_ENV,
      });

      assert.equal(response.status, 302);
      assert.equal(response.headers.get("location"), expectedDestination);
      const sessionCookie = cookies.sets.get(AUTH_SESSION_COOKIE);
      assert.ok(sessionCookie);
      assert.equal(sessionCookie.value, code);
      assert.equal(sessionCookie.options?.httpOnly, true);
      assert.equal(sessionCookie.options?.sameSite, "lax");
      assert.equal(sessionCookie.options?.path, "/");
      assert.equal(
        cookies.sets.get(AUTH_LAST_PROVIDER_COOKIE)?.options?.maxAge,
        0,
      );
    }
  });
});

describe("handleAuthLogout", () => {
  it("calls backend logout, clears auth cookies with Max-Age=0, and returns JSON", async () => {
    let loggedOutToken: string | null = null;
    const cookies = new MemoryCookies({
      [AUTH_SESSION_COOKIE]: "token-123",
      [AUTH_LAST_PROVIDER_COOKIE]: "steam",
    });
    const client: AuthClient = {
      ...createAuthClient({ adapter: "dev" }),
      async logout(token) {
        loggedOutToken = token;
      },
    };

    const response = await handleAuthLogout({
      request: new Request("http://localhost:4402/api/auth/logout", {
        method: "POST",
      }),
      url: new URL("http://localhost:4402/api/auth/logout"),
      cookies,
      env: DEV_ENV,
      client,
    });

    assert.equal(loggedOutToken, "token-123");
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { ok: true });
    assert.equal(cookies.sets.get(AUTH_SESSION_COOKIE)?.options?.maxAge, 0);
    assert.equal(
      cookies.sets.get(AUTH_LAST_PROVIDER_COOKIE)?.options?.maxAge,
      0,
    );
  });

  it("redirects to / on form submissions even if upstream logout throws", async () => {
    const cookies = new MemoryCookies({
      [AUTH_SESSION_COOKIE]: "token-123",
    });
    const failingClient: AuthClient = {
      ...createAuthClient({ adapter: "dev" }),
      async logout() {
        throw new Error("network error");
      },
    };

    const response = await handleAuthLogout({
      request: new Request("http://localhost:4402/api/auth/logout", {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded" },
      }),
      url: new URL("http://localhost:4402/api/auth/logout"),
      cookies,
      env: DEV_ENV,
      client: failingClient,
    });

    assert.equal(response.status, 302);
    assert.equal(response.headers.get("location"), "/");
    assert.equal(cookies.sets.get(AUTH_SESSION_COOKIE)?.options?.maxAge, 0);
  });
});

describe("handleDevSession", () => {
  it("returns 404 outside DEV mode", async () => {
    const response = await handleDevSession({
      request: new Request("https://boraduo.com/api/auth/dev-session", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ outcome: "active" }),
      }),
      url: new URL("https://boraduo.com/api/auth/dev-session"),
      cookies: new MemoryCookies(),
      env: PROD_ENV,
    });

    assert.equal(response.status, 404);
  });

  it("sets and clears dev session cookies for all valid states", async () => {
    const url = new URL("http://localhost:4402/api/auth/dev-session");
    for (const payload of [
      { outcome: "onboarding_required" },
      { status: "active" },
      { outcome: "active_zero" },
      { outcome: "active_saved" },
      { outcome: "suspended" },
      { status: "suspended_permanent" },
    ]) {
      const cookies = new MemoryCookies();
      const response = await handleDevSession({
        request: new Request(url, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(payload),
        }),
        url,
        cookies,
        env: DEV_ENV,
      });

      assert.equal(response.status, 200);
      const state = payload.outcome ?? payload.status;
      assert.equal(cookies.sets.get(AUTH_SESSION_COOKIE)?.value, `dev:${state}`);
    }

    const cookies = new MemoryCookies({
      [AUTH_SESSION_COOKIE]: "dev:suspended",
    });
    const cleared = await handleDevSession({
      request: new Request(url, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ status: "unauthenticated" }),
      }),
      url,
      cookies,
      env: DEV_ENV,
    });

    assert.equal(cleared.status, 200);
    assert.equal(cookies.sets.get(AUTH_SESSION_COOKIE)?.options?.maxAge, 0);
  });

  it("returns 400 on invalid JSON or unknown state", async () => {
    const url = new URL("http://localhost:4402/api/auth/dev-session");
    const badJson = await handleDevSession({
      request: new Request(url, { method: "POST", body: "not-json" }),
      url,
      cookies: new MemoryCookies(),
      env: DEV_ENV,
    });
    assert.equal(badJson.status, 400);

    const badState = await handleDevSession({
      request: new Request(url, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ outcome: "cancelled" }),
      }),
      url,
      cookies: new MemoryCookies(),
      env: DEV_ENV,
    });
    assert.equal(badState.status, 400);
  });
});

describe("handleOnboardingSubmit", () => {
  const onboardingUrl = new URL("http://localhost:4402/api/onboarding");
  const validPayload = {
    avatarKey: "neutral_01",
    nickname: "PlayerOne",
    age: 22,
    discord: "player.one",
  };

  it("returns 401 when unauthenticated (missing or invalid session cookie)", async () => {
    const missingCookie = await handleOnboardingSubmit({
      request: new Request(onboardingUrl, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(validPayload),
      }),
      url: onboardingUrl,
      cookies: new MemoryCookies(),
      env: DEV_ENV,
    });
    assert.equal(missingCookie.status, 401);
    assert.deepEqual(await missingCookie.json(), { error: "unauthenticated" });

    const invalidToken = await handleOnboardingSubmit({
      request: new Request(onboardingUrl, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(validPayload),
      }),
      url: onboardingUrl,
      cookies: new MemoryCookies({ [AUTH_SESSION_COOKIE]: "unknown-token" }),
      env: DEV_ENV,
    });
    assert.equal(invalidToken.status, 401);
    assert.deepEqual(await invalidToken.json(), { error: "unauthenticated" });
  });

  it("returns 403 when the account is suspended", async () => {
    const response = await handleOnboardingSubmit({
      request: new Request(onboardingUrl, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(validPayload),
      }),
      url: onboardingUrl,
      cookies: new MemoryCookies({ [AUTH_SESSION_COOKIE]: "dev:suspended" }),
      env: DEV_ENV,
    });

    assert.equal(response.status, 403);
    assert.deepEqual(await response.json(), { error: "account_suspended" });
  });

  it("returns 400 on malformed JSON", async () => {
    const response = await handleOnboardingSubmit({
      request: new Request(onboardingUrl, {
        method: "POST",
        body: "{bad-json",
      }),
      url: onboardingUrl,
      cookies: new MemoryCookies({
        [AUTH_SESSION_COOKIE]: "dev:onboarding_required",
      }),
      env: DEV_ENV,
    });

    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), { error: "invalid_json" });
  });

  it("returns 400 with field errors on invalid payload (age 12, short nickname)", async () => {
    const response = await handleOnboardingSubmit({
      request: new Request(onboardingUrl, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          avatarKey: "initials",
          nickname: "A",
          age: 12,
        }),
      }),
      url: onboardingUrl,
      cookies: new MemoryCookies({
        [AUTH_SESSION_COOKIE]: "dev:onboarding_required",
      }),
      env: DEV_ENV,
    });

    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), {
      error: "validation_error",
      fields: {
        nickname: "nickname_too_short",
        age: "age_too_young",
      },
    });
  });

  it("completes onboarding, updates session cookie to DEV_ONBOARDED_TOKEN, grants 1 token, and is idempotent on retry", async () => {
    resetDevOnboardingState();
    const cookies = new MemoryCookies({
      [AUTH_SESSION_COOKIE]: "dev:onboarding_required",
    });

    const first = await handleOnboardingSubmit({
      request: new Request(onboardingUrl, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(validPayload),
      }),
      url: onboardingUrl,
      cookies,
      env: DEV_ENV,
    });

    assert.equal(first.status, 200);
    const firstBody = (await first.json()) as {
      session: AuthSession;
      tokenBonusGranted: boolean;
    };
    assert.equal(firstBody.tokenBonusGranted, true);
    if (firstBody.session.status !== "active") {
      throw new Error(`Expected active session, got ${firstBody.session.status}`);
    }
    assert.equal(firstBody.session.user.tokens, 1);
    assert.equal(firstBody.session.user.name, "PlayerOne");
    assert.equal(firstBody.session.user.avatarKey, "neutral_01");

    const updatedCookie = cookies.sets.get(AUTH_SESSION_COOKIE);
    assert.ok(updatedCookie);
    assert.equal(updatedCookie.value, DEV_ONBOARDED_TOKEN);
    assert.equal(updatedCookie.options?.httpOnly, true);
    assert.equal(updatedCookie.options?.sameSite, "lax");
    assert.equal(updatedCookie.options?.path, "/");

    const retry = await handleOnboardingSubmit({
      request: new Request(onboardingUrl, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(validPayload),
      }),
      url: onboardingUrl,
      cookies,
      env: DEV_ENV,
    });

    assert.equal(retry.status, 200);
    const retryBody = (await retry.json()) as {
      session: AuthSession;
      tokenBonusGranted: boolean;
    };
    assert.equal(retryBody.tokenBonusGranted, false);
    if (retryBody.session.status !== "active") {
      throw new Error(`Expected active session, got ${retryBody.session.status}`);
    }
    assert.equal(retryBody.session.user.tokens, 1);
  });

  it("returns 502 on upstream failure without clearing the session cookie", async () => {
    const cookies = new MemoryCookies({
      [AUTH_SESSION_COOKIE]: "dev:onboarding_required",
    });
    const failingClient: AuthClient = {
      ...createAuthClient({ adapter: "dev" }),
      async completeOnboarding() {
        throw new Error("upstream unavailable");
      },
    };

    const response = await handleOnboardingSubmit({
      request: new Request(onboardingUrl, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(validPayload),
      }),
      url: onboardingUrl,
      cookies,
      env: DEV_ENV,
      client: failingClient,
    });

    assert.equal(response.status, 502);
    assert.deepEqual(await response.json(), { error: "onboarding_failed" });
    assert.equal(cookies.get(AUTH_SESSION_COOKIE)?.value, "dev:onboarding_required");
    assert.equal(cookies.sets.has(AUTH_SESSION_COOKIE), false);
  });
});

describe("handleProfileUpdate", () => {
  const profileUrl = new URL("http://localhost:4402/api/profile");
  const validPayload = {
    avatarKey: "neutral_01",
    nickname: "UpdatedDuo",
    age: 25,
    discord: "updated.duo",
    steam: "updated_steam",
    audioInputId: "mic-1",
    audioOutputId: "spk-1",
  };

  it("returns 401 when unauthenticated (missing or invalid session cookie)", async () => {
    const missingCookie = await handleProfileUpdate({
      request: new Request(profileUrl, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(validPayload),
      }),
      cookies: new MemoryCookies(),
      env: DEV_ENV,
    });
    assert.equal(missingCookie.status, 401);
    assert.deepEqual(await missingCookie.json(), { error: "unauthenticated" });

    const invalidToken = await handleProfileUpdate({
      request: new Request(profileUrl, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(validPayload),
      }),
      cookies: new MemoryCookies({ [AUTH_SESSION_COOKIE]: "unknown-token" }),
      env: DEV_ENV,
    });
    assert.equal(invalidToken.status, 401);
    assert.deepEqual(await invalidToken.json(), { error: "unauthenticated" });
  });

  it("returns 403 for suspended or onboarding_required sessions", async () => {
    const suspended = await handleProfileUpdate({
      request: new Request(profileUrl, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(validPayload),
      }),
      cookies: new MemoryCookies({ [AUTH_SESSION_COOKIE]: "dev:suspended" }),
      env: DEV_ENV,
    });
    assert.equal(suspended.status, 403);
    assert.deepEqual(await suspended.json(), { error: "account_suspended" });

    const onboarding = await handleProfileUpdate({
      request: new Request(profileUrl, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(validPayload),
      }),
      cookies: new MemoryCookies({
        [AUTH_SESSION_COOKIE]: "dev:onboarding_required",
      }),
      env: DEV_ENV,
    });
    assert.equal(onboarding.status, 403);
    assert.deepEqual(await onboarding.json(), { error: "onboarding_required" });
  });

  it("returns 400 on malformed JSON", async () => {
    const response = await handleProfileUpdate({
      request: new Request(profileUrl, {
        method: "PATCH",
        body: "{not-json",
      }),
      cookies: new MemoryCookies({ [AUTH_SESSION_COOKIE]: "dev:active" }),
      env: DEV_ENV,
    });

    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), { error: "invalid_json" });
  });

  it("returns 400 with field errors on invalid payload", async () => {
    const response = await handleProfileUpdate({
      request: new Request(profileUrl, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          avatarKey: "initials",
          nickname: "YoungUser",
          age: 12,
        }),
      }),
      cookies: new MemoryCookies({ [AUTH_SESSION_COOKIE]: "dev:active" }),
      env: DEV_ENV,
    });

    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), {
      error: "validation_error",
      fields: {
        age: "age_too_young",
      },
    });
  });

  it("updates and persists profile on the dev adapter", async () => {
    resetDevProfileState();
    const response = await handleProfileUpdate({
      request: new Request(profileUrl, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(validPayload),
      }),
      cookies: new MemoryCookies({ [AUTH_SESSION_COOKIE]: "dev:active" }),
      env: DEV_ENV,
    });

    assert.equal(response.status, 200);
    const body = (await response.json()) as { session: AuthSession };
    if (body.session.status !== "active") {
      throw new Error(`Expected active session, got ${body.session.status}`);
    }
    assert.equal(body.session.user.name, "UpdatedDuo");
    assert.equal(body.session.user.avatarKey, "neutral_01");
    assert.equal(body.session.user.age, 25);
    assert.deepEqual(body.session.user.audioPreferences, {
      inputDeviceId: "mic-1",
      outputDeviceId: "spk-1",
    });

    const fetched = await createAuthClient({ adapter: "dev" }).fetchSession(
      "dev:active",
    );
    assert.deepEqual(fetched, body.session);
    resetDevProfileState();
  });

  it("returns 502 on upstream updateProfile failure", async () => {
    const failingClient: AuthClient = {
      ...createAuthClient({ adapter: "dev" }),
      async updateProfile() {
        throw new Error("upstream down");
      },
    };

    const response = await handleProfileUpdate({
      request: new Request(profileUrl, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(validPayload),
      }),
      cookies: new MemoryCookies({ [AUTH_SESSION_COOKIE]: "dev:active" }),
      env: DEV_ENV,
      client: failingClient,
    });

    assert.equal(response.status, 502);
    assert.deepEqual(await response.json(), { error: "profile_update_failed" });
  });
});

describe("handleProfileProviderUnlink", () => {
  it("returns 400 when provider is invalid or missing", async () => {
    const invalid = await handleProfileProviderUnlink({
      provider: "github",
      cookies: new MemoryCookies({ [AUTH_SESSION_COOKIE]: "dev:active" }),
      env: DEV_ENV,
    });
    assert.equal(invalid.status, 400);
    assert.deepEqual(await invalid.json(), { error: "invalid_provider" });

    const missing = await handleProfileProviderUnlink({
      provider: undefined,
      cookies: new MemoryCookies({ [AUTH_SESSION_COOKIE]: "dev:active" }),
      env: DEV_ENV,
    });
    assert.equal(missing.status, 400);
    assert.deepEqual(await missing.json(), { error: "invalid_provider" });
  });

  it("unlinks a secondary provider and returns 409 when unlinking the last remaining provider", async () => {
    resetDevProfileState();
    const cookies = new MemoryCookies({ [AUTH_SESSION_COOKIE]: "dev:active" });

    const unlinked = await handleProfileProviderUnlink({
      provider: "steam",
      cookies,
      env: DEV_ENV,
    });
    assert.equal(unlinked.status, 200);
    const body = (await unlinked.json()) as { session: AuthSession };
    if (body.session.status !== "active") {
      throw new Error(`Expected active session, got ${body.session.status}`);
    }
    const steamAccount = body.session.user.linkedAccounts?.find(
      (account) => account.provider === "steam",
    );
    const discordAccount = body.session.user.linkedAccounts?.find(
      (account) => account.provider === "discord",
    );
    assert.equal(steamAccount?.connected, false);
    assert.equal(discordAccount?.connected, true);

    const lastRemaining = await handleProfileProviderUnlink({
      provider: "discord",
      cookies,
      env: DEV_ENV,
    });
    assert.equal(lastRemaining.status, 409);
    assert.deepEqual(await lastRemaining.json(), {
      error: "cannot_unlink_last_provider",
    });

    resetDevProfileState();
  });

  it("returns 502 on unexpected upstream unlink error", async () => {
    const failingClient: AuthClient = {
      ...createAuthClient({ adapter: "dev" }),
      async unlinkProvider() {
        throw new Error("upstream down");
      },
    };

    const response = await handleProfileProviderUnlink({
      provider: "discord",
      cookies: new MemoryCookies({ [AUTH_SESSION_COOKIE]: "dev:active" }),
      env: DEV_ENV,
      client: failingClient,
    });

    assert.equal(response.status, 502);
    assert.deepEqual(await response.json(), {
      error: "provider_unlink_failed",
    });
  });
});

describe("handleProfileProviderLink", () => {
  it("returns 400 when provider is invalid", async () => {
    const response = await handleProfileProviderLink({
      provider: "google",
      cookies: new MemoryCookies({ [AUTH_SESSION_COOKIE]: "dev:active" }),
      env: DEV_ENV,
    });

    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), { error: "invalid_provider" });
  });

  it("links a provider and returns the updated active session", async () => {
    resetDevProfileState();
    const cookies = new MemoryCookies({ [AUTH_SESSION_COOKIE]: "dev:active" });

    await handleProfileProviderUnlink({
      provider: "steam",
      cookies,
      env: DEV_ENV,
    });

    const linked = await handleProfileProviderLink({
      provider: "steam",
      cookies,
      env: DEV_ENV,
    });
    assert.equal(linked.status, 200);
    const body = (await linked.json()) as { session: AuthSession };
    if (body.session.status !== "active") {
      throw new Error(`Expected active session, got ${body.session.status}`);
    }
    const steamAccount = body.session.user.linkedAccounts?.find(
      (account) => account.provider === "steam",
    );
    assert.equal(steamAccount?.connected, true);

    resetDevProfileState();
  });

  it("returns 502 on upstream link error", async () => {
    const failingClient: AuthClient = {
      ...createAuthClient({ adapter: "dev" }),
      async linkProvider() {
        throw new Error("upstream down");
      },
    };

    const response = await handleProfileProviderLink({
      provider: "discord",
      cookies: new MemoryCookies({ [AUTH_SESSION_COOKIE]: "dev:active" }),
      env: DEV_ENV,
      client: failingClient,
    });

    assert.equal(response.status, 502);
    assert.deepEqual(await response.json(), { error: "provider_link_failed" });
  });
});

describe("handleAccountDelete", () => {
  const profileUrl = new URL("http://localhost:4402/api/profile");

  it("returns 401 when unauthenticated", async () => {
    const response = await handleAccountDelete({
      url: profileUrl,
      cookies: new MemoryCookies(),
      env: DEV_ENV,
    });

    assert.equal(response.status, 401);
    assert.deepEqual(await response.json(), { error: "unauthenticated" });
  });

  it("deletes account and clears auth cookies with Max-Age=0", async () => {
    resetDevProfileState();
    const cookies = new MemoryCookies({
      [AUTH_SESSION_COOKIE]: "dev:active",
      [AUTH_LAST_PROVIDER_COOKIE]: "discord",
    });

    const response = await handleAccountDelete({
      url: profileUrl,
      cookies,
      env: DEV_ENV,
    });

    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { ok: true });
    assert.equal(cookies.sets.get(AUTH_SESSION_COOKIE)?.options?.maxAge, 0);
    assert.equal(
      cookies.sets.get(AUTH_LAST_PROVIDER_COOKIE)?.options?.maxAge,
      0,
    );
  });

  it("returns 502 on upstream failure without clearing auth cookies", async () => {
    const cookies = new MemoryCookies({
      [AUTH_SESSION_COOKIE]: "dev:active",
      [AUTH_LAST_PROVIDER_COOKIE]: "discord",
    });
    const failingClient: AuthClient = {
      ...createAuthClient({ adapter: "dev" }),
      async deleteAccount() {
        throw new Error("upstream down");
      },
    };

    const response = await handleAccountDelete({
      url: profileUrl,
      cookies,
      env: DEV_ENV,
      client: failingClient,
    });

    assert.equal(response.status, 502);
    assert.deepEqual(await response.json(), { error: "account_delete_failed" });
    assert.equal(cookies.get(AUTH_SESSION_COOKIE)?.value, "dev:active");
    assert.equal(cookies.get(AUTH_LAST_PROVIDER_COOKIE)?.value, "discord");
    assert.equal(cookies.sets.has(AUTH_SESSION_COOKIE), false);
    assert.equal(cookies.sets.has(AUTH_LAST_PROVIDER_COOKIE), false);
  });
});

describe("handleQueueJoin", () => {
  const queueUrl = new URL("http://localhost:4402/api/queue/join");

  it("returns 401 when unauthenticated (missing or invalid session cookie)", async () => {
    const missingCookie = await handleQueueJoin({
      request: new Request(queueUrl, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ gameIds: ["valorant"] }),
      }),
      cookies: new MemoryCookies(),
      env: DEV_ENV,
    });
    assert.equal(missingCookie.status, 401);
    assert.deepEqual(await missingCookie.json(), { error: "unauthenticated" });

    const invalidToken = await handleQueueJoin({
      request: new Request(queueUrl, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ gameIds: ["valorant"] }),
      }),
      cookies: new MemoryCookies({ [AUTH_SESSION_COOKIE]: "unknown-token" }),
      env: DEV_ENV,
    });
    assert.equal(invalidToken.status, 401);
    assert.deepEqual(await invalidToken.json(), { error: "unauthenticated" });
  });

  it("returns 403 for suspended or onboarding_required sessions", async () => {
    const suspended = await handleQueueJoin({
      request: new Request(queueUrl, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ gameIds: ["valorant"] }),
      }),
      cookies: new MemoryCookies({ [AUTH_SESSION_COOKIE]: "dev:suspended" }),
      env: DEV_ENV,
    });
    assert.equal(suspended.status, 403);
    assert.deepEqual(await suspended.json(), { error: "account_suspended" });

    const onboarding = await handleQueueJoin({
      request: new Request(queueUrl, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ gameIds: ["valorant"] }),
      }),
      cookies: new MemoryCookies({
        [AUTH_SESSION_COOKIE]: "dev:onboarding_required",
      }),
      env: DEV_ENV,
    });
    assert.equal(onboarding.status, 403);
    assert.deepEqual(await onboarding.json(), { error: "onboarding_required" });
  });

  it("returns 400 on malformed JSON", async () => {
    const response = await handleQueueJoin({
      request: new Request(queueUrl, {
        method: "POST",
        body: "{bad-json",
      }),
      cookies: new MemoryCookies({ [AUTH_SESSION_COOKIE]: "dev:active" }),
      env: DEV_ENV,
    });

    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), { error: "invalid_json" });
  });

  it("returns 400 on empty or invalid gameIds", async () => {
    for (const payload of [
      { gameIds: [] },
      { gameIds: ["   "] },
      { gameIds: ["valorant", ""] },
      { gameIds: [123] },
      {},
    ]) {
      const response = await handleQueueJoin({
        request: new Request(queueUrl, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(payload),
        }),
        cookies: new MemoryCookies({ [AUTH_SESSION_COOKIE]: "dev:active" }),
        env: DEV_ENV,
      });

      assert.equal(response.status, 400);
      assert.deepEqual(await response.json(), {
        error: "validation_error",
        fields: { gameIds: "min_one_game" },
      });
    }
  });

  it("returns 402 no_tokens on dev:active_zero", async () => {
    const response = await handleQueueJoin({
      request: new Request(queueUrl, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ gameIds: ["valorant"] }),
      }),
      cookies: new MemoryCookies({ [AUTH_SESSION_COOKIE]: "dev:active_zero" }),
      env: DEV_ENV,
    });

    assert.equal(response.status, 402);
    assert.deepEqual(await response.json(), { error: "no_tokens" });
  });

  it("returns 429 rate_limited on rate-limit-test", async () => {
    const response = await handleQueueJoin({
      request: new Request(queueUrl, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ gameIds: ["rate-limit-test"] }),
      }),
      cookies: new MemoryCookies({ [AUTH_SESSION_COOKIE]: "dev:active" }),
      env: DEV_ENV,
    });

    assert.equal(response.status, 429);
    assert.deepEqual(await response.json(), { error: "rate_limited" });
  });

  it("returns 200 with roomUrl on dev:active_saved and trims/deduplicates gameIds", async () => {
    const response = await handleQueueJoin({
      request: new Request(queueUrl, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          game_ids: [" valorant ", "cs2", "valorant"],
        }),
      }),
      cookies: new MemoryCookies({ [AUTH_SESSION_COOKIE]: "dev:active_saved" }),
      env: DEV_ENV,
    });

    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {
      roomUrl: "/room/queue?games=valorant%2Ccs2",
    });
  });

  it("returns 502 on upstream failure", async () => {
    const failingClient: AuthClient = {
      ...createAuthClient({ adapter: "dev" }),
      async startQueue() {
        throw new Error("upstream down");
      },
    };

    const response = await handleQueueJoin({
      request: new Request(queueUrl, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ gameIds: ["valorant"] }),
      }),
      cookies: new MemoryCookies({ [AUTH_SESSION_COOKIE]: "dev:active" }),
      env: DEV_ENV,
      client: failingClient,
    });

    assert.equal(response.status, 502);
    assert.deepEqual(await response.json(), { error: "queue_join_failed" });
  });
});

describe("handleRoomReconnect", () => {
  const reconnectUrl = new URL("http://localhost:4402/api/rooms/reconnect");

  it("returns 401 when unauthenticated (missing or invalid session cookie)", async () => {
    const missingCookie = await handleRoomReconnect({
      request: new Request(reconnectUrl, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ roomCode: "BD-9K4M2P" }),
      }),
      cookies: new MemoryCookies(),
      env: DEV_ENV,
    });
    assert.equal(missingCookie.status, 401);
    assert.deepEqual(await missingCookie.json(), { error: "unauthenticated" });

    const invalidToken = await handleRoomReconnect({
      request: new Request(reconnectUrl, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ roomCode: "BD-9K4M2P" }),
      }),
      cookies: new MemoryCookies({ [AUTH_SESSION_COOKIE]: "unknown-token" }),
      env: DEV_ENV,
    });
    assert.equal(invalidToken.status, 401);
    assert.deepEqual(await invalidToken.json(), { error: "unauthenticated" });
  });

  it("returns 403 for suspended or onboarding_required sessions", async () => {
    const suspended = await handleRoomReconnect({
      request: new Request(reconnectUrl, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ roomCode: "BD-9K4M2P" }),
      }),
      cookies: new MemoryCookies({ [AUTH_SESSION_COOKIE]: "dev:suspended" }),
      env: DEV_ENV,
    });
    assert.equal(suspended.status, 403);
    assert.deepEqual(await suspended.json(), { error: "account_suspended" });

    const onboarding = await handleRoomReconnect({
      request: new Request(reconnectUrl, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ roomCode: "BD-9K4M2P" }),
      }),
      cookies: new MemoryCookies({
        [AUTH_SESSION_COOKIE]: "dev:onboarding_required",
      }),
      env: DEV_ENV,
    });
    assert.equal(onboarding.status, 403);
    assert.deepEqual(await onboarding.json(), { error: "onboarding_required" });
  });

  it("returns 400 on malformed JSON", async () => {
    const response = await handleRoomReconnect({
      request: new Request(reconnectUrl, {
        method: "POST",
        body: "{bad-json",
      }),
      cookies: new MemoryCookies({ [AUTH_SESSION_COOKIE]: "dev:active" }),
      env: DEV_ENV,
    });

    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), { error: "invalid_json" });
  });

  it("returns 400 on empty or malformed roomCode", async () => {
    for (const payload of [
      { roomCode: "" },
      { roomCode: "   " },
      { roomCode: "AB" },
      { roomCode: "BD-INVALID!!" },
      {},
    ]) {
      const response = await handleRoomReconnect({
        request: new Request(reconnectUrl, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(payload),
        }),
        cookies: new MemoryCookies({ [AUTH_SESSION_COOKIE]: "dev:active" }),
        env: DEV_ENV,
      });

      assert.equal(response.status, 400);
      assert.deepEqual(await response.json(), {
        error: "validation_error",
        fields: { roomCode: "invalid_room_code" },
      });
    }
  });

  it("returns 404 invalid_room_code on BD-CLOSED", async () => {
    const response = await handleRoomReconnect({
      request: new Request(reconnectUrl, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ roomCode: "BD-CLOSED" }),
      }),
      cookies: new MemoryCookies({ [AUTH_SESSION_COOKIE]: "dev:active" }),
      env: DEV_ENV,
    });

    assert.equal(response.status, 404);
    assert.deepEqual(await response.json(), { error: "invalid_room_code" });
  });

  it("returns 429 rate_limited on BD-RATE", async () => {
    const response = await handleRoomReconnect({
      request: new Request(reconnectUrl, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ roomCode: "BD-RATE" }),
      }),
      cookies: new MemoryCookies({ [AUTH_SESSION_COOKIE]: "dev:active" }),
      env: DEV_ENV,
    });

    assert.equal(response.status, 429);
    assert.deepEqual(await response.json(), { error: "rate_limited" });
  });

  it("returns 200 with normalized roomCode and roomUrl on bd-9k4m2p", async () => {
    const response = await handleRoomReconnect({
      request: new Request(reconnectUrl, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ room_code: " bd-9k4m2p " }),
      }),
      cookies: new MemoryCookies({ [AUTH_SESSION_COOKIE]: "dev:active" }),
      env: DEV_ENV,
    });

    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {
      roomCode: "BD-9K4M2P",
      roomUrl: "/room/BD-9K4M2P",
    });
  });

  it("returns 502 on upstream failure", async () => {
    const failingClient: AuthClient = {
      ...createAuthClient({ adapter: "dev" }),
      async reconnectRoom() {
        throw new Error("upstream down");
      },
    };

    const response = await handleRoomReconnect({
      request: new Request(reconnectUrl, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ roomCode: "BD-9K4M2P" }),
      }),
      cookies: new MemoryCookies({ [AUTH_SESSION_COOKIE]: "dev:active" }),
      env: DEV_ENV,
      client: failingClient,
    });

    assert.equal(response.status, 502);
    assert.deepEqual(await response.json(), { error: "room_reconnect_failed" });
  });
});
