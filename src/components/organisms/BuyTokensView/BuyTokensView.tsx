import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  Button,
  SecurityIcon,
  StatusBadge,
  StripeExternalIcon,
} from "@atoms";
import { SystemAlert } from "@molecules/SystemAlert";
import { HeaderAuth } from "@organisms/HeaderAuth";
import { StripeReturnModal } from "@organisms/StripeReturnModal";
import { useI18n } from "@i18n";
import type {
  AuthUser,
  CheckoutSessionResult,
  StripeOrderStatus,
  StripeOrderStatusResult,
  TokenPackId,
} from "@/types";
import {
  DEFAULT_TOKEN_PACK_ID,
  TOKEN_PACKS,
  formatPriceBrl,
} from "@utils/billing";
import { cn } from "@utils/cn";
import { queryClient } from "@utils/query";
import {
  cleanBrowserBuyQueryParams,
  createCheckoutRequest,
  fetchOrderStatusRequest,
  resolvePackCopy,
  toBuyHeaderBalance,
  toBuyHeaderUser,
} from "./BuyTokensView.utils";

export interface BuyTokensViewProps {
  user: AuthUser;
  initialOrderId?: string | null;
  initialReturnStatus?: StripeOrderStatus | null;
  initialModalTokensAdded?: number;
  disableOrderPolling?: boolean;
  onCreateCheckout?: (packId: TokenPackId) => Promise<CheckoutSessionResult>;
  onFetchOrderStatus?: (orderId: string) => Promise<StripeOrderStatusResult>;
  termsHref?: string;
  homeHref?: string;
  className?: string;
}

