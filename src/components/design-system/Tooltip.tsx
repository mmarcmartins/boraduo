import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import "./Tooltip.scss";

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
  className = "",
}: TooltipProps) {
  const tooltipId = useId();
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [tapped, setTapped] = useState(defaultOpen);
  const containerRef = useRef<HTMLSpanElement>(null);

  const isControlled = controlledOpen !== undefined;
  const isOpen = isControlled ? controlledOpen : hovered || focused || tapped;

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
      className={["bd-tooltip", className].filter(Boolean).join(" ")}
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
          className={`bd-tooltip__bubble bd-tooltip__bubble--${placement}`}
        >
          <span>{content}</span>
          <span
            className={`bd-tooltip__pointer bd-tooltip__pointer--${placement}`}
            aria-hidden="true"
          />
        </span>
      )}
    </span>
  );
}
