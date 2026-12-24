import type { ReactNode } from "react";
import { MetaBalls } from "../MetaBalls";
import "./StackedWindow.scss";

export interface StackedWindowProps {
  children: ReactNode;
  showMetaBalls?: boolean;
  className?: string;
}

export function StackedWindow({
  children,
  showMetaBalls = false,
  className = "",
}: StackedWindowProps) {
  return (
    <div className={["bd-stacked-window", className].filter(Boolean).join(" ")}>
      <div
        className="bd-stacked-window__layer bd-stacked-window__layer--blob"
        aria-hidden="true"
      />
      <div
        className="bd-stacked-window__layer bd-stacked-window__layer--beige"
        aria-hidden="true"
      />
      <div className="bd-stacked-window__surface">
        {showMetaBalls && (
          <div className="bd-stacked-window__metaballs" aria-hidden="true">
            <MetaBalls
              color="#393A3E"
              cursorBallColor="#393A3E"
              cursorBallSize={2}
              ballCount={12}
              animationSize={10}
              enableMouseInteraction={false}
              enableTransparency={true}
              hoverSmoothness={0.15}
              clumpFactor={0.9}
              speed={0.2}
            />
          </div>
        )}
        <div className="bd-stacked-window__content">{children}</div>
      </div>
    </div>
  );
}
