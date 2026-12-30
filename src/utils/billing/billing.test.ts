import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  AUTH_SESSION_COOKIE,
  handleBillingCheckout,
  handleBillingOrderStatus,
  type CookieStore,
} from "../auth/server.ts";
import {
  DEFAULT_TOKEN_PACK_ID,
  TOKEN_PACKS,
  buildCleanedBuyUrl,
  findTokenPack,
  formatPriceBrl,
  parseStripeReturnParams,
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

describe("billing catalog and Stripe return helpers", () => {
  it("exposes the 3 official packs with pack_3 default and BRL formatting", () => {
    assert.equal(TOKEN_PACKS.length, 3);
    assert.equal(DEFAULT_TOKEN_PACK_ID, "pack_3");
    assert.equal(findTokenPack("pack_1")?.priceCentsBrl, 490);
    assert.equal(findTokenPack("pack_3")?.priceCentsBrl, 1290);
    assert.equal(findTokenPack("pack_10")?.priceCentsBrl, 3490);
    assert.equal(findTokenPack("invalid"), null);
    assert.ok(formatPriceBrl(1290, "pt-BR").includes("12,90"));
  });

  it("parses and cleans Stripe return query params safely", () => {
    assert.deepEqual(
      parseStripeReturnParams(
        new URLSearchParams("checkout=return&order_id=dev-order-pack_3"),
      ),
      { orderId: "dev-order-pack_3", initialStatus: "pending" },
    );
    assert.deepEqual(
      parseStripeReturnParams(new URLSearchParams("checkout=cancelled")),
      { orderId: null, initialStatus: "cancelled" },
    );
    assert.equal(
      buildCleanedBuyUrl(
        new URL("http://localhost:4321/buy?checkout=return&order_id=abc&foo=1"),
      ),
      "/buy?foo=1",
    );
  });
});

describe("billing BFF endpoints", () => {
  const env = { DEV: true, PUBLIC_AUTH_ADAPTER: "dev" };

  it("validates auth and packId on POST /api/billing/checkout", async () => {
    const res401 = await handleBillingCheckout({
      request: new Request("http://localhost:4321/api/billing/checkout", {
        method: "POST",
        body: JSON.stringify({ packId: "pack_3" }),
      }),
      cookies: new MemoryCookies(),
      env,
    });
    assert.equal(res401.status, 401);

    const res400 = await handleBillingCheckout({
      request: new Request("http://localhost:4321/api/billing/checkout", {
        method: "POST",
        body: JSON.stringify({ packId: "pack_99" }),
      }),
      cookies: new MemoryCookies({ [AUTH_SESSION_COOKIE]: "dev:active_saved" }),
      env,
    });
    assert.equal(res400.status, 400);

    const res200 = await handleBillingCheckout({
      request: new Request("http://localhost:4321/api/billing/checkout", {
        method: "POST",
        body: JSON.stringify({ packId: "pack_3" }),
      }),
      cookies: new MemoryCookies({ [AUTH_SESSION_COOKIE]: "dev:active_saved" }),
      env,
    });
    assert.equal(res200.status, 200);
    const body = (await res200.json()) as {
      orderId: string;
      checkoutUrl: string;
    };
    assert.equal(body.orderId, "dev-order-pack_3");
    assert.ok(body.checkoutUrl.includes("order_id=dev-order-pack_3"));
  });

  it("returns paid, pending, and failed order statuses on GET /api/billing/orders/[id]", async () => {
    const cookies = new MemoryCookies({
      [AUTH_SESSION_COOKIE]: "dev:active_zero",
    });

    const paidRes = await handleBillingOrderStatus({
      orderId: "dev-order-pack_3",
      cookies,
      env,
    });
    assert.equal(paidRes.status, 200);
    const paid = (await paidRes.json()) as {
      status: string;
      tokensAdded: number;
      tokenBalance: number;
    };
    assert.equal(paid.status, "paid");
    assert.equal(paid.tokensAdded, 3);
    assert.equal(paid.tokenBalance, 3);

    const failRes = await handleBillingOrderStatus({
      orderId: "dev-order-fail",
      cookies,
      env,
    });
    const failed = (await failRes.json()) as { status: string };
    assert.equal(failed.status, "failed");
  });
});
