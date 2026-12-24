import type { ButtonHTMLAttributes, MouseEvent, ReactNode } from "react";
import { DiscordIcon, GoogleIcon, SpinnerIcon } from "./Icons";
import { useI18n } from "../../i18n";
import "./Button.scss";

export type OAuthProvider = "google" | "discord";

export interface OAuthButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  provider: OAuthProvider;
  loading?: boolean;
  fullWidth?: boolean;
  children?: ReactNode;
}

export function OAuthButton({
  provider,
  loading = false,
  disabled = false,
  fullWidth = false,
  children,
  className = "",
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

  const classes = [
    "bd-btn",
    "bd-btn--md",
    provider === "google" ? "bd-btn--oauth-google" : "bd-btn--oauth-discord",
    fullWidth ? "bd-btn--full" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      type={type}
      className={classes}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      onClick={handleClick}
      {...rest}
    >
      <span className="bd-btn__icon">
        {loading ? (
          <span className="bd-btn__spinner">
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
