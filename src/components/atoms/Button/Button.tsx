import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  MouseEvent,
  ReactNode,
} from "react";
import { SpinnerIcon } from "../Icons";
import { useI18n } from "../../../i18n";
import { cn } from "../../../utils/cn";

export type ButtonVariant =
  | "primary"
  | "solid-pink"
  | "beige"
  | "secondary"
  | "danger"
  | "disabled"
  | "ghost";

export type ButtonSize = "sm" | "md" | "lg";

const BASE_CLASSES =
  "relative inline-flex items-center justify-center gap-2 font-ui font-semibold leading-[1.2] no-underline rounded-md border border-transparent cursor-pointer select-none whitespace-nowrap transition-[transform,translate,box-shadow,background-color,border-color,color,opacity] duration-[140ms] ease-[ease] max-[768px]:min-h-[44px] max-[768px]:min-w-[44px]";

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "min-h-[36px] px-4 text-xs leading-[1.2]",
  md: "min-h-[44px] px-5 text-sm leading-[1.2]",
  lg: "min-h-[50px] px-6 text-md leading-[1.2]",
};

const DISABLED_CLASSES =
  "bg-surface-alt text-muted border-blob shadow-none opacity-55 cursor-not-allowed transform-none";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-button-bg text-white border-black shadow-offset-pink hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_0_var(--color-pink)] active:translate-x-[4px] active:translate-y-[4px] active:shadow-[0_0_0_0_var(--color-pink)]",
  "solid-pink":
    "bg-pink text-white border-black shadow-offset-pink-dark hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_0_var(--color-pink-dark)] active:translate-x-[4px] active:translate-y-[4px] active:shadow-[0_0_0_0_var(--color-pink-dark)]",
  beige:
    "bg-beige text-bg border-black shadow-offset-pink hover:bg-beige-light hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_0_var(--color-pink)] active:translate-x-[4px] active:translate-y-[4px] active:shadow-[0_0_0_0_var(--color-pink)]",
  secondary:
    "bg-surface-alt text-beige border-[rgba(237,207,170,0.55)] hover:border-beige hover:bg-button-bg",
  danger:
    "bg-bg text-pink border-[1.5px] border-pink hover:bg-[rgba(255,34,97,0.14)]",
  disabled: DISABLED_CLASSES,
  ghost:
    "bg-transparent text-muted border-transparent hover:text-white hover:bg-[rgba(57,58,62,0.45)]",
};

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
  className,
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

  return (
    <button
      type={type}
      className={cn(
        BASE_CLASSES,
        SIZE_CLASSES[size],
        isDisabled ? DISABLED_CLASSES : VARIANT_CLASSES[variant],
        isDisabled && variant === "danger" && "border-[1.5px]",
        fullWidth && "w-full",
        className,
      )}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      onClick={handleClick}
      {...rest}
    >
      {loading ? (
        <span className="inline-flex items-center justify-center shrink-0 animate-bd-spin">
          <SpinnerIcon size={16} />
        </span>
      ) : (
        leftIcon && (
          <span className="inline-flex items-center justify-center shrink-0">
            {leftIcon}
          </span>
        )
      )}
      <span>{loading ? (loadingLabel ?? t.buttons.loading) : children}</span>
      {!loading && rightIcon && (
        <span className="inline-flex items-center justify-center shrink-0">
          {rightIcon}
        </span>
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
  className,
  href,
  onClick,
  ...rest
}: LinkButtonProps) {
  const isDisabled = disabled || variant === "disabled";

  return (
    <a
      href={isDisabled ? undefined : href}
      className={cn(
        BASE_CLASSES,
        SIZE_CLASSES[size],
        isDisabled ? DISABLED_CLASSES : VARIANT_CLASSES[variant],
        isDisabled && variant === "danger" && "border-[1.5px]",
        fullWidth && "w-full",
        className,
      )}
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
      {leftIcon && (
        <span className="inline-flex items-center justify-center shrink-0">
          {leftIcon}
        </span>
      )}
      <span>{children}</span>
      {rightIcon && (
        <span className="inline-flex items-center justify-center shrink-0">
          {rightIcon}
        </span>
      )}
    </a>
  );
}
