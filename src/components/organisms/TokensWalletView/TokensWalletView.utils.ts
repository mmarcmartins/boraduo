import type { HeaderAuthBalance, HeaderAuthUser } from "@organisms/HeaderAuth";
import type { TranslationDictionary } from "@i18n/types";
import type { AuthUser, TokenLedgerEntry, WalletPageResponse } from "@/types";
import { formatWalletTokensCount } from "@utils/wallet";

export const WALLET_SUPPORT_EMAIL = "suporte@boraduo.com";

export async function fetchWalletPageRequest(
  cursor?: string | null,
): Promise<WalletPageResponse> {
  const url = cursor
    ? `/api/wallet?cursor=${encodeURIComponent(cursor)}`
    : "/api/wallet";
  const response = await fetch(url, {
    credentials: "same-origin",
    headers: { accept: "application/json" },
  });
  if (!response.ok) {
    throw new Error(`Wallet request failed: ${response.status}`);
  }
  return (await response.json()) as WalletPageResponse;
}

export function toWalletHeaderBalance(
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

export function toWalletHeaderUser(
  user: Pick<AuthUser, "name" | "avatarKey">,
): HeaderAuthUser {
  return {
    nickname: user.name,
    avatarVariant: user.avatarKey === "initials" ? "initials" : "default",
  };
}

export function resolveLedgerCopy(
  entry: TokenLedgerEntry,
  t: TranslationDictionary,
): { title: string; subtitle: string } {
  const countLabel = formatWalletTokensCount(Math.abs(entry.delta), {
    singular: t.header.tokensSingular,
    plural: t.header.tokensPlural,
  });

  switch (entry.type) {
    case "purchase":
      return {
        title: t.wallet.types.purchaseTitle.replace("{count}", countLabel),
        subtitle: entry.paymentMethod || t.wallet.types.purchaseSubtitleFallback,
      };
    case "session_consume":
      return {
        title: t.wallet.types.consumeTitle,
        subtitle: entry.gameName
          ? t.wallet.types.consumeSubtitleWithGame.replace("{game}", entry.gameName)
          : t.wallet.types.consumeSubtitleFallback,
      };
    case "signup_bonus":
      return {
        title: t.wallet.types.signupBonusTitle,
        subtitle: entry.subtitle || t.wallet.types.signupBonusSubtitle,
      };
    case "refund":
      return {
        title: t.wallet.types.refundTitle,
        subtitle: entry.subtitle || t.wallet.types.refundSubtitle,
      };
    case "admin_adjustment":
      return {
        title: t.wallet.types.adminAdjustmentTitle,
        subtitle: entry.subtitle || t.wallet.types.adminAdjustmentSubtitleFallback,
      };
  }
}
