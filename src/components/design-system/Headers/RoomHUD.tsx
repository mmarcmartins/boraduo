import { useEffect, useRef, useState } from "react";
import { BrandLogo } from "./BrandLogo";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { GameChip } from "../Chip";
import { CopyIcon } from "../Icons";
import { useI18n } from "../../../i18n";
import "./Headers.scss";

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
      className={["bd-room-hud", props.className ?? ""].filter(Boolean).join(" ")}
    >
      <div className="bd-room-hud__left">
        <span className="bd-room-hud__brand-wrap">
          <BrandLogo size="sm" onNavigateHome={props.onNavigateHome} />
        </span>

        {props.mode === "active" && (
          <>
            <div className="bd-room-hud__games">
              {props.games.map((game) => (
                <GameChip key={game} label={game} variant="beige" size="sm" />
              ))}
            </div>
            <div className="bd-room-hud__code-pill">
              <span>
                <span className="bd-room-hud__code-prefix">
                  {t.room.hud.roomPrefix}
                </span>
                {props.roomCode}
              </span>
              <button
                type="button"
                className={[
                  "bd-room-hud__copy-btn",
                  copied ? "bd-room-hud__copy-btn--copied" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                onClick={() => handleCopy(props.roomCode)}
                aria-label={`${t.room.hud.copyAria} ${props.roomCode}`}
              >
                <CopyIcon size={15} />
                <span className="bd-room-hud__copy-label">
                  {copied ? t.room.hud.copied : t.room.hud.copy}
                </span>
              </button>
            </div>
          </>
        )}
      </div>

      <div className="bd-room-hud__right">
        <div
          className={[
            "bd-room-hud__timer",
            props.mode === "searching" ? "bd-room-hud__timer--paused" : "",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          <span
            className={[
              "bd-header__dot",
              props.mode === "searching"
                ? "bd-header__dot--blue"
                : "bd-header__dot--lime",
            ].join(" ")}
            aria-hidden="true"
          />
          <span>
            {props.mode === "searching"
              ? `${props.elapsedLabel} • ${t.room.hud.paused}`
              : props.elapsedLabel}
          </span>
        </div>

        <div className="bd-room-hud__swaps">
          <span className="bd-room-hud__swaps-prefix">
            {t.room.hud.swapsPrefix}
          </span>
          <span>
            {props.swapsRemaining}/{swapsMax}
          </span>
        </div>

        <LanguageSwitcher />
      </div>
    </header>
  );
}
