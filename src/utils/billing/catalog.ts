import type { Locale } from "../../i18n/types";
import type { StripeOrderStatus, TokenPack, TokenPackId } from "../../types";

export const TOKEN_PACKS: readonly TokenPack[] = [
  {
    id: "pack_1",
    tokens: 1,
    priceCentsBrl: 490,
    totalMinutes: 20,
    maxSwaps: 10,
  },
  {
    id: "pack_3",
    tokens: 3,
    priceCentsBrl: 1290,
    totalMinutes: 60,
    maxSwaps: 30,
    badge: "popular",
  },
  {
    id: "pack_10",
    tokens: 10,
    priceCentsBrl: 3490,
    totalMinutes: 200,
    maxSwaps: 100,
    badge: "best_value",
  },
];

export const DEFAULT_TOKEN_PACK_ID: TokenPackId = "pack_3";

export function findTokenPack(id: unknown): TokenPack | null {
  if (typeof id !== "string") return null;
  return TOKEN_PACKS.find((p) => p.id === id) ?? null;
}

export function formatPriceBrl(priceCentsBrl: number, locale: Locale): string {
  const value = Math.max(0, priceCentsBrl) / 100;
  return new Intl.NumberFormat(locale === "pt-BR" ? "pt-BR" : "en-US", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

export interface StripeReturnParams {
  orderId: string | null;
  initialStatus: StripeOrderStatus | null;
}

export function parseStripeReturnParams(
  params: URLSearchParams,
): StripeReturnParams {
  const orderId = params.get("order_id")?.trim() || null;
  const checkout = params.get("checkout")?.trim().toLowerCase() || null;

  if (checkout === "cancel" || checkout === "cancelled") {
    return { orderId, initialStatus: "cancelled" };
  }
  if (checkout === "failed") {
    return { orderId, initialStatus: "failed" };
  }
  if (orderId) {
    return { orderId, initialStatus: "pending" };
  }
  return { orderId: null, initialStatus: null };
}

export function buildCleanedBuyUrl(currentUrl: URL): string {
  const next = new URL(currentUrl.href);
  next.searchParams.delete("checkout");
  next.searchParams.delete("order_id");
  next.searchParams.delete("session_id");
  return `${next.pathname}${next.search}${next.hash}`;
}
