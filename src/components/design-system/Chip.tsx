import { CloseIcon } from "./Icons";
import { useI18n } from "../../i18n";
import "./ChipBadge.scss";

export type GameChipVariant = "dark" | "pink-outline" | "beige";

export interface GameChipProps {
  label: string;
  variant?: GameChipVariant;
  size?: "sm" | "md";
  removable?: boolean;
  onRemove?: () => void;
  className?: string;
}

export function GameChip({
  label,
  variant = "pink-outline",
  size = "md",
  removable = false,
  onRemove,
  className = "",
}: GameChipProps) {
  const { t } = useI18n();

  return (
    <span
      className={[
        "bd-chip",
        `bd-chip--${variant}`,
        `bd-chip--${size}`,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <span>{label}</span>
      {removable && (
        <button
          type="button"
          className="bd-chip__remove"
          onClick={onRemove}
          aria-label={`${t.forms.removeChipAria} ${label}`}
        >
          <CloseIcon size={12} />
        </button>
      )}
    </span>
  );
}
