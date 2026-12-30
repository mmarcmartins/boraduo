import type { HeaderAuthBalance, HeaderAuthUser } from "@organisms/HeaderAuth";
import type { TranslationDictionary } from "@i18n/types";
import type {
  AuthUser,
  CheckoutSessionResult,
  StripeOrderStatusResult,
  TokenPack,
  TokenPackId,
} from "@/types";
import { buildCleanedBuyUrl } from "@utils/billing";

export async function createCheckoutRequest(
  packId: TokenPackId,
): Promise<CheckoutSessionResult> {
  const response = await fetch("/api/billing/checkout", {
    method: "POST",
    credentials: "same-origin",
    headers: { "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({ packId }),
  });
  if (!response.ok) {
    throw new Error(`Checkout failed: ${response.status}`);
  }
  return (await response.json()) as CheckoutSessionResult;
}

export async function fetchOrderStatusRequest(
  orderId: string,
): Promise<StripeOrderStatusResult> {
  const response = await fetch(
    `/api/billing/orders/${encodeURIComponent(orderId)}`,
    {
      credentials: "same-origin",
      headers: { accept: "application/json" },
    },
  );
  if (!response.ok) {
    throw new Error(`Order status lookup failed: ${response.status}`);
  }
  return (await response.json()) as StripeOrderStatusResult;
}

export function cleanBrowserBuyQueryParams(): void {
  if (typeof window === "undefined") return;
  const cleaned = buildCleanedBuyUrl(new URL(window.location.href));
  window.history.replaceState(null, "", cleaned);
}

export function toBuyHeaderBalance(
  tokenBalance: number,
  savedSeconds: number,
): HeaderAuthBalance {
  const tokens = Math.max(0, tokenBalance);
  const saved = Math.max(0, savedSeconds);
  if (tokens > 0 || saved > 0) {
    return {
      status: "active",
      tokens,
      ...(saved > 0 ? { savedSeconds: saved } : {}),
    };
  }
  return { status: "zero" };
}

export function toBuyHeaderUser(
  user: Pick<AuthUser, "name" | "avatarKey">,
): HeaderAuthUser {
  return {
    nickname: user.name,
    avatarVariant: user.avatarKey === "initials" ? "initials" : "default",
  };
}

export function resolvePackCopy(
  pack: TokenPack,
  t: TranslationDictionary,
): { title: string; duration: string; swaps: string; badge?: string } {
  if (pack.id === "pack_1") {
    return {
      title: t.buy.pack1Title,
      duration: t.buy.pack1Duration,
      swaps: t.buy.pack1Swaps,
    };
  }
  if (pack.id === "pack_3") {
    return {
      title: t.buy.pack3Title,
      duration: t.buy.pack3Duration,
      swaps: t.buy.pack3Swaps,
      badge: t.buy.badgePopular,
    };
  }
  return {
    title: t.buy.pack10Title,
    duration: t.buy.pack10Duration,
    swaps: t.buy.pack10Swaps,
    badge: t.buy.badgeBestValue,
  };
}
