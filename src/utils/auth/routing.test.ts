import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { AuthSession, AuthUser } from "../../types.ts";
import {
  CannotUnlinkLastProviderError,
  DEV_ONBOARDED_TOKEN,
  InsufficientTokensError,
  InvalidRoomCodeError,
  RateLimitedError,
  createAuthClient,
  parseAuthSession,
  parseDevOutcome,
  readAuthClientConfig,
  resetDevOnboardingState,
  resetDevProfileState,
} from "./client.ts";
import {
  formatSuspensionDeadline,
  parseAuthErrorParams,
  parseAuthProvider,
  resolvePostAuthDestination,
  resolveRouteGuardRedirect,
  type SuspensionDeadlineCopy,
} from "./routing.ts";

const USER: AuthUser = { id: "user-1", name: "Player One" };

const PT_COPY: SuspensionDeadlineCopy = {
  deadlineTemporary: "Prazo: {duration} • Até {date}",
  deadlinePermanent: "Suspensão permanente",
  durationOne: "1 dia",
  durationOther: "{days} dias",
};

const EN_COPY: SuspensionDeadlineCopy = {
  deadlineTemporary: "Duration: {duration} • Until {date}",
  deadlinePermanent: "Permanent suspension",
  durationOne: "1 day",
  durationOther: "{days} days",
};

describe("resolvePostAuthDestination", () => {
  it("routes each session status to its expected destination", () => {
    const cases: Array<[AuthSession, string]> = [
      [{ status: "unauthenticated" }, "/auth/error"],
      [{ status: "onboarding_required", user: USER }, "/onboarding"],
      [{ status: "active", user: USER }, "/"],
      [
        {
          status: "suspended",
          user: USER,
          suspension: {
            kind: "temporary",
            days: 7,
            untilIso: "2026-12-30T15:00:00.000Z",
          },
        },
        "/suspended",
      ],
      [
        {
          status: "suspended",
          user: USER,
          suspension: { kind: "permanent" },
        },
        "/suspended",
      ],
    ];

    for (const [session, expected] of cases) {
      assert.equal(resolvePostAuthDestination(session), expected);
    }
  });
});

describe("resolveRouteGuardRedirect", () => {
  const suspended: AuthSession = {
    status: "suspended",
    user: USER,
    suspension: { kind: "permanent" },
  };
  const active: AuthSession = { status: "active", user: USER };
  const onboarding: AuthSession = { status: "onboarding_required", user: USER };
  const unauthenticated: AuthSession = { status: "unauthenticated" };

  it("redirects suspended users from protected routes and /onboarding to /suspended", () => {
    const protectedPaths = [
      "/",
      "/onboarding",
      "/onboarding/",
      "/room",
      "/room/demo",
      "/profile",
      "/profile/",
      "/tokens",
      "/buy",
      "/buy/checkout",
    ];
    for (const path of protectedPaths) {
      assert.equal(resolveRouteGuardRedirect(suspended, path), "/suspended");
    }
  });

  it("allows suspended users on /suspended, logout, terms, and unrelated prefixes", () => {
    const allowedPaths = [
      "/suspended",
      "/suspended/",
      "/api/auth/logout",
      "/terms",
      "/auth/error",
      "/rooms",
    ];
    for (const path of allowedPaths) {
      assert.equal(resolveRouteGuardRedirect(suspended, path), null);
    }
  });

  it("redirects onboarding_required users to /onboarding on protected routes and /suspended", () => {
    const gatedPaths = [
      "/",
      "/room",
      "/room/demo",
      "/profile",
      "/tokens",
      "/buy",
      "/suspended",
    ];
    for (const path of gatedPaths) {
      assert.equal(resolveRouteGuardRedirect(onboarding, path), "/onboarding");
    }
    const allowedPaths = [
      "/onboarding",
      "/onboarding/",
      "/api/onboarding",
      "/api/auth/logout",
      "/terms",
      "/auth/error",
    ];
    for (const path of allowedPaths) {
      assert.equal(resolveRouteGuardRedirect(onboarding, path), null);
    }
  });

  it("redirects unauthenticated users from /profile and /room to / while allowing active users", () => {
    assert.equal(resolveRouteGuardRedirect(unauthenticated, "/profile"), "/");
    assert.equal(resolveRouteGuardRedirect(unauthenticated, "/profile/"), "/");
    assert.equal(resolveRouteGuardRedirect(unauthenticated, "/room"), "/");
    assert.equal(resolveRouteGuardRedirect(unauthenticated, "/room/demo"), "/");
    assert.equal(resolveRouteGuardRedirect(unauthenticated, "/finished"), "/");
    assert.equal(resolveRouteGuardRedirect(active, "/profile"), null);
    assert.equal(resolveRouteGuardRedirect(active, "/profile/"), null);
    assert.equal(resolveRouteGuardRedirect(active, "/room"), null);
    assert.equal(resolveRouteGuardRedirect(active, "/room/demo"), null);
    assert.equal(resolveRouteGuardRedirect(active, "/finished"), null);
  });

  it("redirects unauthenticated and active users away from /suspended and /onboarding", () => {
    for (const session of [unauthenticated, active]) {
      assert.equal(resolveRouteGuardRedirect(session, "/suspended"), "/");
      assert.equal(resolveRouteGuardRedirect(session, "/suspended/"), "/");
      assert.equal(resolveRouteGuardRedirect(session, "/onboarding"), "/");
      assert.equal(resolveRouteGuardRedirect(session, "/onboarding/"), "/");
      assert.equal(resolveRouteGuardRedirect(session, "/"), null);
    }
  });
});

