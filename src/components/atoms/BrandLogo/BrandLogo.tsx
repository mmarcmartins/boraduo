import { useI18n } from "../../../i18n";
import { cn } from "../../../utils/cn";

export interface BrandLogoProps {
  href?: string;
  size?: "sm" | "md";
  onNavigateHome?: () => void;
  className?: string;
}

const CONTAINER_CLASSES =
  "inline-flex items-center no-underline border-0 bg-transparent py-1 px-0 cursor-pointer shrink-0 max-[768px]:min-h-[44px]";

export function BrandLogo({
  href = "/",
  size = "md",
  onNavigateHome,
  className,
}: BrandLogoProps) {
  const { t } = useI18n();
  const textClasses = cn(
    "font-display font-normal tracking-[0.04em] bg-[linear-gradient(90deg,var(--color-beige)_35%,var(--color-blue)_85%)] bg-clip-text text-transparent [-webkit-text-fill-color:transparent]",
    size === "sm" ? "text-lg" : "text-xl max-[768px]:text-[0.78rem]",
    "leading-none max-[768px]:tracking-[0.02em]",
  );

  if (onNavigateHome) {
    return (
      <button
        type="button"
        className={cn(CONTAINER_CLASSES, className)}
        onClick={onNavigateHome}
        aria-label={t.brand.homeAriaLabel}
      >
        <span className={textClasses}>{t.brand.name}</span>
      </button>
    );
  }

  return (
    <a
      href={href}
      className={cn(CONTAINER_CLASSES, className)}
      aria-label={t.brand.homeAriaLabel}
    >
      <span className={textClasses}>{t.brand.name}</span>
    </a>
  );
}
