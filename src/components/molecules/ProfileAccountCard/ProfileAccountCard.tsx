import { useRef, useState } from "react";
import { Button } from "@atoms/Button";
import { CopyIcon, SecurityIcon } from "@atoms/Icons";
import { useI18n } from "@i18n";
import { cn } from "@utils/cn";

export const PROFILE_SUPPORT_EMAIL = "suporte@boraduo.com";

export interface ProfileAccountCardProps {
  supportEmail?: string;
  termsHref?: string;
  signingOut?: boolean;
  disabled?: boolean;
  onSignOut: () => void;
  onRequestDeleteAccount: () => void;
  className?: string;
}

export function ProfileAccountCard({
  supportEmail = PROFILE_SUPPORT_EMAIL,
  termsHref = "/terms",
  signingOut = false,
  disabled = false,
  onSignOut,
  onRequestDeleteAccount,
  className,
}: ProfileAccountCardProps) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  const handleCopyEmail = async () => {
    setCopied(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopied(false);
    }, 2000);

    try {
      await navigator.clipboard?.writeText(supportEmail);
    } catch {}
  };

  return (
    <section
      aria-labelledby="profile-account-card-title"
      className={cn(
        "flex w-full flex-col gap-5 rounded-[14px] border-[1.5px] border-blob bg-surface p-5 tablet:p-6",
        className,
      )}
    >
      <h2
        id="profile-account-card-title"
        className="m-0 font-sans text-[18px] font-semibold leading-snug text-white"
      >
        {t.profile.accountCardTitle}
      </h2>

      <div
        role="note"
        className="flex items-start gap-3 rounded-lg border border-blob bg-bg px-4 py-3 text-muted-light"
      >
        <SecurityIcon
          size={18}
          className="mt-0.5 shrink-0 text-beige"
          title={t.icons.security}
        />
        <p className="m-0 font-sans text-xs leading-relaxed text-muted-light tablet:text-[13px]">
          {t.profile.privacyNotice}
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <a
          href={termsHref}
          className="inline-flex w-fit items-center font-ui text-sm font-medium text-beige underline underline-offset-4 transition-colors duration-[140ms] ease-[ease] hover:text-beige-light"
        >
          {t.profile.termsLink}
        </a>

        <div className="flex min-h-[44px] w-full items-center justify-between gap-2 rounded-md border border-blob bg-bg pl-3.5 pr-1.5">
          <a
            href={`mailto:${supportEmail}`}
            className="min-w-0 truncate font-sans text-[13px] font-medium text-white no-underline transition-colors duration-[140ms] ease-[ease] hover:text-blue"
          >
            {supportEmail}
          </a>

          <button
            type="button"
            onClick={handleCopyEmail}
            aria-label={t.profile.supportEmailCopyAria}
            title={t.profile.supportEmailCopyAria}
            className={cn(
              "inline-flex min-h-[36px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-sm border-0 bg-transparent px-2.5 font-sans text-xs font-semibold transition-colors duration-[140ms] ease-[ease] hover:bg-button-bg",
              copied ? "text-lime" : "text-blue",
            )}
          >
            <CopyIcon size={15} />
            {copied && <span>{t.profile.supportEmailCopied}</span>}
          </button>
        </div>

        <span className="sr-only" role="status" aria-live="polite">
          {copied ? t.profile.supportEmailCopied : ""}
        </span>
      </div>

      <div className="h-px w-full bg-blob" aria-hidden="true" />

      <div className="flex flex-col gap-3">
        <Button
          variant="secondary"
          size="md"
          fullWidth
          loading={signingOut}
          loadingLabel={t.profile.signingOut}
          disabled={disabled || signingOut}
          onClick={onSignOut}
        >
          {t.profile.signOut}
        </Button>

        <Button
          variant="danger"
          size="sm"
          fullWidth
          disabled={disabled || signingOut}
          onClick={onRequestDeleteAccount}
          className="border-blob text-pink hover:border-pink"
        >
          {t.profile.deleteAccount}
        </Button>
      </div>
    </section>
  );
}
