import { DefaultAvatarIcon } from "./Icons";
import "./Avatar.scss";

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
  const { size = "md", ringTone = "beige", className = "", label } = props;
  const classes = [
    "bd-avatar",
    `bd-avatar--${size}`,
    `bd-avatar--ring-${ringTone}`,
    props.variant === "initials" ? "bd-avatar--initials" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const ariaLabel =
    label ?? (props.variant === "initials" ? props.nickname : undefined);

  return (
    <span
      className={classes}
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
