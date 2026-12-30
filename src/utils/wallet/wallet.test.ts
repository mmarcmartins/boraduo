import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createAuthClient } from "../auth/client.ts";
import {
  AUTH_SESSION_COOKIE,
  handleWalletGet,
  type CookieStore,
} from "../auth/server.ts";
import {
  formatLedgerDeltaDesktop,
  formatLedgerDeltaMobile,
  formatLedgerTimestamp,
  formatWalletSavedTime,
  formatWalletTokensCount,
} from "./index.ts";

class MemoryCookies implements CookieStore {
  private readonly store = new Map<string, string>();
  constructor(initial: Record<string, string> = {}) {
    for (const [k, v] of Object.entries(initial)) this.store.set(k, v);
  }
  get(name: string) {
    const value = this.store.get(name);
    return value === undefined ? undefined : { value };
  }
  set(name: string, value: string) {
    this.store.set(name, value);
  }
}

describe("wallet formatting utilities", () => {
  it("formats token counts, deltas, and saved time consistently", () => {
    const labels = { singular: "token", plural: "tokens" };
    assert.equal(formatWalletTokensCount(0, labels), "0 tokens");
    assert.equal(formatWalletTokensCount(1, labels), "1 token");
    assert.equal(formatWalletTokensCount(3, labels), "3 tokens");

    assert.equal(formatLedgerDeltaDesktop(3, labels), "+3 tokens");
    assert.equal(formatLedgerDeltaDesktop(-1, labels), "-1 token");
    assert.equal(formatLedgerDeltaMobile(3), "+3");
    assert.equal(formatLedgerDeltaMobile(-1), "-1");

    assert.equal(formatWalletSavedTime(760), "12:40");
    assert.equal(formatWalletSavedTime(0), "00:00");
  });

  it("formats relative today/yesterday timestamps safely", () => {
    const now = new Date("2026-12-29T20:00:00.000Z").getTime();
    const today = formatLedgerTimestamp(
      "2026-12-29T18:30:00.000Z",
      "pt-BR",
      { today: "Hoje", yesterday: "Ontem" },
      now,
    );
    assert.ok(today.startsWith("Hoje,"));
    assert.equal(
      formatLedgerTimestamp("invalid", "pt-BR", { today: "Hoje", yesterday: "Ontem" }, now),
      "",
    );
  });
});

describe("handleWalletGet BFF endpoint", () => {
  const env = { DEV: true, PUBLIC_AUTH_ADAPTER: "dev" };

  it("returns 401 unauthenticated and 403 for suspended sessions", async () => {
    const res401 = await handleWalletGet({
      url: new URL("http://localhost:4321/api/wallet"),
      cookies: new MemoryCookies(),
      env,
    });
    assert.equal(res401.status, 401);

    const res403 = await handleWalletGet({
      url: new URL("http://localhost:4321/api/wallet"),
      cookies: new MemoryCookies({ [AUTH_SESSION_COOKIE]: "dev:suspended" }),
      env,
    });
    assert.equal(res403.status, 403);
  });

  it("returns 200 with paginated ledger entries for active_saved and zero balance for active_zero", async () => {
    const page1Res = await handleWalletGet({
      url: new URL("http://localhost:4321/api/wallet"),
      cookies: new MemoryCookies({ [AUTH_SESSION_COOKIE]: "dev:active_saved" }),
      env,
    });
    assert.equal(page1Res.status, 200);
    const page1 = (await page1Res.json()) as {
      tokenBalance: number;
      savedSeconds: number;
      entries: Array<{ type: string; delta: number }>;
      nextCursor: string | null;
    };
    assert.equal(page1.tokenBalance, 2);
    assert.equal(page1.savedSeconds, 760);
    assert.equal(page1.entries.length, 4);
    assert.equal(page1.nextCursor, "page2");

    const page2Res = await handleWalletGet({
      url: new URL("http://localhost:4321/api/wallet?cursor=page2"),
      cookies: new MemoryCookies({ [AUTH_SESSION_COOKIE]: "dev:active_saved" }),
      env,
    });
    assert.equal(page2Res.status, 200);
    const page2 = (await page2Res.json()) as {
      entries: Array<{ type: string }>;
      nextCursor: string | null;
    };
    assert.equal(page2.entries[0]?.type, "admin_adjustment");
    assert.equal(page2.nextCursor, null);

    const zeroRes = await handleWalletGet({
      url: new URL("http://localhost:4321/api/wallet"),
      cookies: new MemoryCookies({ [AUTH_SESSION_COOKIE]: "dev:active_zero" }),
      env,
      client: createAuthClient({ adapter: "dev" }),
    });
    assert.equal(zeroRes.status, 200);
    const zero = (await zeroRes.json()) as { tokenBalance: number; savedSeconds: number };
    assert.equal(zero.tokenBalance, 0);
    assert.equal(zero.savedSeconds, 0);
  });
});
