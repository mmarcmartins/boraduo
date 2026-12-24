import type { ButtonHTMLAttributes, MouseEvent, ReactNode } from "react";
import { DiscordIcon, GoogleIcon, SpinnerIcon } from "../Icons";
import { useI18n } from "../../../i18n";
import { cn } from "../../../utils/cn";

export type OAuthProvider = "google" | "discord";

export interface OAuthButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  provider: OAuthProvider;
  loading?: boolean;
  fullWidth?: boolean;
  children?: ReactNode;
}

const BASE_CLASSES =
  "relative inline-flex items-center justify-start gap-3 min-h-[44px] pl-3 pr-5 font-ui text-sm font-semibold leading-[1.2] no-underline rounded-md border border-transparent cursor-pointer select-none whitespace-nowrap transition-[transform,translate,box-shadow,background-color,border-color,color,opacity] duration-[140ms] ease-[ease] max-[768px]:min-h-[44px] max-[768px]:min-w-[44px]";

const DISABLED_CLASSES =
  "bg-surface-alt text-muted border-blob shadow-none opacity-55 cursor-not-allowed transform-none";

const PROVIDER_CLASSES: Record<OAuthProvider, string> = {
  google:
    "bg-button-bg text-white border-black shadow-offset-pink hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_0_var(--color-pink)] active:translate-x-[4px] active:translate-y-[4px] active:shadow-[0_0_0_0_var(--color-pink)]",
  discord:
    "bg-surface text-white border-[1.5px] border-blue shadow-offset-blue hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_0_var(--color-blue)] active:translate-x-[4px] active:translate-y-[4px] active:shadow-[0_0_0_0_var(--color-blue)]",
};

export function OAuthButton({
  provider,
  loading = false,
  disabled = false,
  fullWidth = false,
  children,
  className,
  type = "button",
  onClick,
  ...rest
}: OAuthButtonProps) {
  const { t } = useI18n();
  const isDisabled = disabled || loading;

  const defaultLabel =
    provider === "google" ? t.buttons.signInGoogle : t.buttons.signInDiscord;

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (isDisabled) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };

  return (
    <button
      type={type}
      className={cn(
        BASE_CLASSES,
        isDisabled ? DISABLED_CLASSES : PROVIDER_CLASSES[provider],
        isDisabled && provider === "discord" && "border-[1.5px]",
        fullWidth && "w-full",
        className,
      )}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      onClick={handleClick}
      {...rest}
    >
      <span className="inline-flex items-center justify-center shrink-0">
        {loading ? (
          <span className="inline-flex animate-bd-spin">
            <SpinnerIcon size={18} />
          </span>
        ) : provider === "google" ? (
          <GoogleIcon size={24} />
        ) : (
          <DiscordIcon size={24} />
        )}
      </span>
      <span>{children ?? defaultLabel}</span>
    </button>
  );
}
