import { LinkButton, StatusBadge } from "@atoms";
import { HeaderAuth } from "@organisms/HeaderAuth";
import { HeaderLoggedOut } from "@organisms/HeaderLoggedOut";
import { StackedWindow } from "@organisms/StackedWindow";
import { useI18n } from "@i18n";
import type { AuthUser } from "@/types";
import { cn } from "@utils/cn";
import {
  toGlobalHeaderBalance,
  toGlobalHeaderUser,
} from "./NotFoundView.utils";

export interface NotFoundViewProps {
  user?: AuthUser | null;
  homeHref?: string;
  className?: string;
}

export function NotFoundView({
  user = null,
  homeHref = "/",
  className,
}: NotFoundViewProps) {
  const { t } = useI18n();

  return (
    <div
      className={cn(
        "min-h-screen flex flex-col bg-bg text-white",
        className,
      )}
    >
      {user ? (
        <HeaderAuth
          balance={toGlobalHeaderBalance(user)}
          user={toGlobalHeaderUser(user)}
        />
      ) : (
        <HeaderLoggedOut />
      )}

      <main className="flex-1 flex items-center justify-center px-6 py-10 max-[768px]:px-4 max-[768px]:py-6">
        <div className="w-full max-w-[580px]">
          <StackedWindow showMetaBalls>
            <div className="flex flex-col items-center text-center gap-5 py-6 px-4 max-[768px]:py-4 max-[768px]:px-2">
              <StatusBadge tone="beige">{t.globalErrors.notFound.badge}</StatusBadge>

              <img
                src="/images/mage.svg"
                alt={t.globalErrors.notFound.mageAlt}
                className="w-[150px] h-auto max-[768px]:w-[120px] select-none"
              />

              <div className="flex flex-col gap-2 max-w-[420px]">
                <h1 className="m-0 font-ui text-2xl max-[768px]:text-xl font-bold text-white leading-[1.25]">
                  {t.globalErrors.notFound.title}
                </h1>
                <p className="m-0 font-sans text-sm text-muted leading-[1.6]">
                  {t.globalErrors.notFound.description}
                </p>
              </div>

              <div className="w-full flex justify-center pt-2">
                <LinkButton
                  href={homeHref}
                  variant="primary"
                  size="md"
                  className="min-w-[200px] max-[768px]:w-full"
                >
                  {t.globalErrors.notFound.backHome}
                </LinkButton>
              </div>
            </div>
          </StackedWindow>
        </div>
      </main>
    </div>
  );
}
