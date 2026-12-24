import { useI18n } from "../../../i18n";
import { cn } from "../../../utils/cn";

export type BenefitListVariant = "responsive" | "desktop" | "mobile";

export interface BenefitListProps {
  variant?: BenefitListVariant;
  className?: string;
}

const BENEFIT_ITEMS = [
  { key: "sameGames", dotClass: "bg-pink" },
  { key: "quickSwap", dotClass: "bg-beige" },
  { key: "instantMatch", dotClass: "bg-blue" },
] as const;

export function BenefitList({
  variant = "responsive",
  className,
}: BenefitListProps) {
  const { t } = useI18n();

  const isDesktopOnly = variant === "desktop";
  const isMobileOnly = variant === "mobile";

  return (
    <ul
      aria-label={t.landing.benefitsLabel}
      className={cn(
        "m-0 flex list-none flex-col p-0",
        isDesktopOnly && "gap-6",
        isMobileOnly && "gap-2.5",
        variant === "responsive" && "gap-2.5 tablet:gap-6",
        className,
      )}
    >
      {BENEFIT_ITEMS.map(({ key, dotClass }) => {
        const benefit = t.landing.benefits[key];

        return (
          <li
            key={key}
            className={cn(
              "flex min-w-0",
              isDesktopOnly && "items-start gap-3.5",
              isMobileOnly &&
                "min-h-[46px] items-center gap-3 rounded-[10px] border border-blob bg-surface px-4 py-2.5",
              variant === "responsive" &&
                "min-h-[46px] items-center gap-3 rounded-[10px] border border-blob bg-surface px-4 py-2.5 tablet:min-h-0 tablet:items-start tablet:gap-3.5 tablet:rounded-none tablet:border-0 tablet:bg-transparent tablet:p-0",
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "h-2.5 w-2.5 shrink-0 rounded-pill",
                dotClass,
                isDesktopOnly && "mt-[7px]",
                variant === "responsive" && "tablet:mt-[7px]",
              )}
            />
            <div className="flex min-w-0 flex-col gap-0.5">
              <span
                className={cn(
                  "font-sans text-white",
                  isDesktopOnly && "text-[16.5px] font-semibold leading-6",
                  isMobileOnly && "text-[13.5px] font-medium leading-snug",
                  variant === "responsive" &&
                    "text-[13.5px] font-medium leading-snug tablet:text-[16.5px] tablet:font-semibold tablet:leading-6",
                )}
              >
                {benefit.title}
              </span>
              {!isMobileOnly && (
                <span
                  className={cn(
                    "font-sans text-[14.5px] font-normal leading-6 text-muted",
                    variant === "responsive" && "hidden tablet:block",
                  )}
                >
                  {benefit.description}
                </span>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