describe("parseAuthProvider", () => {
  it("accepts discord and steam and rejects google and everything else", () => {
    assert.equal(parseAuthProvider("discord"), "discord");
    assert.equal(parseAuthProvider("steam"), "steam");
    for (const invalid of [
      "google",
      "github",
      "STEAM",
      "",
      "toString",
      "constructor",
      null,
      undefined,
      42,
    ]) {
      assert.equal(parseAuthProvider(invalid), null);
    }
  });
});

describe("parseAuthErrorParams", () => {
  it("extracts valid provider and reason", () => {
    const result = parseAuthErrorParams(
      new URLSearchParams("provider=discord&reason=expired"),
    );
    assert.deepEqual(result, { provider: "discord", reason: "expired" });
  });

  it("maps standard OAuth error codes when reason is absent", () => {
    assert.deepEqual(
      parseAuthErrorParams(
        new URLSearchParams("provider=steam&error=access_denied"),
      ),
      { provider: "steam", reason: "cancelled" },
    );
    assert.deepEqual(
      parseAuthErrorParams(
        new URLSearchParams("error=temporarily_unavailable"),
      ),
      { provider: null, reason: "server_error" },
    );
  });

  it("falls back safely on unknown or prototype-key values", () => {
    assert.deepEqual(
      parseAuthErrorParams(
        new URLSearchParams("provider=constructor&reason=toString"),
      ),
      { provider: null, reason: "provider_error" },
    );
  });
});

describe("formatSuspensionDeadline", () => {
  it("formats temporary suspensions in pt-BR and en with singular/plural days", () => {
    assert.equal(
      formatSuspensionDeadline(
        { kind: "temporary", days: 7, untilIso: "2026-12-30T15:00:00.000Z" },
        "pt-BR",
        PT_COPY,
      ),
      "Prazo: 7 dias • Até 30/12",
    );
    assert.equal(
      formatSuspensionDeadline(
        { kind: "temporary", days: 1, untilIso: "2026-12-30T15:00:00.000Z" },
        "pt-BR",
        PT_COPY,
      ),
      "Prazo: 1 dia • Até 30/12",
    );
    assert.equal(
      formatSuspensionDeadline(
        { kind: "temporary", days: 7, untilIso: "2026-12-30T15:00:00.000Z" },
        "en",
        EN_COPY,
      ),
      "Duration: 7 days • Until 12/30",
    );
    assert.equal(
      formatSuspensionDeadline(
        { kind: "temporary", days: 1, untilIso: "2026-12-30T15:00:00.000Z" },
        "en",
        EN_COPY,
      ),
      "Duration: 1 day • Until 12/30",
    );
  });

  it("formats permanent suspensions using deadlinePermanent", () => {
    assert.equal(
      formatSuspensionDeadline({ kind: "permanent" }, "pt-BR", PT_COPY),
      "Suspensão permanente",
    );
    assert.equal(
      formatSuspensionDeadline({ kind: "permanent" }, "en", EN_COPY),
      "Permanent suspension",
    );
  });
});

