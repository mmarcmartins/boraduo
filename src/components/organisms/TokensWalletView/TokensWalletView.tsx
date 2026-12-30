import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button, LinkButton, SecurityIcon } from "@atoms";
import { SystemAlert } from "@molecules/SystemAlert";
import { HeaderAuth } from "@organisms/HeaderAuth";
import { useI18n } from "@i18n";
import type { AuthUser, TokenLedgerEntry, WalletPageResponse } from "@/types";
import { cn } from "@utils/cn";
import { queryClient } from "@utils/query";
import {
  formatLedgerDeltaDesktop,
  formatLedgerDeltaMobile,
  formatLedgerTimestamp,
  formatWalletSavedTime,
  formatWalletTokensCount,
} from "@utils/wallet";
import {
  WALLET_SUPPORT_EMAIL,
  fetchWalletPageRequest,
  resolveLedgerCopy,
  toWalletHeaderBalance,
  toWalletHeaderUser,
} from "./TokensWalletView.utils";

export interface TokensWalletViewProps {
  user: AuthUser;
  initialWallet?: WalletPageResponse;
  forceLoading?: boolean;
  forceError?: boolean;
  fetchWalletPage?: (cursor?: string | null) => Promise<WalletPageResponse>;
  buyTokensHref?: string;
  className?: string;
}

