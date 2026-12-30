import { useState } from "react";
import { CopyIcon, DiscordIcon, HeartIcon, SteamIcon } from "@atoms";
import { useI18n } from "@i18n";
import type { RoomMatchContacts } from "@/types";
import { cn } from "@utils/cn";

export interface RoomMatchBannerProps {
  contacts: RoomMatchContacts;
  onCopyContact?: (provider: "discord" | "steam", value: string) => void;
  className?: string;
}

export function RoomMatchBanner({
  contacts,
  onCopyContact,
  className,
}: RoomMatchBannerProps) {
  const { t } = useI18n();
  const [copiedKey, setCopiedKey] = useState<"discord" | "steam" | null>(null);

  const handleCopy = async (provider: "discord" | "steam", value: string) => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
      }
      setCopiedKey(provider);
      onCopyContact?.(provider, value);
    } catch {
      setCopiedKey(null);
    }
  };

  return (
    <section
      role="status"
      aria-live="polite"
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 rounded-xl bg-surface border-[1.5px] border-lime shadow-calm max-[768px]:px-3.5 max-[768px]:py-3",
        className,
      )}
    >
      <div className="flex flex-col gap-1 min-w-0">
        <div className="flex items-center gap-2">
          <HeartIcon size={18} className="text-lime shrink-0" />
          <h2 className="m-0 font-ui text-sm font-bold text-white">
            {t.room.stage.matchBannerTitle}
          </h2>
        </div>
        <p className="m-0 font-sans text-xs text-gold">
          {t.room.stage.matchBannerWarning}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {contacts.discord && (
          <div className="inline-flex items-center gap-2 min-h-[36px] pl-3 pr-1.5 rounded-md bg-bg border border-blob font-ui text-xs text-white">
            <DiscordIcon size={15} className="text-beige shrink-0" />
            <span className="text-muted">{t.room.stage.matchDiscordLabel}</span>
            <span className="font-semibold">{contacts.discord}</span>
            <button
              type="button"
              onClick={() => handleCopy("discord", contacts.discord!)}
              aria-label={`${t.room.stage.copyContactAria} Discord`}
              className={cn(
                "inline-flex items-center gap-1 min-h-[28px] px-2 rounded-sm bg-button-bg border-0 font-ui text-xs font-semibold cursor-pointer",
                copiedKey === "discord" ? "text-lime" : "text-beige",
              )}
            >
              <CopyIcon size={13} />
              <span>
                {copiedKey === "discord" ? t.room.hud.copied : t.room.hud.copy}
              </span>
            </button>
          </div>
        )}

        {contacts.steam && (
          <div className="inline-flex items-center gap-2 min-h-[36px] pl-3 pr-1.5 rounded-md bg-bg border border-blob font-ui text-xs text-white">
            <SteamIcon size={15} className="text-beige shrink-0" />
            <span className="text-muted">{t.room.stage.matchSteamLabel}</span>
            <span className="font-semibold">{contacts.steam}</span>
            <button
              type="button"
              onClick={() => handleCopy("steam", contacts.steam!)}
              aria-label={`${t.room.stage.copyContactAria} Steam`}
              className={cn(
                "inline-flex items-center gap-1 min-h-[28px] px-2 rounded-sm bg-button-bg border-0 font-ui text-xs font-semibold cursor-pointer",
                copiedKey === "steam" ? "text-lime" : "text-beige",
              )}
            >
              <CopyIcon size={13} />
              <span>
                {copiedKey === "steam" ? t.room.hud.copied : t.room.hud.copy}
              </span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
