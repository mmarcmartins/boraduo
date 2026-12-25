import { useEffect, useRef, useState } from "react";
import { MetaBalls } from "../../atoms/MetaBalls";
import { OAuthButton } from "../../atoms/OAuthButton";
import { StatusBadge } from "../../atoms/StatusBadge";
import { BenefitList } from "../../molecules/BenefitList";
import { HeaderLoggedOut } from "../HeaderLoggedOut";
import { useI18n } from "../../../i18n";
import type { AuthProvider } from "../../../types";
import { cn } from "../../../utils/cn";

export interface LoggedOutHomeProps {
  onOAuthStart?: (provider: AuthProvider) => void | Promise<void>;
  initialPendingProvider?: AuthProvider | null;
  termsHref?: string;
  className?: string;
}

const navigateToOAuthStart = (provider: AuthProvider) => {
  window.location.assign(
    `/api/auth/start?provider=${encodeURIComponent(provider)}`,
  );
};

export function LoggedOutHome({
  onOAuthStart,
  initialPendingProvider = null,
  termsHref = "/terms",
  className,
}: LoggedOutHomeProps) {
  const { t } = useI18n();
  const [pendingProvider, setPendingProvider] = useState<AuthProvider | null>(
    initialPendingProvider,
  );
  const pendingRef = useRef<AuthProvider | null>(initialPendingProvider);

  useEffect(() => {
    pendingRef.current = initialPendingProvider;
    setPendingProvider(initialPendingProvider);
  }, [initialPendingProvider]);

  const handleOAuthClick = (provider: AuthProvider) => {
    if (pendingRef.current !== null) return;
    pendingRef.current = provider;
    setPendingProvider(provider);

    try {
      const start = onOAuthStart ?? navigateToOAuthStart;
      const result = start(provider);
      if (result && typeof (result as Promise<void>).then === "function") {
        void (result as Promise<void>).catch(() => {
          pendingRef.current = null;
          setPendingProvider(null);
        });
      }
    } catch {
      pendingRef.current = null;
      setPendingProvider(null);
    }
  };

  const isLocked = pendingProvider !== null;

  return (
    <div
      className={cn(
        "relative flex min-h-screen w-full flex-col overflow-x-hidden bg-bg text-white",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 hidden overflow-hidden lg:block"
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

      <HeaderLoggedOut className="relative z-10 border-b-[rgba(57,58,62,0.45)] lg:min-h-[96px] lg:px-20 max-[768px]:min-h-[68px] max-[768px]:px-4" />

      <main className="relative z-10 mx-auto flex w-full max-w-[1760px] flex-1 flex-col items-center px-[22px] pb-8 pt-6 lg:grid lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:items-center lg:gap-x-16 lg:px-20 lg:py-12">
        <div className="flex w-full flex-col items-center">
          <div className="flex min-h-[52px] w-full max-w-[350px] items-center justify-center rounded-md border-2 border-black bg-beige px-4 py-2.5 lg:min-h-[58px] lg:max-w-[637px]">
            <p className="m-0 text-center font-sans text-[13.5px] font-light leading-snug text-black lg:text-[22px]">
              {t.landing.banner}
            </p>
          </div>

          <img
            src="/images/duos.png"
            alt={t.landing.illustrationAlt}
            width={774}
            height={513}
            className="mt-6 hidden h-auto w-full max-w-[774px] select-none object-contain lg:block"
          />
        </div>

        <div className="mt-5 flex w-full max-w-[342px] flex-1 flex-col items-center lg:mt-0 lg:max-w-[660px] lg:flex-none lg:items-start">
          <StatusBadge
            tone="beige"
            className="rounded-pill border-[rgba(237,207,170,0.85)] px-5 py-1.5 font-sans text-[12.5px] font-medium lg:py-2 lg:text-[13.5px]"
          >
            <span className="hidden lg:inline">{t.landing.promoDesktop}</span>
            <span className="lg:hidden">{t.landing.promoMobile}</span>
          </StatusBadge>

          <h1 className="m-0 mt-4 text-center font-sans text-[14.5px] font-normal leading-[21px] text-muted-light lg:mt-6 lg:text-left lg:text-[28px] lg:font-semibold lg:leading-[40px] lg:text-white">
            {t.landing.headline}
          </h1>

          <BenefitList className="mt-5 w-full lg:mt-10" />

          <div
            aria-hidden="true"
            className="mb-6 mt-9 hidden h-px w-full max-w-[560px] bg-[rgba(57,58,62,0.65)] lg:block"
          />

          <p className="m-0 mt-7 text-center font-sans text-[13.5px] font-medium text-beige lg:mt-0 lg:text-left lg:text-base">
            {t.landing.oauthPrompt}
          </p>

          <div
            role="group"
            aria-label={t.landing.oauthGroupLabel}
            className="mt-3.5 flex w-full flex-col gap-4 lg:mt-5 lg:flex-row lg:gap-6"
          >
            <OAuthButton
              provider="google"
              loading={pendingProvider === "google"}
              disabled={isLocked}
              onClick={() => handleOAuthClick("google")}
              className="min-h-[52px] w-full justify-center rounded-md font-sans text-[15px] font-medium lg:min-h-[54px] lg:w-[262px] lg:justify-start"
            />
            <OAuthButton
              provider="discord"
              loading={pendingProvider === "discord"}
              disabled={isLocked}
              onClick={() => handleOAuthClick("discord")}
              className="min-h-[52px] w-full justify-center rounded-md font-sans text-[15px] font-medium lg:min-h-[54px] lg:w-[262px] lg:justify-start"
            />
          </div>

          <footer className="mt-auto flex items-center justify-center gap-2.5 pt-10 font-sans text-[12.5px] lg:mt-6 lg:justify-start lg:pt-0 lg:text-[13.5px]">
            <span className="text-muted">{t.landing.footerPrivacy}</span>
            <span aria-hidden="true" className="text-blob">
              •
            </span>
            <a
              href={termsHref}
              className="font-medium text-beige underline decoration-[rgba(237,207,170,0.65)] underline-offset-4 transition-colors hover:text-beige-light"
            >
              {t.landing.footerTerms}
            </a>
          </footer>
        </div>
      </main>
    </div>
  );
}
