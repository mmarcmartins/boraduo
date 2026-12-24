import { useI18n } from "../../../i18n";
import "./Headers.scss";

export interface BrandLogoProps {
  href?: string;
  size?: "sm" | "md";
  onNavigateHome?: () => void;
  className?: string;
}

export function BrandLogo({
  href = "/",
  size = "md",
  onNavigateHome,
  className = "",
}: BrandLogoProps) {
  const { t } = useI18n();
  const classes = [
    "bd-brand",
    size === "sm" ? "bd-brand--sm" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  if (onNavigateHome) {
    return (
      <button
        type="button"
        className={classes}
        onClick={onNavigateHome}
        aria-label={t.brand.homeAriaLabel}
      >
        <span className="bd-brand__text">{t.brand.name}</span>
      </button>
    );
  }

  return (
    <a href={href} className={classes} aria-label={t.brand.homeAriaLabel}>
      <span className="bd-brand__text">{t.brand.name}</span>
    </a>
  );
}
