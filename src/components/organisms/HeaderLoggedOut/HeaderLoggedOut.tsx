import { BrandLogo, Button, LanguageSwitcher } from "../../atoms";
import { useI18n } from "../../../i18n";
import { cn } from "../../../utils/cn";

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
    <header
      className={cn(
        "flex items-center justify-between gap-4 w-full min-h-[68px] py-3 px-6 bg-bg border-b border-[rgba(57,58,62,0.7)] max-[768px]:p-2 max-[768px]:gap-[6px]",
        className,
      )}
    >
      <div className="flex items-center gap-3 min-w-0 max-[768px]:gap-[6px]">
        <BrandLogo onNavigateHome={onNavigateHome} />
      </div>
      <div className="flex items-center gap-3 min-w-0 flex-nowrap max-[768px]:gap-[6px]">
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