export function BuyTokensView({
  user,
  initialOrderId = null,
  initialReturnStatus = null,
  initialModalTokensAdded = 0,
  disableOrderPolling = false,
  onCreateCheckout = createCheckoutRequest,
  onFetchOrderStatus = fetchOrderStatusRequest,
  termsHref = "/terms",
  homeHref = "/",
  className,
}: BuyTokensViewProps) {
  const { t, locale } = useI18n();
  const [selectedPackId, setSelectedPackId] = useState<TokenPackId>(
    DEFAULT_TOKEN_PACK_ID,
  );
  const [modalOpen, setModalOpen] = useState(
    Boolean(initialOrderId || initialReturnStatus),
  );
  const [activeOrderId, setActiveOrderId] = useState<string | null>(
    initialOrderId,
  );

  const orderQuery = useQuery(
    {
      queryKey: ["billing-order", activeOrderId],
      queryFn: () => onFetchOrderStatus(activeOrderId!),
      enabled: Boolean(
        modalOpen &&
          activeOrderId &&
          !disableOrderPolling &&
          initialReturnStatus !== "cancelled" &&
          initialReturnStatus !== "failed",
      ),
      refetchInterval: (query) =>
        query.state.data?.status === "pending" ? 1200 : false,
      retry: false,
    },
    queryClient,
  );

  const checkoutMutation = useMutation(
    {
      mutationFn: (packId: TokenPackId) => onCreateCheckout(packId),
      onSuccess: (result) => {
        if (typeof window !== "undefined") {
          window.location.assign(result.checkoutUrl);
        }
      },
    },
    queryClient,
  );

  const selectedPack =
    TOKEN_PACKS.find((p) => p.id === selectedPackId) ?? TOKEN_PACKS[1];
  const selectedCopy = resolvePackCopy(selectedPack, t);
  const formattedPrice = formatPriceBrl(selectedPack.priceCentsBrl, locale);

  const resolvedModalStatus: StripeOrderStatus =
    orderQuery.data?.status ?? initialReturnStatus ?? "pending";
  const resolvedTokensAdded =
    orderQuery.data?.tokensAdded ?? initialModalTokensAdded;

  const currentTokens =
    orderQuery.data?.status === "paid"
      ? orderQuery.data.tokenBalance
      : (user.tokens ?? 0);
  const currentSavedSeconds =
    orderQuery.data?.status === "paid"
      ? orderQuery.data.savedSeconds
      : (user.savedSeconds ?? 0);

  const handleCloseModal = () => {
    setModalOpen(false);
    setActiveOrderId(null);
    cleanBrowserBuyQueryParams();
  };

  return (
    <div
      className={cn(
        "min-h-screen flex flex-col bg-bg text-white",
        className,
      )}
    >
      <HeaderAuth
        balance={toBuyHeaderBalance(currentTokens, currentSavedSeconds)}
        user={toBuyHeaderUser(user)}
      />

      <main className="flex-1 w-full max-w-[1100px] mx-auto px-6 py-8 max-[768px]:px-4 max-[768px]:py-5 flex flex-col gap-6">
        <header className="flex flex-col gap-1.5">
          <h1 className="m-0 font-ui text-2xl max-[768px]:text-xl font-bold text-white">
            {t.buy.pageTitle}
          </h1>
          <p className="m-0 font-sans text-sm text-muted max-[768px]:hidden">
            {t.buy.subtitleDesktop}
          </p>
          <p className="m-0 font-sans text-xs text-muted hidden max-[768px]:block">
            {t.buy.subtitleMobile}
          </p>
        </header>

        {checkoutMutation.isError && (
          <SystemAlert
            type="action-error"
            retrying={checkoutMutation.isPending}
            onRetry={() => checkoutMutation.mutate(selectedPackId)}
          />
        )}

        <div className="grid grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] gap-6 items-start max-[960px]:grid-cols-1 max-[960px]:gap-5">
          <div
            role="radiogroup"
            aria-label={t.buy.packsGroupLabel}
            className="flex flex-col gap-3.5"
          >
            {TOKEN_PACKS.map((pack) => {
              const copy = resolvePackCopy(pack, t);
              const selected = pack.id === selectedPackId;
              const priceLabel = formatPriceBrl(pack.priceCentsBrl, locale);

              return (
                <button
                  key={pack.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setSelectedPackId(pack.id)}
                  className={cn(
                    "w-full text-left flex items-center justify-between gap-4 p-5 max-[768px]:p-4 rounded-xl bg-surface border-[1.5px] cursor-pointer transition-[border-color,box-shadow,transform] duration-[140ms]",
                    selected
                      ? "border-pink shadow-offset-pink"
                      : "border-blob hover:border-muted",
                  )}
                >
                  <div className="flex flex-col gap-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-ui text-lg font-bold text-white">
                        {copy.title}
                      </span>
                      {copy.badge && (
                        <StatusBadge
                          tone={pack.badge === "popular" ? "pink" : "lime"}
                        >
                          {copy.badge}
                        </StatusBadge>
                      )}
                    </div>
                    <span className="font-sans text-sm text-muted">
                      {copy.duration} • {copy.swaps}
                    </span>
                  </div>

                  <strong className="font-ui text-xl max-[768px]:text-lg font-bold text-gold tabular-nums shrink-0">
                    {priceLabel}
                  </strong>
                </button>
              );
            })}
          </div>

          <aside className="flex flex-col gap-5 p-6 max-[768px]:p-5 rounded-xl bg-surface border border-blob">
            <div className="flex items-center justify-between gap-2">
              <h2 className="m-0 font-ui text-lg font-bold text-white">
                {t.buy.summaryTitle}
              </h2>
              <StatusBadge tone="blue">{t.buy.stripeBadge}</StatusBadge>
            </div>

            <div className="flex flex-col gap-2.5 py-3 border-y border-blob/70 font-sans text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted">{selectedCopy.title}</span>
                <span className="font-semibold text-white">
                  {formattedPrice}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted">{t.buy.summaryTimeLabel}</span>
                <span className="text-white">{selectedCopy.duration}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted">{t.buy.summarySwapsLabel}</span>
                <span className="text-white">{selectedCopy.swaps}</span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="font-ui text-sm font-semibold text-muted">
                {t.buy.summaryTotalLabel}
              </span>
              <strong className="font-ui text-2xl font-bold text-gold tabular-nums">
                {formattedPrice}
              </strong>
            </div>

            <Button
              variant="solid-pink"
              size="lg"
              fullWidth
              loading={checkoutMutation.isPending}
              rightIcon={<StripeExternalIcon size={16} />}
              onClick={() => checkoutMutation.mutate(selectedPackId)}
            >
              <span className="max-[768px]:hidden">
                {checkoutMutation.isPending
                  ? t.buy.ctaLoading
                  : t.buy.ctaDesktop}
              </span>
              <span className="hidden max-[768px]:inline">
                {checkoutMutation.isPending
                  ? t.buy.ctaLoading
                  : t.buy.ctaMobile.replace("{price}", formattedPrice)}
              </span>
            </Button>

            <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-bg border border-blob/70">
              <SecurityIcon size={16} className="text-beige shrink-0 mt-0.5" />
              <p className="m-0 font-sans text-xs text-muted leading-[1.5]">
                {t.buy.trustNote}
              </p>
            </div>

            <p className="m-0 text-center font-sans text-xs text-muted">
              {t.buy.termsPrefix}{" "}
              <a
                href={termsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="text-beige underline hover:text-beige-light"
              >
                {t.buy.termsLink}
              </a>
              .
            </p>
          </aside>
        </div>
      </main>

      <StripeReturnModal
        open={modalOpen}
        status={resolvedModalStatus}
        tokensAdded={resolvedTokensAdded}
        homeHref={homeHref}
        onClose={handleCloseModal}
        onTryAgain={handleCloseModal}
      />
    </div>
  );
}
