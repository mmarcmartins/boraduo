import { useEffect, useRef, useState } from "react";
import {
  BrandLogo,
  CopyIcon,
  GameChip,
  LanguageSwitcher,
} from "@atoms";
import { useI18n } from "../../../i18n";
import { cn } from "../../../utils/cn";

export type RoomHUDProps =
  | {
      mode: "searching";
      elapsedLabel: string;
      swapsRemaining: number;
      swapsMax?: number;
      onNavigateHome?: () => void;
      className?: string;
    }
  | {
      mode: "active";
      games: string[];
      roomCode: string;
      elapsedLabel: string;
      swapsRemaining: number;
      swapsMax?: number;
      onCopyCode?: (code: string) => void;
      onNavigateHome?: () => void;
      className?: string;
    };

export function RoomHUD(props: RoomHUDProps) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);
  const swapsMax = props.swapsMax ?? 10;

  // eslint-disable-next-line no-restricted-syntax -- clear pending copy-feedback timer on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = async (code: string) => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(code);
      }
      setCopied(true);
      if (props.mode === "active") {
        props.onCopyCode?.(code);
      }
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <header
      className={cn(
        "flex items-center justify-between gap-3 w-full min-h-[64px] py-3 px-5 bg-bg border-b border-[rgba(57,58,62,0.7)] max-[768px]:py-2 max-[768px]:px-3 max-[768px]:gap-2 max-[768px]:flex-wrap",
        props.className,
      )}
    >
      <div className="flex items-center gap-3 flex-wrap min-w-0">
        <span className="max-[768px]:hidden">
          <BrandLogo size="sm" onNavigateHome={props.onNavigateHome} />
        </span>

        {props.mode === "active" && (
          <>
            <div className="inline-flex items-center gap-2">
              {props.games.map((game) => (
                <GameChip key={game} label={game} variant="beige" size="sm" />
              ))}
            </div>
            <div className="inline-flex items-center gap-3 min-h-[36px] py-1 pr-[6px] pl-3 rounded-md bg-surface border border-blob font-ui text-xs font-semibold text-white">
              <span>
                <span className="text-muted mr-1 max-[768px]:hidden">
                  {t.room.hud.roomPrefix}
                </span>
                {props.roomCode}
              </span>
              <button
                type="button"
                className={cn(
                  "inline-flex items-center gap-[5px] min-h-[28px] px-2 py-0 border-0 rounded-sm bg-transparent font-ui text-xs font-semibold cursor-pointer transition-[background-color,color] duration-[140ms] ease-[ease] hover:bg-button-bg max-[768px]:min-h-[36px] max-[768px]:min-w-[36px] max-[768px]:justify-center",
                  copied ? "text-lime" : "text-beige hover:text-beige-light",
                )}
                onClick={() => handleCopy(props.roomCode)}
                aria-label={`${t.room.hud.copyAria} ${props.roomCode}`}
              >
                <CopyIcon size={15} />
                <span className="max-[768px]:hidden">
                  {copied ? t.room.hud.copied : t.room.hud.copy}
                </span>
              </button>
            </div>
          </>
        )}
      </div>

      <div className="flex items-center gap-3 flex-wrap min-w-0">
        <div
          className={cn(
            "inline-flex items-center gap-2 min-h-[36px] px-[14px] py-0 rounded-md bg-surface border font-ui text-xs font-bold text-white tabular-nums whitespace-nowrap",
            props.mode === "searching" ? "border-blue" : "border-blob",
          )}
        >
          <span
            className={cn(
              "w-2 h-2 rounded-pill shrink-0",
              props.mode === "searching" ? "bg-blue" : "bg-lime",
            )}
            aria-hidden="true"
          />
          <span>
            {props.mode === "searching"
              ? `${props.elapsedLabel} • ${t.room.hud.paused}`
              : props.elapsedLabel}
          </span>
        </div>

        <div className="inline-flex items-center gap-1 min-h-[36px] px-3 py-0 rounded-md bg-surface border border-blob font-ui text-xs font-semibold text-muted-light tabular-nums whitespace-nowrap">
          <span className="max-[768px]:hidden">{t.room.hud.swapsPrefix}</span>
          <span>
            {props.swapsRemaining}/{swapsMax}
          </span>
        </div>

        <LanguageSwitcher />
      </div>
    </header>
  );
}
