import { useState } from "react";
import { useI18n } from "../../i18n";
import { StatusBadge } from "./Badge";
import { TextField } from "./FormFields";
import "./DesignSystemShowcase.scss";

export function IslandSyncBanner() {
  const { locale, t } = useI18n();
  const [draft, setDraft] = useState("");

  return (
    <div className="ds-island-banner">
      <div className="ds-island-banner__card" data-testid="i18n-sync-island">
        <div className="ds-island-banner__meta">
          <div className="ds-island-banner__title-row">
            <h2 className="ds-island-banner__title">
              {t.showcase.islandBannerTitle}
            </h2>
            <StatusBadge tone="blue" dot>
              {locale}
            </StatusBadge>
          </div>
          <p className="ds-island-banner__desc">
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
