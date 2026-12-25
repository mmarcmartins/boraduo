import { useEffect, useRef, useState } from "react";
import { Button } from "../../atoms/Button";
import { CopyIcon, SecurityIcon } from "../../atoms/Icons";
import { MetaBalls } from "../../atoms/MetaBalls";
import { StatusBadge } from "../../atoms/StatusBadge";
import { HeaderLoggedOut } from "../HeaderLoggedOut";
import { useI18n } from "../../../i18n";
import type { SuspensionInfo } from "../../../types";
import { formatSuspensionDeadline } from "../../../utils/auth/routing";
import { cn } from "../../../utils/cn";

export const DEFAULT_SUPPORT_EMAIL = "suporte@boraduo.com";

export interface SuspendedAccountViewProps {
  suspension: SuspensionInfo;
  supportEmail?: string;
  onCopyEmail?: (email: string) => void | Promise<void>;
  onSignOut?: () => void | Promise<void>;
  initialSigningOut?: boolean;
  className?: string;
}

async function copyTextSafely(text: string): Promise<void> {
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }
  } catch {}

  if (typeof document === "undefined") return;
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand?.("copy");
    document.body.removeChild(textarea);
  } catch {}
}

function CheckIcon() {
  return (
    <svg
      width={15}
      height={15}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M5 13l4.5 4.5L19 7"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SuspendedAccountView({
  suspension,
  supportEmail = DEFAULT_SUPPORT_EMAIL,
  onCopyEmail,
  onSignOut,
  initialSigningOut = false,
  className,
}: SuspendedAccountViewProps) {
  const { locale, t } = useI18n();
  const [copied, setCopied] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(initialSigningOut);
  const copyTimerRef = useRef<number | null>(null);
  const signingOutRef = useRef(initialSigningOut);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const deadlineText = formatSuspensionDeadline(
    suspension,
    locale,
    t.suspended,
  );

  const handleCopyEmail = async () => {
    setCopied(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopied(false);
    }, 2000);

    await copyTextSafely(supportEmail);

    if (onCopyEmail) {
      try {
        await onCopyEmail(supportEmail);
      } catch {}
    }
  };

  const handleSignOut = async () => {
    if (signingOutRef.current) return;
    signingOutRef.current = true;
    setIsSigningOut(true);

    if (onSignOut) {
      try {
        await onSignOut();
      } catch {
        signingOutRef.current = false;
        setIsSigningOut(false);
      }
      return;
    }

    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "same-origin",
        headers: { accept: "application/json" },
      });
    } finally {
      window.location.assign("/");
    }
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

      <HeaderLoggedOut className="relative z-10 border-b-[rgba(57,58,62,0.45)] lg:min-h-[96px] lg:px-20 max-[768px]:min-h-[64px] max-[768px]:px-4" />

      <main className="relative z-10 flex w-full flex-1 flex-col items-center justify-start px-4 pb-10 pt-5 tablet:justify-center tablet:px-8 tablet:py-12">
        <section
          aria-labelledby="suspended-account-title"
          data-suspension-kind={suspension.kind}
          className="flex w-full max-w-[358px] flex-col items-center rounded-lg border-[1.5px] border-pink bg-surface px-[18px] pb-7 pt-5 tablet:max-w-[700px] tablet:rounded-[14px] tablet:px-12 tablet:pb-12 tablet:pt-8"
        >
          <StatusBadge
            tone="pink"
            className="min-h-7 rounded-md border-[rgba(255,34,97,0.9)] bg-bg px-4 py-1 font-sans text-[11.5px] font-semibold tablet:min-h-8 tablet:px-5 tablet:text-[13px]"
          >
            {t.suspended.badge}
          </StatusBadge>

          <div className="mt-4 flex h-[68px] w-[68px] items-center justify-center rounded-pill bg-[rgba(255,34,97,0.12)] tablet:mt-4 tablet:h-[88px] tablet:w-[88px]">
            <div className="flex h-14 w-14 items-center justify-center rounded-pill border-2 border-pink bg-bg text-pink tablet:h-16 tablet:w-16">
              <SecurityIcon
                size={22}
                className="h-[22px] w-[22px] tablet:h-6 tablet:w-6"
              />
            </div>
          </div>

          <h1
            id="suspended-account-title"
            className="m-0 mt-4 text-center font-sans text-[20px] font-semibold leading-snug text-white tablet:mt-5 tablet:text-[25px]"
          >
            {t.suspended.title}
          </h1>

          <p className="m-0 mt-2.5 max-w-[310px] text-center font-sans text-[13px] font-normal leading-[19px] text-muted tablet:mt-3 tablet:max-w-[572px] tablet:text-[15px] tablet:leading-6">
            {t.suspended.description}
          </p>

          <div
            data-testid="suspension-deadline"
            className="mt-4 flex min-h-[38px] w-full max-w-[286px] items-center justify-center rounded-md border border-[rgba(237,207,170,0.65)] bg-bg px-4 py-2 text-center font-sans text-[13px] font-semibold text-beige tablet:mt-6 tablet:min-h-[42px] tablet:max-w-[360px] tablet:text-[14.5px]"
          >
            {deadlineText}
          </div>

          <p className="m-0 mt-5 text-center font-sans text-xs font-normal text-muted-light tablet:mt-6 tablet:text-[13.5px]">
            {t.suspended.appealLabel}
          </p>

          <div className="mt-2.5 flex min-h-[44px] w-full items-center justify-between gap-2 rounded-md border-[1.5px] border-blue bg-bg pl-3.5 pr-1.5 tablet:mt-3 tablet:max-w-[380px] tablet:pl-[18px] tablet:pr-2">
            <span className="min-w-0 truncate font-sans text-[12.5px] font-semibold text-white tablet:text-[14.5px]">
              {supportEmail}
            </span>

            <div className="flex shrink-0 items-center gap-2">
              <span
                aria-hidden="true"
                className="h-6 w-px shrink-0 bg-blob"
              />
              <button
                type="button"
                onClick={handleCopyEmail}
                title={t.suspended.copyAria}
                aria-label={
                  copied
                    ? `${t.suspended.copied} ${supportEmail}`
                    : `${t.suspended.copy} ${supportEmail}`
                }
                className={cn(
                  "inline-flex min-h-[36px] min-w-[76px] cursor-pointer items-center justify-center gap-1.5 rounded-sm border-0 bg-transparent px-2 font-sans text-xs font-semibold transition-colors duration-[140ms] ease-[ease] hover:bg-button-bg tablet:min-w-[84px] tablet:text-[13.5px]",
                  copied ? "text-lime" : "text-blue",
                )}
              >
                {copied ? <CheckIcon /> : <CopyIcon size={15} />}
                <span>{copied ? t.suspended.copied : t.suspended.copy}</span>
              </button>
            </div>
          </div>

          <span className="sr-only" role="status" aria-live="polite">
            {copied ? t.suspended.copied : ""}
          </span>

          <Button
            variant="danger"
            size="lg"
            loading={isSigningOut}
            disabled={isSigningOut}
            onClick={handleSignOut}
            className="mt-10 min-h-[48px] w-full rounded-md font-sans text-[14.5px] font-medium tablet:mt-10 tablet:min-h-[52px] tablet:w-[280px] tablet:text-[15.5px]"
          >
            {t.suspended.signOut}
          </Button>
        </section>
      </main>
    </div>
  );
}