export function TokensWalletView({
  user,
  initialWallet,
  forceLoading = false,
  forceError = false,
  fetchWalletPage = fetchWalletPageRequest,
  buyTokensHref = "/buy",
  className,
}: TokensWalletViewProps) {
  const { t, locale } = useI18n();
  const [extraEntries, setExtraEntries] = useState<TokenLedgerEntry[]>([]);
  const [cursorOverride, setCursorOverride] = useState<string | null | undefined>(
    undefined,
  );

  const walletQuery = useQuery(
    {
      queryKey: ["wallet", user.id],
      queryFn: () => fetchWalletPage(null),
      initialData: initialWallet,
      enabled: !forceLoading && !forceError && !initialWallet,
      retry: false,
    },
    queryClient,
  );

  const loadMoreMutation = useMutation(
    {
      mutationFn: (cursor: string) => fetchWalletPage(cursor),
      onSuccess: (nextPage) => {
        setExtraEntries((prev) => [...prev, ...nextPage.entries]);
        setCursorOverride(nextPage.nextCursor);
      },
    },
    queryClient,
  );

  const isLoading = forceLoading || (!initialWallet && walletQuery.isPending);
  const hasError = forceError || (!forceLoading && walletQuery.isError);

  const tokenBalance = walletQuery.data?.tokenBalance ?? user.tokens ?? 0;
  const savedSeconds = walletQuery.data?.savedSeconds ?? user.savedSeconds ?? 0;
  const entries = [...(walletQuery.data?.entries ?? []), ...extraEntries];
  const nextCursor =
    cursorOverride !== undefined
      ? cursorOverride
      : (walletQuery.data?.nextCursor ?? null);

  const tokenLabels = {
    singular: t.header.tokensSingular,
    plural: t.header.tokensPlural,
  };
  const dateLabels = {
    today: t.wallet.today,
    yesterday: t.wallet.yesterday,
  };

  return (
    <div
      className={cn(
        "min-h-screen flex flex-col bg-bg text-white",
        className,
      )}
    >
      <HeaderAuth
        balance={toWalletHeaderBalance(tokenBalance, savedSeconds)}
        user={toWalletHeaderUser(user)}
      />

      <main className="flex-1 w-full max-w-[1040px] mx-auto px-6 py-8 max-[768px]:px-4 max-[768px]:py-5 flex flex-col gap-6">
        <header className="flex flex-col gap-1.5">
          <h1 className="m-0 font-ui text-2xl max-[768px]:text-xl font-bold text-white">
            {t.wallet.pageTitle}
          </h1>
          <p className="m-0 font-sans text-sm text-muted max-[768px]:hidden">
            {t.wallet.subtitleDesktop}
          </p>
          <p className="m-0 font-sans text-xs text-muted hidden max-[768px]:block">
            {t.wallet.subtitleMobile}
          </p>
        </header>

        <section
          aria-label={t.wallet.pageTitle}
          className="grid grid-cols-2 gap-5 max-[768px]:grid-cols-1 max-[768px]:gap-4"
        >
          <article className="flex flex-col justify-between gap-4 p-6 max-[768px]:p-5 rounded-xl bg-surface border border-blob">
            <div className="flex flex-col gap-1.5">
              <span className="font-ui text-xs font-semibold uppercase tracking-[0.06em] text-muted">
                {t.wallet.availableTitle}
              </span>
              <strong className="font-ui text-3xl max-[768px]:text-2xl font-bold text-gold tabular-nums">
                {formatWalletTokensCount(tokenBalance, tokenLabels)}
              </strong>
              <p className="m-0 font-sans text-sm text-muted">
                {tokenBalance > 0
                  ? t.wallet.availableHint
                  : t.wallet.zeroTokensHint}
              </p>
            </div>

            <div>
              <LinkButton
                href={buyTokensHref}
                variant={tokenBalance > 0 ? "primary" : "solid-pink"}
                size="md"
                className="max-[768px]:w-full"
              >
                {t.wallet.buyTokensAction}
              </LinkButton>
            </div>
          </article>

          <article className="flex flex-col justify-between gap-4 p-6 max-[768px]:p-5 rounded-xl bg-surface border border-blob">
            <div className="flex flex-col gap-1.5">
              <span className="font-ui text-xs font-semibold uppercase tracking-[0.06em] text-muted">
                {t.wallet.savedTimeTitle}
              </span>
              <strong className="font-ui text-3xl max-[768px]:text-2xl font-bold text-blue tabular-nums">
                {formatWalletSavedTime(savedSeconds)}
              </strong>
              <p className="m-0 font-sans text-sm text-muted">
                {t.wallet.savedTimeHint}
              </p>
            </div>
          </article>
        </section>

        <section
          aria-label={t.wallet.historyTitle}
          className="flex flex-col gap-4 p-6 max-[768px]:p-4 rounded-xl bg-surface border border-blob"
        >
          <h2 className="m-0 font-ui text-lg font-bold text-white">
            {t.wallet.historyTitle}
          </h2>

          {isLoading ? (
            <div className="flex flex-col gap-3" aria-busy="true">
              {[0, 1, 2].map((idx) => (
                <div
                  key={idx}
                  className="h-[64px] rounded-lg bg-bg border border-blob/60 animate-pulse"
                />
              ))}
            </div>
          ) : hasError ? (
            <SystemAlert
              type="action-error"
              retrying={walletQuery.isFetching}
              onRetry={() => {
                setExtraEntries([]);
                setCursorOverride(undefined);
                void walletQuery.refetch();
              }}
            />
          ) : entries.length === 0 ? (
            <p className="m-0 py-6 text-center font-sans text-sm text-muted">
              {t.wallet.emptyHistory}
            </p>
          ) : (
            <div className="flex flex-col divide-y divide-blob/60">
              {entries.map((entry) => {
                const { title, subtitle } = resolveLedgerCopy(entry, t);
                const positive = entry.delta >= 0;
                const formattedDate = formatLedgerTimestamp(
                  entry.createdAtIso,
                  locale,
                  dateLabels,
                );

                return (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between gap-4 py-3.5 first:pt-1 last:pb-1"
                  >
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <span className="font-ui text-sm font-semibold text-white truncate">
                        {title}
                      </span>
                      <span className="font-sans text-xs text-muted truncate">
                        {subtitle}
                      </span>
                    </div>

                    <div className="flex items-center gap-4 shrink-0 max-[768px]:gap-2.5">
                      <span className="font-sans text-xs text-muted whitespace-nowrap">
                        {formattedDate}
                      </span>
                      <span
                        className={cn(
                          "inline-flex items-center justify-center min-w-[84px] max-[768px]:min-w-[42px] px-2.5 py-1 rounded-sm font-ui text-xs font-bold tabular-nums border",
                          positive
                            ? "bg-bg text-lime border-lime/60"
                            : "bg-bg text-pink border-pink/60",
                        )}
                      >
                        <span className="max-[768px]:hidden">
                          {formatLedgerDeltaDesktop(entry.delta, tokenLabels)}
                        </span>
                        <span className="hidden max-[768px]:inline">
                          {formatLedgerDeltaMobile(entry.delta)}
                        </span>
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {!isLoading && !hasError && nextCursor && (
            <div className="flex justify-center pt-2">
              <Button
                variant="secondary"
                size="sm"
                loading={loadMoreMutation.isPending}
                onClick={() => loadMoreMutation.mutate(nextCursor)}
              >
                {loadMoreMutation.isPending
                  ? t.wallet.loadingMoreAction
                  : t.wallet.loadMoreAction}
              </Button>
            </div>
          )}
        </section>

        <footer className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 rounded-xl bg-surface border border-beige/50">
          <div className="flex items-center gap-3 min-w-0">
            <SecurityIcon size={18} className="text-beige shrink-0" />
            <p className="m-0 font-sans text-xs text-muted leading-[1.5]">
              {t.wallet.stripeNotePrefix}{" "}
              <a
                href={`mailto:${WALLET_SUPPORT_EMAIL}`}
                className="text-beige underline hover:text-beige-light"
              >
                {WALLET_SUPPORT_EMAIL}
              </a>
            </p>
          </div>

          <LinkButton
            href={buyTokensHref}
            variant="secondary"
            size="sm"
            className="max-[768px]:w-full"
          >
            {t.wallet.buyTokensAction}
          </LinkButton>
        </footer>
      </main>
    </div>
  );
}
