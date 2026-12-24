import { useI18n } from "../../../i18n";
import "./Headers.scss";

export interface LanguageSwitcherProps {
  className?: string;
}

export function LanguageSwitcher({ className = "" }: LanguageSwitcherProps) {
  const { locale, setLocale, t } = useI18n();

  return (
    <div
      role="group"
      aria-label={t.language.groupLabel}
      className={["bd-lang-switcher", className].filter(Boolean).join(" ")}
    >
      <button
        type="button"
        className={[
          "bd-lang-switcher__btn",
          locale === "pt-BR" ? "bd-lang-switcher__btn--active" : "",
        ]
          .filter(Boolean)
          .join(" ")}
        aria-pressed={locale === "pt-BR"}
        onClick={() => setLocale("pt-BR")}
      >
        <span className="bd-lang-switcher__label-desktop">
          {t.language.ptDesktop}
        </span>
        <span className="bd-lang-switcher__label-mobile">
          {t.language.ptMobile}
        </span>
      </button>
      <button
        type="button"
        className={[
          "bd-lang-switcher__btn",
          locale === "en" ? "bd-lang-switcher__btn--active" : "",
        ]
          .filter(Boolean)
          .join(" ")}
        aria-pressed={locale === "en"}
        onClick={() => setLocale("en")}
      >
        <span className="bd-lang-switcher__label-desktop">
          {t.language.enDesktop}
        </span>
        <span className="bd-lang-switcher__label-mobile">
          {t.language.enMobile}
        </span>
      </button>
    </div>
  );
}