describe("parseAuthSession", () => {
  it("parses all valid AuthSession variants", () => {
    assert.deepEqual(parseAuthSession({ status: "unauthenticated" }), {
      status: "unauthenticated",
    });
    assert.deepEqual(
      parseAuthSession({ status: "onboarding_required", user: USER }),
      { status: "onboarding_required", user: USER },
    );
    assert.deepEqual(parseAuthSession({ status: "active", user: USER }), {
      status: "active",
      user: USER,
    });
    assert.deepEqual(
      parseAuthSession({
        status: "suspended",
        user: USER,
        suspension: {
          kind: "temporary",
          days: 7,
          untilIso: "2026-12-30T15:00:00.000Z",
        },
      }),
      {
        status: "suspended",
        user: USER,
        suspension: {
          kind: "temporary",
          days: 7,
          untilIso: "2026-12-30T15:00:00.000Z",
        },
      },
    );
    assert.deepEqual(
      parseAuthSession({
        status: "suspended",
        user: USER,
        suspension: { kind: "permanent" },
      }),
      {
        status: "suspended",
        user: USER,
        suspension: { kind: "permanent" },
      },
    );
  });

  it("rejects malformed or illegal payloads", () => {
    const invalidPayloads: unknown[] = [
      null,
      [],
      "active",
      { status: "unknown" },
      { status: "active" },
      { status: "active", user: { id: "", name: "Empty ID" } },
      { status: "suspended", user: USER },
      {
        status: "suspended",
        user: USER,
        suspension: { kind: "temporary", days: 0, untilIso: "2026-12-30T15:00:00.000Z" },
      },
      {
        status: "suspended",
        user: USER,
        suspension: { kind: "temporary", days: 7, untilIso: "not-a-date" },
      },
    ];
    for (const payload of invalidPayloads) {
      assert.equal(parseAuthSession(payload), null);
    }
  });
});

