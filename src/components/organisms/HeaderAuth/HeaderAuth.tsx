import { Avatar, BrandLogo, LanguageSwitcher } from "../../atoms";
import { useI18n } from "../../../i18n";
import { cn } from "../../../utils/cn";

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

const pillBaseClass =
  "inline-flex items-center gap-2 min-h-[38px] rounded-md bg-surface border text-white font-ui text-xs font-semibold no-underline whitespace-nowrap transition-[border-color,background-color] duration-[140ms] ease-[ease] hover:bg-button-bg";

const splitCtaClass =
  "inline-flex items-center justify-center min-h-[30px] px-3 py-0 border-0 rounded-sm bg-pink text-white font-ui text-xs font-bold no-underline cursor-pointer whitespace-nowrap transition-[background-color] duration-[140ms] ease-[ease] hover:bg-pink-dark max-[768px]:min-h-[34px] max-[768px]:px-2 max-[768px]:text-[0.7rem]";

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
        {balance.status === "active" ? (
          <>
            {balance.savedSeconds !== undefined && balance.savedSeconds > 0 && (
              <a
                href={tokensHref}
                className={cn(
                  pillBaseClass,
                  "px-[14px] py-0 border-blue max-[768px]:hidden",
                )}
                aria-label={t.header.savedTimeAria}
              >
                <span
                  className="w-2 h-2 rounded-pill shrink-0 bg-blue"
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
              className={cn(
                pillBaseClass,
                "px-[14px] py-0 border-gold max-[768px]:min-h-[var(--touch-target-min)] max-[768px]:px-2 max-[768px]:gap-[5px]",
              )}
              aria-label={t.header.tokensAria}
            >
              <span
                className="inline-flex items-center justify-center w-5 h-5 rounded-pill bg-gold text-bg font-ui text-[0.7rem] font-bold shrink-0"
                aria-hidden="true"
              >
                T
              </span>
              <span className="max-[768px]:hidden">
                {balance.tokens}{" "}
                {balance.tokens === 1
                  ? t.header.tokensSingular
                  : t.header.tokensPlural}
              </span>
              <span className="hidden max-[768px]:inline">
                {balance.tokens}
                {t.header.tokensMobileSuffix}
              </span>
            </a>
          </>
        ) : (
          <div className="inline-flex items-center gap-2 py-[3px] pr-[4px] pl-[12px] rounded-md bg-surface border border-blob max-[768px]:py-[2px] max-[768px]:pr-[3px] max-[768px]:pl-[6px] max-[768px]:gap-[5px]">
            <a
              href={tokensHref}
              className="inline-flex items-center gap-[6px] text-muted-light font-ui text-xs font-semibold no-underline whitespace-nowrap hover:text-white max-[768px]:gap-1 max-[768px]:text-[0.7rem]"
              aria-label={t.header.tokensAria}
            >
              <span
                className="inline-flex items-center justify-center w-5 h-5 rounded-pill bg-transparent text-muted border-[1.5px] border-muted font-ui text-[0.7rem] font-bold shrink-0"
                aria-hidden="true"
              >
                T
              </span>
              <span className="max-[768px]:hidden">
                0 {t.header.tokensPlural}
              </span>
              <span className="hidden max-[768px]:inline">0</span>
            </a>
            {onBuyTokens ? (
              <button
                type="button"
                className={splitCtaClass}
                onClick={onBuyTokens}
                aria-label={t.header.buyTokensAria}
              >
                {t.header.buyTokens}
              </button>
            ) : (
              <a
                href={buyTokensHref}
                className={splitCtaClass}
                aria-label={t.header.buyTokensAria}
              >
                {t.header.buyTokens}
              </a>
            )}
          </div>
        )}

        <a
          href={profileHref}
          className={cn(
            pillBaseClass,
            "py-1 pr-[14px] pl-[6px] border-blob max-[768px]:min-h-[var(--touch-target-min)] max-[768px]:min-w-[40px] max-[768px]:p-0 max-[768px]:border-0 max-[768px]:bg-transparent max-[768px]:justify-center",
          )}
          aria-label={`${t.header.profileAria}: ${user.nickname}`}
        >
          {avatarVariant === "initials" ? (
            <Avatar variant="initials" nickname={user.nickname} size="sm" />
          ) : (
            <Avatar variant="default" size="sm" />
          )}
          <span className="max-w-[120px] overflow-hidden text-ellipsis max-[768px]:hidden">
            {user.nickname}
          </span>
        </a>

        <LanguageSwitcher />
      </div>
    </header>
  );
}
