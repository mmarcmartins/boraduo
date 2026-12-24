import { useState } from "react";
import { useI18n } from "../../../i18n";
import { StatusBadge } from "../../atoms";
import { TextField } from "../../molecules";

export function IslandSyncBanner() {
  const { locale, t } = useI18n();
  const [draft, setDraft] = useState("");

  return (
    <div className="max-w-[1320px] mt-5 mx-auto mb-0 px-6 py-0 max-[768px]:px-4">
      <div
        className="grid grid-cols-[1.2fr_1fr] gap-4 items-center py-4 px-5 rounded-lg bg-surface border border-blue max-[768px]:grid-cols-1"
        data-testid="i18n-sync-island"
      >
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="font-ui text-sm font-bold text-white">
              {t.showcase.islandBannerTitle}
            </h2>
            <StatusBadge tone="blue" dot>
              {locale}
            </StatusBadge>
          </div>
          <p className="font-sans text-xs text-muted leading-[1.5]">
            {t.showcase.islandBannerDesc}
          </p>
        </div>

        <TextField
          id="ds-i18n-preserved-input"
          label={t.showcase.formPreservedLabel}
          placeholder={t.showcase.formPreservedPlaceholder}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
        />
      </div>
    </div>
  );
}