describe("readAuthClientConfig and dev adapter", () => {
  it("selects dev or http adapter from env", () => {
    assert.deepEqual(readAuthClientConfig({ PUBLIC_AUTH_ADAPTER: "dev" }), {
      adapter: "dev",
    });
    assert.deepEqual(
      readAuthClientConfig({ API_URL: "https://api.boraduo.com" }),
      { adapter: "http", apiUrl: "https://api.boraduo.com" },
    );
    assert.deepEqual(readAuthClientConfig({ DEV: true }), { adapter: "dev" });
    assert.throws(() => readAuthClientConfig({}));
  });

  it("produces all four OAuth outcomes through the dev adapter", async () => {
    const client = createAuthClient({ adapter: "dev" });
    const callback = new URL("http://localhost:4401/api/auth/callback");

    const cancelUrl = client.authorizeUrl("steam", callback, "cancelled");
    assert.deepEqual(parseAuthErrorParams(cancelUrl.searchParams), {
      provider: "steam",
      reason: "cancelled",
    });

    for (const outcome of [
      "onboarding_required",
      "active",
      "suspended",
      "suspended_permanent",
    ] as const) {
      assert.equal(parseDevOutcome(outcome), outcome);
      const authUrl = client.authorizeUrl("discord", callback, outcome);
      const code = authUrl.searchParams.get("code");
      if (!code) {
        assert.ok(code, `Expected code for outcome ${outcome}`);
        return;
      }
      const grant = await client.exchangeCode(code, callback);
      const expectedStatus =
        outcome === "suspended_permanent" ? "suspended" : outcome;
      assert.equal(grant.session.status, expectedStatus);
      const fetched = await client.fetchSession(grant.token);
      assert.equal(fetched.status, expectedStatus);
    }

    assert.deepEqual(await client.fetchSession("unknown-token"), {
      status: "unauthenticated",
    });
    await assert.rejects(() => client.exchangeCode("bad-code", callback));
  });

  it("completes onboarding idempotently in dev adapter with +1 token once", async () => {
    resetDevOnboardingState();
    const client = createAuthClient({ adapter: "dev" });

    const first = await client.completeOnboarding("dev:onboarding_required", {
      avatarKey: "initials",
      nickname: "Feaven",
      age: 22,
    });

    assert.equal(first.tokenBonusGranted, true);
    assert.equal(first.token, DEV_ONBOARDED_TOKEN);
    assert.equal(first.session.status, "active");
    assert.equal(first.session.user.name, "Feaven");
    assert.equal(first.session.user.avatarKey, "initials");
    assert.equal(first.session.user.tokens, 1);

    const fetched = await client.fetchSession(DEV_ONBOARDED_TOKEN);
    assert.deepEqual(fetched, first.session);

    const retry = await client.completeOnboarding("dev:onboarding_required", {
      avatarKey: "neutral_01",
      nickname: "Feaven",
      age: 22,
    });
    assert.equal(retry.tokenBonusGranted, false);
    assert.equal(retry.session.user.tokens, 1);
  });

  it("parses prefill and extended user fields on AuthSession", () => {
    const parsed = parseAuthSession({
      status: "onboarding_required",
      user: { id: "u-1", name: "Feaven" },
      prefill: { nickname: "Feaven", provider: "discord" },
    });
    assert.deepEqual(parsed, {
      status: "onboarding_required",
      user: { id: "u-1", name: "Feaven" },
      prefill: { nickname: "Feaven", provider: "discord" },
    });

    const activeParsed = parseAuthSession({
      status: "active",
      user: {
        id: "u-1",
        name: "Feaven",
        avatar_key: "neutral_01",
        tokens: 1,
        saved_seconds: 120,
      },
    });
    assert.deepEqual(activeParsed, {
      status: "active",
      user: {
        id: "u-1",
        name: "Feaven",
        avatarKey: "neutral_01",
        tokens: 1,
        savedSeconds: 120,
      },
    });
  });

  it("supports profile update, provider link/unlink with last-provider protection, and account deletion in dev adapter", async () => {
    resetDevProfileState();
    const client = createAuthClient({ adapter: "dev" });

    const updated = await client.updateProfile("dev:active", {
      avatarKey: "neutral_01",
      nickname: "Updated Duo",
      age: 26,
      audioPreferences: { inputDeviceId: "mic-1", outputDeviceId: "spk-1" },
    });
    assert.equal(updated.user.name, "Updated Duo");
    assert.equal(updated.user.avatarKey, "neutral_01");
    assert.equal(updated.user.age, 26);

    const afterUnlink = await client.unlinkProvider("dev:active", "steam");
    assert.equal(
      afterUnlink.user.linkedAccounts?.find((a) => a.provider === "steam")
        ?.connected,
      false,
    );

    let unlinkError: unknown = null;
    try {
      await client.unlinkProvider("dev:active", "discord");
    } catch (error) {
      unlinkError = error;
    }
    assert.equal(unlinkError instanceof CannotUnlinkLastProviderError, true);

    const afterRelink = await client.linkProvider("dev:active", "steam");
    assert.equal(
      afterRelink.user.linkedAccounts?.find((a) => a.provider === "steam")
        ?.connected,
      true,
    );

    await client.deleteAccount("dev:active");
    const afterDelete = await client.fetchSession("dev:active");
    assert.equal(afterDelete.status, "active");
    if (afterDelete.status === "active") {
      assert.equal(afterDelete.user.name, "Dev Duo");
    }
  });

  it("supports queue join and room reconnect with token/invalid/rate-limit errors in dev adapter", async () => {
    const client = createAuthClient({ adapter: "dev" });

    const joined = await client.startQueue("dev:active_saved", ["g1", "g2"]);
    assert.equal(joined.roomUrl, "/room/queue?games=g1%2Cg2");

    let zeroError: unknown = null;
    try {
      await client.startQueue("dev:active_zero", ["g1"]);
    } catch (error) {
      zeroError = error;
    }
    assert.equal(zeroError instanceof InsufficientTokensError, true);

    const reconnected = await client.reconnectRoom("dev:active", " bd-9k4m2p ");
    assert.deepEqual(reconnected, {
      roomCode: "BD-9K4M2P",
      roomUrl: "/room/BD-9K4M2P",
    });

    let invalidRoomError: unknown = null;
    try {
      await client.reconnectRoom("dev:active", "BD-CLOSED");
    } catch (error) {
      invalidRoomError = error;
    }
    assert.equal(invalidRoomError instanceof InvalidRoomCodeError, true);

    let rateError: unknown = null;
    try {
      await client.reconnectRoom("dev:active", "BD-RATE");
    } catch (error) {
      rateError = error;
    }
    assert.equal(rateError instanceof RateLimitedError, true);
  });
});
