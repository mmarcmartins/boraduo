import { AlertCircleIcon, Button, LinkButton, StatusBadge } from "@atoms";
import { HeaderAuth } from "@organisms/HeaderAuth";
import { HeaderLoggedOut } from "@organisms/HeaderLoggedOut";
import {
  toGlobalHeaderBalance,
  toGlobalHeaderUser,
} from "@organisms/NotFoundView";
import { useI18n } from "@i18n";
import type { AuthUser } from "@/types";
import { cn } from "@utils/cn";

export interface ServerErrorViewProps {
  user?: AuthUser | null;
  homeHref?: string;
  onRetry?: () => void;
  className?: string;
}

export function ServerErrorView({
  user = null,
  homeHref = "/",
  onRetry,
  className,
}: ServerErrorViewProps) {
  const { t } = useI18n();

  const handleRetry = () => {
    if (onRetry) {
      onRetry();
      return;
    }
    if (typeof window !== "undefined") {
      window.location.reload();
    }
  };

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
        <section
          role="alert"
          aria-live="assertive"
          className="w-full max-w-[560px] flex flex-col items-center text-center gap-5 p-8 max-[768px]:p-5 rounded-xl bg-surface border-[1.5px] border-pink shadow-calm"
        >
          <StatusBadge tone="pink" dot>
            {t.globalErrors.serverError.badge}
          </StatusBadge>

          <div className="inline-flex items-center justify-center w-16 h-16 rounded-pill bg-bg border-2 border-pink text-pink">
            <AlertCircleIcon size={32} />
          </div>

          <div className="flex flex-col gap-2 max-w-[440px]">
            <h1 className="m-0 font-ui text-2xl max-[768px]:text-xl font-bold text-white leading-[1.25]">
              {t.globalErrors.serverError.title}
            </h1>
            <p className="m-0 font-sans text-sm text-muted leading-[1.6]">
              {t.globalErrors.serverError.description}
            </p>
          </div>

          <div className="flex items-center justify-center gap-3 w-full pt-2 max-[768px]:flex-col max-[768px]:items-stretch">
            <Button
              variant="primary"
              size="md"
              onClick={handleRetry}
              className="min-w-[180px] max-[768px]:w-full"
            >
              {t.globalErrors.serverError.retryAction}
            </Button>
            <LinkButton
              href={homeHref}
              variant="secondary"
              size="md"
              className="min-w-[180px] max-[768px]:w-full"
            >
              {t.globalErrors.serverError.backHome}
            </LinkButton>
          </div>

          <p className="m-0 font-sans text-xs text-muted max-[768px]:hidden">
            {t.globalErrors.serverError.hintDesktop}
          </p>
          <p className="m-0 font-sans text-xs text-muted hidden max-[768px]:block">
            {t.globalErrors.serverError.hintMobile}
          </p>
        </section>
      </main>
    </div>
  );
}
