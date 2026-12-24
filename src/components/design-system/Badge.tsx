import type { ReactNode } from "react";
import "./ChipBadge.scss";

export type StatusBadgeTone =
  | "beige"
  | "pink"
  | "blue"
  | "lime"
  | "gold"
  | "neutral";

export interface StatusBadgeProps {
  children: ReactNode;
  tone?: StatusBadgeTone;
  dot?: boolean;
  className?: string;
}

export function StatusBadge({
  children,
  tone = "beige",
  dot = false,
  className = "",
}: StatusBadgeProps) {
  return (
    <span
      className={["bd-badge", `bd-badge--${tone}`, className]
        .filter(Boolean)
        .join(" ")}
    >
      {dot && <span className="bd-badge__dot" aria-hidden="true" />}
      <span>{children}</span>
    </span>
  );
}
