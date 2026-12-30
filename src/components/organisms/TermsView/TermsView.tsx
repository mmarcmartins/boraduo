import { LinkButton, SecurityIcon, StatusBadge } from "@atoms";
import { HeaderAuth } from "@organisms/HeaderAuth";
import { HeaderLoggedOut } from "@organisms/HeaderLoggedOut";
import {
  toGlobalHeaderBalance,
  toGlobalHeaderUser,
} from "@organisms/NotFoundView";
import { useI18n } from "@i18n";
import type { AuthUser } from "@/types";
import { cn } from "@utils/cn";

export const TERMS_SUPPORT_EMAIL = "suporte@boraduo.com";

export interface TermsViewProps {
  user?: AuthUser | null;
  homeHref?: string;
  className?: string;
}

export function TermsView({
  user = null,
  homeHref = "/",
  className,
}: TermsViewProps) {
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

      <main className="flex-1 w-full max-w-[820px] mx-auto px-6 py-10 max-[768px]:px-4 max-[768px]:py-6 flex flex-col gap-6">
        <header className="flex flex-col items-start gap-2.5">
          <StatusBadge tone="beige" dot>
            {t.terms.badge}
          </StatusBadge>
          <h1 className="m-0 font-ui text-3xl max-[768px]:text-2xl font-bold text-white leading-[1.2]">
            {t.terms.title}
          </h1>
          <p className="m-0 font-sans text-sm text-muted leading-[1.6]">
            {t.terms.subtitle}
          </p>
        </header>

        <article className="flex flex-col gap-5 p-7 max-[768px]:p-5 rounded-xl bg-surface border border-blob">
          <section className="flex flex-col gap-2">
            <h2 className="m-0 font-ui text-lg font-bold text-beige">
              {t.terms.sections.privacyTitle}
            </h2>
            <p className="m-0 font-sans text-sm text-muted-light leading-[1.65]">
              {t.terms.sections.privacyBody}
            </p>
          </section>

          <hr className="border-0 border-t border-blob/70 m-0" />

          <section className="flex flex-col gap-2">
            <h2 className="m-0 font-ui text-lg font-bold text-beige">
              {t.terms.sections.ageTitle}
            </h2>
            <p className="m-0 font-sans text-sm text-muted-light leading-[1.65]">
              {t.terms.sections.ageBody}
            </p>
          </section>

          <hr className="border-0 border-t border-blob/70 m-0" />

          <section className="flex flex-col gap-2">
            <h2 className="m-0 font-ui text-lg font-bold text-beige">
              {t.terms.sections.tokensTitle}
            </h2>
            <p className="m-0 font-sans text-sm text-muted-light leading-[1.65]">
              {t.terms.sections.tokensBody}
            </p>
          </section>

          <hr className="border-0 border-t border-blob/70 m-0" />

          <section className="flex flex-col gap-2">
            <h2 className="m-0 font-ui text-lg font-bold text-beige">
              {t.terms.sections.communityTitle}
            </h2>
            <p className="m-0 font-sans text-sm text-muted-light leading-[1.65]">
              {t.terms.sections.communityBody}{" "}
              <a
                href={`mailto:${TERMS_SUPPORT_EMAIL}`}
                className="text-beige underline hover:text-beige-light"
              >
                {TERMS_SUPPORT_EMAIL}
              </a>
              .
            </p>
          </section>
        </article>

        <div className="flex items-center justify-between gap-4 pt-1 max-[768px]:flex-col max-[768px]:items-stretch">
          <div className="inline-flex items-center gap-2 font-sans text-xs text-muted">
            <SecurityIcon size={15} className="text-beige shrink-0" />
            <span>{t.landing.footerPrivacy}</span>
          </div>

          <LinkButton
            href={homeHref}
            variant="secondary"
            size="md"
            className="max-[768px]:w-full"
          >
            {t.terms.backHome}
          </LinkButton>
        </div>
      </main>
    </div>
  );
}
