import { Avatar } from "../Avatar";
import { BrandLogo } from "./BrandLogo";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { useI18n } from "../../../i18n";
import "./Headers.scss";

export type HeaderAuthBalance =
  | { status: "active"; tokens: number; savedSeconds?: number }
  | { status: "zero" };

export interface HeaderAuthUser {
  nickname: string;
  avatarVariant?: "initials" | "default";
}

export interface HeaderAuthProps {
  balance: HeaderAuthBalance;
  user: HeaderAuthUser;
  tokensHref?: string;
  buyTokensHref?: string;
  profileHref?: string;
  onBuyTokens?: () => void;
  onNavigateHome?: () => void;
  className?: string;
}

export function formatSavedTime(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(clamped / 60);
  const seconds = clamped % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function HeaderAuth({
  balance,
  user,
  tokensHref = "/tokens",
  buyTokensHref = "/tokens#buy",
  profileHref = "/profile",
  onBuyTokens,
  onNavigateHome,
  className = "",
}: HeaderAuthProps) {
  const { t } = useI18n();
  const avatarVariant = user.avatarVariant ?? "default";

  return (
    <header className={["bd-header", className].filter(Boolean).join(" ")}>
      <div className="bd-header__left">
        <BrandLogo onNavigateHome={onNavigateHome} />
      </div>
      <div className="bd-header__right">
        {balance.status === "active" ? (
          <>
            {balance.savedSeconds !== undefined && balance.savedSeconds > 0 && (
              <a
                href={tokensHref}
                className="bd-header__pill bd-header__pill--saved"
                aria-label={t.header.savedTimeAria}
              >
                <span
                  className="bd-header__dot bd-header__dot--blue"
                  aria-hidden="true"
                />
                <span>
                  {formatSavedTime(balance.savedSeconds)}{" "}
                  {t.header.savedTimeSuffix}
                </span>
              </a>
            )}
            <a
              href={tokensHref}
              className="bd-header__pill bd-header__pill--tokens"
              aria-label={t.header.tokensAria}
            >
              <span className="bd-header__coin" aria-hidden="true">
                T
              </span>
              <span className="bd-header__tokens-desktop">
                {balance.tokens}{" "}
                {balance.tokens === 1
                  ? t.header.tokensSingular
                  : t.header.tokensPlural}
              </span>
              <span className="bd-header__tokens-mobile">
                {balance.tokens}
                {t.header.tokensMobileSuffix}
              </span>
            </a>
          </>
        ) : (
          <div className="bd-header__split-pill">
            <a
              href={tokensHref}
              className="bd-header__split-balance"
              aria-label={t.header.tokensAria}
            >
              <span
                className="bd-header__coin bd-header__coin--outline"
                aria-hidden="true"
              >
                T
              </span>
              <span className="bd-header__tokens-desktop">
                0 {t.header.tokensPlural}
              </span>
              <span className="bd-header__tokens-mobile">0</span>
            </a>
            {onBuyTokens ? (
              <button
                type="button"
                className="bd-header__split-cta"
                onClick={onBuyTokens}
                aria-label={t.header.buyTokensAria}
              >
                {t.header.buyTokens}
              </button>
            ) : (
              <a
                href={buyTokensHref}
                className="bd-header__split-cta"
                aria-label={t.header.buyTokensAria}
              >
                {t.header.buyTokens}
              </a>
            )}
          </div>
        )}

        <a
          href={profileHref}
          className="bd-header__pill bd-header__pill--profile"
          aria-label={`${t.header.profileAria}: ${user.nickname}`}
        >
          {avatarVariant === "initials" ? (
            <Avatar variant="initials" nickname={user.nickname} size="sm" />
          ) : (
            <Avatar variant="default" size="sm" />
          )}
          <span className="bd-header__profile-name">{user.nickname}</span>
        </a>

        <LanguageSwitcher />
      </div>
    </header>
  );
}
