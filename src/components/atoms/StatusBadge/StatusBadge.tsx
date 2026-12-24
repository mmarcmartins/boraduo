import type { ReactNode } from "react";
import { cn } from "../../../utils/cn";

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

const TONE_CLASSES: Record<StatusBadgeTone, { badge: string; dot: string }> = {
  beige: {
    badge: "bg-surface text-beige border-[rgba(237,207,170,0.65)]",
    dot: "bg-beige",
  },
  pink: {
    badge: "bg-surface text-pink border-pink",
    dot: "bg-pink",
  },
  blue: {
    badge: "bg-surface text-blue border-blue",
    dot: "bg-blue",
  },
  lime: {
    badge: "bg-surface text-lime border-lime",
    dot: "bg-lime",
  },
  gold: {
    badge: "bg-surface text-gold border-gold",
    dot: "bg-gold",
  },
  neutral: {
    badge: "bg-surface-alt text-muted-light border-blob",
    dot: "bg-muted",
  },
};

export function StatusBadge({
  children,
  tone = "beige",
  dot = false,
  className,
}: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-[6px] py-[5px] px-3 rounded-md font-ui text-xs font-semibold leading-[1.2] whitespace-nowrap border border-transparent",
        TONE_CLASSES[tone].badge,
        className,
      )}
    >
      {dot && (
        <span
          className={cn("w-2 h-2 rounded-pill shrink-0", TONE_CLASSES[tone].dot)}
          aria-hidden="true"
        />
      )}
      <span>{children}</span>
    </span>
  );
}
