import { useRef, useState } from "react";
import { AlertCircleIcon } from "@atoms/Icons";
import { Button } from "@atoms/Button";
import { MetaBalls } from "@atoms/MetaBalls";
import { StatusBadge } from "@atoms/StatusBadge";
import { LoginTipBox } from "@molecules/LoginTipBox";
import { HeaderLoggedOut } from "@organisms/HeaderLoggedOut";
import { useI18n } from "@i18n";
import type { AuthErrorCode, AuthProvider } from "@/types";
import { cn } from "@utils/cn";
import { resolveAuthErrorRetryHref } from "./AuthErrorView.utils";

export { resolveAuthErrorRetryHref };

export interface AuthErrorViewProps {
  provider?: AuthProvider | null;
  reason?: AuthErrorCode;
  onRetry?: (provider: AuthProvider | null) => void | Promise<void>;
  onBackHome?: () => void;
  className?: string;
}

export function AuthErrorView({
  provider = null,
  reason = "provider_error",
  onRetry,
  onBackHome,
  className,
}: AuthErrorViewProps) {
  const { t } = useI18n();
  const [isRetrying, setIsRetrying] = useState(false);
  const navigatingRef = useRef(false);

  const handleRetry = () => {
    if (navigatingRef.current) return;
    navigatingRef.current = true;
    setIsRetrying(true);

    const resolvedProvider = provider ?? null;

    if (onRetry) {
      try {
        const result = onRetry(resolvedProvider);
        if (result && typeof (result as Promise<void>).then === "function") {
          void (result as Promise<void>).catch(() => {
            navigatingRef.current = false;
            setIsRetrying(false);
          });
        }
      } catch {
        navigatingRef.current = false;
        setIsRetrying(false);
      }
      return;
    }

    window.location.assign(resolveAuthErrorRetryHref(resolvedProvider));
  };

  const handleBackHome = () => {
    if (navigatingRef.current) return;
    if (onBackHome) {
      onBackHome();
      return;
    }
    window.location.assign("/");
  };

  return (
    <div
      className={cn(
        "relative flex min-h-screen w-full flex-col overflow-x-hidden bg-bg text-white",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 hidden overflow-hidden opacity-20 lg:block"
      >
        <MetaBalls
          color="#393A3E"
          cursorBallColor="#393A3E"
          cursorBallSize={2}
          ballCount={15}
          animationSize={10}
          enableMouseInteraction={true}
          enableTransparency={true}
          hoverSmoothness={0.15}
          clumpFactor={0.8}
          speed={0.2}
        />
      </div>

      <HeaderLoggedOut
        onNavigateHome={onBackHome}
        className="relative z-10 border-b-[rgba(57,58,62,0.45)] lg:min-h-[96px] lg:px-20 max-[768px]:min-h-[64px] max-[768px]:px-4"
      />

      <main className="relative z-10 flex w-full flex-1 flex-col items-center justify-start px-4 pb-10 pt-5 tablet:justify-center tablet:px-8 tablet:py-12">
        <section
          aria-labelledby="auth-error-title"
          data-error-reason={reason}
          className="flex w-full max-w-[358px] flex-col items-center rounded-lg border-[1.5px] border-pink bg-surface px-[18px] pb-7 pt-5 tablet:max-w-[700px] tablet:rounded-[14px] tablet:px-12 tablet:pb-12 tablet:pt-9"
        >
          <StatusBadge
            tone="pink"
            className="min-h-7 rounded-md border-[rgba(255,34,97,0.9)] bg-bg px-4 py-1 font-sans text-[11.5px] font-semibold tablet:min-h-8 tablet:px-5 tablet:text-[13px]"
          >
            {t.authError.badge}
          </StatusBadge>

          <div className="mt-4 flex h-16 w-16 items-center justify-center rounded-pill bg-[rgba(255,34,97,0.12)] tablet:mt-5 tablet:h-24 tablet:w-24">
            <div className="flex h-[46px] w-[46px] items-center justify-center rounded-pill border-[1.5px] border-pink bg-bg text-pink tablet:h-[68px] tablet:w-[68px]">
              <AlertCircleIcon
                size={28}
                title={t.authError.iconLabel}
                className="h-7 w-7 tablet:h-10 tablet:w-10"
              />
            </div>
          </div>

          <h1
            id="auth-error-title"
            className="m-0 mt-4 text-center font-sans text-[20px] font-semibold leading-snug text-white tablet:mt-5 tablet:text-[25px]"
          >
            {t.authError.title}
          </h1>

          <p className="m-0 mt-2.5 max-w-[310px] text-center font-sans text-[13px] font-normal leading-5 text-muted tablet:mt-3.5 tablet:max-w-[572px] tablet:text-[15.5px] tablet:leading-[25px]">
            {t.authError.description}
          </p>

          <LoginTipBox className="mt-5 w-full tablet:mt-7 tablet:max-w-[532px]" />

          <div className="mt-6 flex w-full flex-col items-center justify-center gap-4 tablet:mt-12 tablet:flex-row tablet:gap-7">
            <Button
              variant="primary"
              size="lg"
              loading={isRetrying}
              disabled={isRetrying}
              onClick={handleRetry}
              className="min-h-[50px] w-full rounded-md border-surface font-sans text-[15px] font-medium tablet:min-h-[54px] tablet:w-[262px] tablet:text-[15.5px]"
            >
              {t.authError.retry}
            </Button>

            <Button
              variant="secondary"
              size="lg"
              disabled={isRetrying}
              onClick={handleBackHome}
              className="min-h-[48px] w-full rounded-md border-[rgba(237,207,170,0.65)] bg-input-bg font-sans text-[14.5px] font-normal text-beige hover:border-beige hover:bg-button-bg tablet:min-h-[54px] tablet:w-[262px] tablet:text-[15.5px]"
            >
              {t.authError.backHome}
            </Button>
          </div>
        </section>
      </main>
    </div>
  );
}
