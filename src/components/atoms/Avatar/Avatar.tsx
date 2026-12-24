import { DefaultAvatarIcon } from "../Icons";
import { cn } from "../../../utils/cn";

export type AvatarSize = "sm" | "md" | "lg";
export type AvatarRingTone = "beige" | "blue" | "lime" | "none";

export type AvatarProps = (
  | { variant: "initials"; nickname: string }
  | { variant: "default" }
) & {
  size?: AvatarSize;
  ringTone?: AvatarRingTone;
  className?: string;
  label?: string;
};

const ICON_SIZE_BY_AVATAR: Record<AvatarSize, number> = {
  sm: 18,
  md: 24,
  lg: 40,
};

const SIZE_CLASSES: Record<AvatarSize, string> = {
  sm: "w-[28px] h-[28px] text-[0.6875rem]",
  md: "w-[40px] h-[40px] text-[0.875rem]",
  lg: "w-[64px] h-[64px] text-[1.25rem]",
};

const RING_CLASSES: Record<AvatarRingTone, string> = {
  beige: "border-beige",
  blue: "border-blue",
  lime: "border-lime",
  none: "border-blob",
};

export function deriveAvatarInitials(nickname: string): string {
  const cleaned = nickname.trim();
  if (!cleaned) {
    return "BD";
  }
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase();
}

export function Avatar(props: AvatarProps) {
  const { size = "md", ringTone = "beige", className, label } = props;

  const ariaLabel =
    label ?? (props.variant === "initials" ? props.nickname : undefined);

  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-pill bg-surface-alt text-muted-light font-ui font-bold tracking-[0.04em] shrink-0 overflow-hidden border-2 border-transparent",
        SIZE_CLASSES[size],
        RING_CLASSES[ringTone],
        props.variant === "initials" && "bg-button-bg text-beige-light",
        className,
      )}
      role={ariaLabel ? "img" : undefined}
      aria-label={ariaLabel}
      aria-hidden={ariaLabel ? undefined : true}
    >
      {props.variant === "initials" ? (
        deriveAvatarInitials(props.nickname)
      ) : (
        <DefaultAvatarIcon size={ICON_SIZE_BY_AVATAR[size]} />
      )}
    </span>
  );
}
