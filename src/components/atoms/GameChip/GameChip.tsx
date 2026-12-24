import { CloseIcon } from "../Icons";
import { useI18n } from "../../../i18n";
import { cn } from "../../../utils/cn";

export type GameChipVariant = "dark" | "pink-outline" | "beige";

export interface GameChipProps {
  label: string;
  variant?: GameChipVariant;
  size?: "sm" | "md";
  removable?: boolean;
  onRemove?: () => void;
  className?: string;
}

const SIZE_CLASSES: Record<"sm" | "md", string> = {
  sm: "py-[6px] px-3 text-xs leading-[1.2]",
  md: "py-2 px-[14px] text-sm leading-[1.2]",
};

const VARIANT_CLASSES: Record<GameChipVariant, string> = {
  dark: "bg-surface text-white border border-blob",
  "pink-outline": "bg-surface text-white border border-pink",
  beige: "bg-beige text-bg border border-beige",
};

export function GameChip({
  label,
  variant = "pink-outline",
  size = "md",
  removable = false,
  onRemove,
  className,
}: GameChipProps) {
  const { t } = useI18n();

  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-md font-ui font-semibold leading-[1.2] whitespace-nowrap",
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className,
      )}
    >
      <span>{label}</span>
      {removable && (
        <button
          type="button"
          className="inline-flex items-center justify-center w-[20px] h-[20px] p-0 -mr-1 border-0 rounded-pill bg-transparent text-inherit cursor-pointer opacity-85 transition-[opacity,background-color] duration-[140ms] ease-[ease] hover:opacity-100 hover:bg-[rgba(255,255,255,0.14)] max-[768px]:relative max-[768px]:after:content-[''] max-[768px]:after:absolute max-[768px]:after:-inset-[12px]"
          onClick={onRemove}
          aria-label={`${t.forms.removeChipAria} ${label}`}
        >
          <CloseIcon size={12} />
        </button>
      )}
    </span>
  );
}
