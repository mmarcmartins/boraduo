import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { cn } from "../../../utils/cn";

export interface TooltipProps {
  content: ReactNode;
  placement?: "top" | "bottom";
  open?: boolean;
  defaultOpen?: boolean;
  children: (triggerProps: {
    "aria-describedby"?: string;
    onClick: () => void;
  }) => ReactNode;
  className?: string;
}

export function Tooltip({
  content,
  placement = "top",
  open: controlledOpen,
  defaultOpen = false,
  children,
  className,
}: TooltipProps) {
  const tooltipId = useId();
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [tapped, setTapped] = useState(defaultOpen);
  const containerRef = useRef<HTMLSpanElement>(null);

  const isControlled = controlledOpen !== undefined;
  const isOpen = isControlled ? controlledOpen : hovered || focused || tapped;

  // eslint-disable-next-line no-restricted-syntax -- register document pointerdown/keydown dismissal listeners
  useEffect(() => {
    if (!isOpen || isControlled) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setHovered(false);
        setFocused(false);
        setTapped(false);
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setHovered(false);
        setFocused(false);
        setTapped(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [isOpen, isControlled]);

  return (
    <span
      ref={containerRef}
      className={cn("relative inline-flex items-center", className)}
      onMouseEnter={() => {
        if (!isControlled) setHovered(true);
      }}
      onMouseLeave={() => {
        if (!isControlled) setHovered(false);
      }}
      onFocus={() => {
        if (!isControlled) setFocused(true);
      }}
      onBlur={(event) => {
        if (
          !isControlled &&
          !containerRef.current?.contains(event.relatedTarget as Node | null)
        ) {
          setFocused(false);
        }
      }}
    >
      {children({
        "aria-describedby": isOpen ? tooltipId : undefined,
        onClick: () => {
          if (!isControlled) {
            setTapped((prev) => {
              const next = !prev;
              if (!next) {
                setHovered(false);
                setFocused(false);
              }
              return next;
            });
          }
        },
      })}
      {isOpen && (
        <span
          id={tooltipId}
          role="tooltip"
          className={cn(
            "absolute z-[var(--z-tooltip)] left-1/2 -translate-x-1/2 w-max max-w-[min(320px,calc(100vw-32px))] py-3 px-4 rounded-lg bg-surface text-white border border-beige shadow-calm font-ui text-xs font-medium leading-[1.4] text-center pointer-events-none",
            placement === "top"
              ? "bottom-[calc(100%+12px)]"
              : "top-[calc(100%+12px)]",
          )}
        >
          <span>{content}</span>
          <span
            className={cn(
              "absolute left-1/2 w-[10px] h-[10px] bg-beige -translate-x-1/2 rotate-45",
              placement === "top" ? "-bottom-[5px]" : "-top-[5px]",
            )}
            aria-hidden="true"
          />
        </span>
      )}
    </span>
  );
}
