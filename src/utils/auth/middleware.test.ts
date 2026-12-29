import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { AuthSession } from "../../types.ts";
import {
  DEV_ONBOARDED_TOKEN,
  createAuthClient,
  resetDevOnboardingState,
  type AuthClient,
} from "./client.ts";
import {
  AUTH_LAST_PROVIDER_COOKIE,
  AUTH_SESSION_COOKIE,
  handleAuthCallback,
  handleAuthLogout,
  handleAuthStart,
  handleDevSession,
  handleOnboardingSubmit,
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
        "http://localhost:4402/api/auth/start?provider=google&outcome=cancelled",
      ),
      cookies,
      env: DEV_ENV,
    });

    assert.equal(response.status, 302);
    assert.equal(
      response.headers.get("location"),
      "http://localhost:4402/api/auth/callback?provider=google&error=access_denied",
    );
    const cookie = cookies.sets.get(AUTH_LAST_PROVIDER_COOKIE);
    assert.ok(cookie);
    assert.equal(cookie.value, "google");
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
      url: new URL("http://localhost:4402/api/auth/callback?provider=google"),
      cookies: new MemoryCookies(),
      env: DEV_ENV,
    });
    assert.equal(missingCode.status, 302);
    assert.equal(
      missingCode.headers.get("location"),
      "/auth/error?provider=google&reason=provider_error",
    );

    const badCode = await handleAuthCallback({
      url: new URL(
        "http://localhost:4402/api/auth/callback?provider=google&code=bad",
      ),
      cookies: new MemoryCookies(),
      env: DEV_ENV,
    });
    assert.equal(badCode.status, 302);
    assert.equal(
      badCode.headers.get("location"),
      "/auth/error?provider=google&reason=server_error",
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
        [AUTH_LAST_PROVIDER_COOKIE]: "google",
      });
      const response = await handleAuthCallback({
        url: new URL(
          `http://localhost:4402/api/auth/callback?provider=google&code=${encodeURIComponent(code)}`,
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
      [AUTH_LAST_PROVIDER_COOKIE]: "google",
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

  it("returns 400 with field errors on invalid payload (age 12, missing both discord and steam)", async () => {
    const response = await handleOnboardingSubmit({
      request: new Request(onboardingUrl, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          avatarKey: "initials",
          nickname: "YoungPlayer",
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
        age: "age_too_young",
        discord: "contact_required",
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
    assert.equal(firstBody.session.user.discord, "player.one");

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
