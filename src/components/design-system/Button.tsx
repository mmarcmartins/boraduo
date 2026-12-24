import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  MouseEvent,
  ReactNode,
} from "react";
import { SpinnerIcon } from "./Icons";
import { useI18n } from "../../i18n";
import "./Button.scss";

export type ButtonVariant =
  | "primary"
  | "solid-pink"
  | "beige"
  | "secondary"
  | "danger"
  | "disabled"
  | "ghost";

export type ButtonSize = "sm" | "md" | "lg";

interface SharedButtonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  children?: ReactNode;
  className?: string;
}

export interface ButtonProps
  extends SharedButtonProps,
    Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  loading?: boolean;
  loadingLabel?: string;
}

export function Button({
  variant = "primary",
  size = "md",
  fullWidth = false,
  loading = false,
  loadingLabel,
  disabled = false,
  leftIcon,
  rightIcon,
  children,
  className = "",
  type = "button",
  onClick,
  ...rest
}: ButtonProps) {
  const { t } = useI18n();
  const isDisabled = disabled || loading || variant === "disabled";

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (isDisabled) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };

  const classes = [
    "bd-btn",
    `bd-btn--${variant}`,
    `bd-btn--${size}`,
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
      {loading ? (
        <span className="bd-btn__icon bd-btn__spinner">
          <SpinnerIcon size={16} />
        </span>
      ) : (
        leftIcon && <span className="bd-btn__icon">{leftIcon}</span>
      )}
      <span>{loading ? (loadingLabel ?? t.buttons.loading) : children}</span>
      {!loading && rightIcon && (
        <span className="bd-btn__icon">{rightIcon}</span>
      )}
    </button>
  );
}

export interface LinkButtonProps
  extends SharedButtonProps,
    Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "children"> {
  href: string;
  disabled?: boolean;
}

export function LinkButton({
  variant = "primary",
  size = "md",
  fullWidth = false,
  disabled = false,
  leftIcon,
  rightIcon,
  children,
  className = "",
  href,
  onClick,
  ...rest
}: LinkButtonProps) {
  const isDisabled = disabled || variant === "disabled";
  const classes = [
    "bd-btn",
    `bd-btn--${variant}`,
    `bd-btn--${size}`,
    fullWidth ? "bd-btn--full" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <a
      href={isDisabled ? undefined : href}
      className={classes}
      aria-disabled={isDisabled || undefined}
      tabIndex={isDisabled ? -1 : rest.tabIndex}
      onClick={(event) => {
        if (isDisabled) {
          event.preventDefault();
          return;
        }
        onClick?.(event);
      }}
      {...rest}
    >
      {leftIcon && <span className="bd-btn__icon">{leftIcon}</span>}
      <span>{children}</span>
      {rightIcon && <span className="bd-btn__icon">{rightIcon}</span>}
    </a>
  );
}
