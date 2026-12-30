import { LinkButton } from "@atoms/Button";
import { HeaderAuth } from "@organisms/HeaderAuth";
import { StackedWindow } from "@organisms/StackedWindow";
import { useI18n } from "@i18n";
import type { AuthUser } from "@/types";
import { cn } from "@utils/cn";
import {
  resolveFinishedVariant,
  toFinishedHeaderBalance,
  toFinishedHeaderUser,
} from "./FinishedView.utils";

export interface FinishedViewProps {
  user: AuthUser;
  findDuoHref?: string;
  buyTokensHref?: string;
  homeHref?: string;
  className?: string;
}

export function FinishedView({
  user,
  findDuoHref = "/room",
  buyTokensHref = "/buy",
  homeHref = "/",
  className,
}: FinishedViewProps) {
  const { t } = useI18n();
  const variant = resolveFinishedVariant(user);
  const isZeroTokens = variant === "zero_tokens";

  return (
    <div
      className={cn(
        "min-h-screen flex flex-col bg-bg text-white",
        className,
      )}
    >
      <HeaderAuth
        balance={toFinishedHeaderBalance(user)}
        user={toFinishedHeaderUser(user)}
      />

      <main className="flex-1 flex items-center justify-center px-6 py-10 max-[768px]:px-4 max-[768px]:py-6">
        <div className="w-full max-w-[600px]">
          <StackedWindow showMetaBalls>
            <div className="flex flex-col items-center text-center gap-6 py-6 px-4 max-[768px]:py-4 max-[768px]:px-2">
              <img
                src="/images/handshake.svg"
                alt={t.finished.illustrationAlt}
                className="w-[180px] h-auto max-[768px]:w-[140px] select-none"
              />

              <div className="flex flex-col gap-2 max-w-[440px]">
                <h1 className="m-0 font-ui text-2xl max-[768px]:text-xl font-bold text-white leading-[1.25]">
                  {t.finished.title}
                </h1>
                <p className="m-0 font-sans text-sm text-muted leading-[1.6]">
                  {isZeroTokens
                    ? t.finished.subtitleZeroTokens
                    : t.finished.subtitleAvailable}
                </p>
              </div>

              <div className="flex items-center justify-center gap-3 w-full pt-2 max-[768px]:flex-col max-[768px]:items-stretch">
                {isZeroTokens ? (
                  <LinkButton
                    href={buyTokensHref}
                    variant="solid-pink"
                    size="md"
                    className="min-w-[180px] max-[768px]:w-full"
                  >
                    {t.finished.buyTokens}
                  </LinkButton>
                ) : (
                  <LinkButton
                    href={findDuoHref}
                    variant="primary"
                    size="md"
                    className="min-w-[180px] max-[768px]:w-full"
                  >
                    {t.finished.findAnotherDuo}
                  </LinkButton>
                )}

                <LinkButton
                  href={homeHref}
                  variant="secondary"
                  size="md"
                  className="min-w-[160px] max-[768px]:w-full"
                >
                  {t.finished.backHome}
                </LinkButton>
              </div>
            </div>
          </StackedWindow>
        </div>
      </main>
    </div>
  );
}
