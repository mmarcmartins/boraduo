import { BrandLogo } from "./BrandLogo";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Button } from "../Button";
import { useI18n } from "../../../i18n";
import "./Headers.scss";

export interface HeaderLoggedOutProps {
  showSignOut?: boolean;
  onSignOut?: () => void;
  onNavigateHome?: () => void;
  className?: string;
}

export function HeaderLoggedOut({
  showSignOut = false,
  onSignOut,
  onNavigateHome,
  className = "",
}: HeaderLoggedOutProps) {
  const { t } = useI18n();

  return (
    <header className={["bd-header", className].filter(Boolean).join(" ")}>
      <div className="bd-header__left">
        <BrandLogo onNavigateHome={onNavigateHome} />
      </div>
      <div className="bd-header__right">
        {showSignOut && (
          <Button variant="ghost" size="sm" onClick={onSignOut}>
            {t.header.signOut}
          </Button>
        )}
        <LanguageSwitcher />
      </div>
    </header>
  );
}
