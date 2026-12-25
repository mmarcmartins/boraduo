import { useI18n } from "../../../i18n";
import { cn } from "../../../utils/cn";

export interface LoginTipBoxProps {
  tip?: string;
  className?: string;
}

export function LoginTipBox({ tip, className }: LoginTipBoxProps) {
  const { t } = useI18n();

  return (
    <div
      role="note"
      aria-label={t.authError.tipLabel}
      className={cn(
        "flex min-h-11 w-full items-center justify-center rounded-md border border-blob bg-bg px-3.5 py-2.5 text-center font-sans text-[12.5px] font-normal leading-snug text-muted-light tablet:min-h-12 tablet:px-4 tablet:py-3 tablet:text-[13px]",
        className,
      )}
    >
      <p className="m-0">{tip ?? t.authError.tip}</p>
    </div>
  );
}
