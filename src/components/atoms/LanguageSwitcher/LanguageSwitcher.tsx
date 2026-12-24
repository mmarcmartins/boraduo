import { useI18n } from "../../../i18n";
import { cn } from "../../../utils/cn";

export interface LanguageSwitcherProps {
  className?: string;
}

const BUTTON_BASE_CLASSES =
  "inline-flex items-center justify-center min-h-[30px] px-[10px] rounded-sm border border-transparent bg-transparent text-muted font-ui text-xs font-semibold cursor-pointer transition-[background-color,border-color,color] duration-[140ms] ease-[ease] max-[768px]:min-h-[36px] max-[768px]:min-w-[30px] max-[768px]:px-[6px] max-[768px]:text-[0.7rem]";

const BUTTON_ACTIVE_CLASSES = "bg-surface-alt border-beige text-beige";

export function LanguageSwitcher({ className }: LanguageSwitcherProps) {
  const { locale, setLocale, t } = useI18n();

  return (
    <div
      role="group"
      aria-label={t.language.groupLabel}
      className={cn(
        "inline-flex items-center gap-[2px] p-[3px] rounded-md bg-surface border border-blob shrink-0 max-[768px]:p-[2px]",
        className,
      )}
    >
      <button
        type="button"
        className={cn(
          BUTTON_BASE_CLASSES,
          locale === "pt-BR" ? BUTTON_ACTIVE_CLASSES : "hover:text-white",
        )}
        aria-pressed={locale === "pt-BR"}
        onClick={() => setLocale("pt-BR")}
      >
        <span className="max-[768px]:hidden">{t.language.ptDesktop}</span>
        <span className="hidden max-[768px]:inline">{t.language.ptMobile}</span>
      </button>
      <button
        type="button"
        className={cn(
          BUTTON_BASE_CLASSES,
          locale === "en" ? BUTTON_ACTIVE_CLASSES : "hover:text-white",
        )}
        aria-pressed={locale === "en"}
        onClick={() => setLocale("en")}
      >
        <span className="max-[768px]:hidden">{t.language.enDesktop}</span>
        <span className="hidden max-[768px]:inline">{t.language.enMobile}</span>
      </button>
    </div>
  );
}
