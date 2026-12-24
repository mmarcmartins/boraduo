import type { ReactNode } from "react";
import { MetaBalls } from "../../atoms";
import { cn } from "../../../utils/cn";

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
    <div
      className={cn(
        "relative w-full pt-[22px] pl-[18px] max-[768px]:pt-[14px] max-[768px]:pl-[10px]",
        className,
      )}
    >
      <div
        className="absolute rounded-lg border border-black pointer-events-none top-0 left-0 right-[18px] bottom-[18px] bg-blob z-[1] max-[768px]:right-[10px] max-[768px]:bottom-[10px]"
        aria-hidden="true"
      />
      <div
        className="absolute rounded-lg border border-black pointer-events-none top-[10px] left-[8px] right-[10px] bottom-[8px] bg-beige z-[2] max-[768px]:top-[7px] max-[768px]:left-[5px] max-[768px]:right-[5px] max-[768px]:bottom-[5px]"
        aria-hidden="true"
      />
      <div className="relative z-[3] overflow-hidden bg-surface border border-black rounded-lg p-6 max-[768px]:p-4">
        {showMetaBalls && (
          <div
            className="absolute inset-0 z-0 pointer-events-none opacity-45"
            aria-hidden="true"
          >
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
        <div className="relative z-[1]">{children}</div>
      </div>
    </div>
  );
}
