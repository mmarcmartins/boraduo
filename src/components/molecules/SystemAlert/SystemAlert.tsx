import { Button } from "../../atoms/Button";
import { SignalBarsIcon } from "../../atoms/Icons";
import { useI18n } from "../../../i18n";
import { cn } from "../../../utils/cn";

export type SystemAlertProps =
  | {
      type: "reconnecting";
      onRetry?: () => void;
      retrying?: boolean;
      className?: string;
    }
  | {
      type: "unstable-audio";
      signalBars?: 1 | 2 | 3;
      className?: string;
    }
  | {
      type: "rate-limit";
      onDismiss?: () => void;
      className?: string;
    }
  | {
      type: "privacy-guarantee";
      className?: string;
    }
  | {
      type: "action-error";
      onRetry?: () => void;
      retrying?: boolean;
      className?: string;
    }
  | {
      type: "session-expired";
      onReauthenticate?: () => void;
      loading?: boolean;
      className?: string;
    };

const ALERT_VARIANT_STYLES: Record<
  SystemAlertProps["type"],
  { border: string; dot: string }
> = {
  reconnecting: { border: "border-blue", dot: "bg-blue" },
  "unstable-audio": { border: "border-beige", dot: "bg-beige" },
  "rate-limit": { border: "border-pink", dot: "bg-pink" },
  "privacy-guarantee": { border: "border-beige", dot: "bg-lime" },
  "action-error": { border: "border-pink", dot: "bg-pink" },
  "session-expired": { border: "border-beige", dot: "bg-gold" },
};

const ALERT_BASE_CLASS =
  "flex flex-col gap-3 px-6 py-5 rounded-lg bg-surface border-[1.5px] text-white max-[768px]:p-4";
const ALERT_HEAD_CLASS = "flex items-center gap-[10px]";
const ALERT_DOT_BASE_CLASS = "w-[10px] h-[10px] rounded-pill shrink-0";
const ALERT_TITLE_CLASS = "font-ui text-md font-bold leading-[1.3] text-white";
const ALERT_DESCRIPTION_CLASS = "font-sans text-sm leading-[1.5] text-muted";
const ALERT_FOOTER_CLASS = "flex items-center gap-3 mt-2";

export function SystemAlert(props: SystemAlertProps) {
  const { t } = useI18n();
  const variant = ALERT_VARIANT_STYLES[props.type];
  const sectionClass = cn(ALERT_BASE_CLASS, variant.border, props.className);
  const dotClass = cn(ALERT_DOT_BASE_CLASS, variant.dot);

  switch (props.type) {
    case "reconnecting":
      return (
        <section className={sectionClass} role="alert" aria-live="assertive">
          <div className={ALERT_HEAD_CLASS}>
            <span className={dotClass} aria-hidden="true" />
            <h3 className={ALERT_TITLE_CLASS}>
              {t.alerts.reconnecting.title}
            </h3>
          </div>
          <p className={ALERT_DESCRIPTION_CLASS}>
            {t.alerts.reconnecting.description}
          </p>
          <div className={ALERT_FOOTER_CLASS}>
            <Button
              variant="secondary"
              size="sm"
              loading={props.retrying}
              onClick={props.onRetry}
              className="max-[768px]:w-full"
            >
              {t.alerts.reconnecting.action}
            </Button>
          </div>
        </section>
      );

    case "unstable-audio":
      return (
        <section className={sectionClass} role="status" aria-live="polite">
          <div className={ALERT_HEAD_CLASS}>
            <span className={dotClass} aria-hidden="true" />
            <h3 className={ALERT_TITLE_CLASS}>
              {t.alerts.unstableAudio.title}
            </h3>
          </div>
          <p className={ALERT_DESCRIPTION_CLASS}>
            {t.alerts.unstableAudio.description}
          </p>
          <div className={ALERT_FOOTER_CLASS}>
            <div className="inline-flex items-center gap-[10px] font-ui text-xs text-muted">
              <SignalBarsIcon size={22} activeBars={props.signalBars ?? 2} />
              <span>{t.alerts.unstableAudio.status}</span>
            </div>
          </div>
        </section>
      );

    case "rate-limit":
      return (
        <section className={sectionClass} role="alert" aria-live="assertive">
          <div className={ALERT_HEAD_CLASS}>
            <span className={dotClass} aria-hidden="true" />
            <h3 className={ALERT_TITLE_CLASS}>{t.alerts.rateLimit.title}</h3>
          </div>
          <p className={ALERT_DESCRIPTION_CLASS}>
            {t.alerts.rateLimit.description}
          </p>
          <div className={ALERT_FOOTER_CLASS}>
            <Button
              variant="primary"
              size="sm"
              onClick={props.onDismiss}
              className="max-[768px]:w-full"
            >
              {t.alerts.rateLimit.action}
            </Button>
          </div>
        </section>
      );

    case "privacy-guarantee":
      return (
        <section className={sectionClass} role="status" aria-live="polite">
          <div className={ALERT_HEAD_CLASS}>
            <span className={dotClass} aria-hidden="true" />
            <h3 className={ALERT_TITLE_CLASS}>
              {t.alerts.privacyGuarantee.title}
            </h3>
          </div>
          <p className={ALERT_DESCRIPTION_CLASS}>
            {t.alerts.privacyGuarantee.description}
          </p>
        </section>
      );

    case "action-error":
      return (
        <section className={sectionClass} role="alert" aria-live="assertive">
          <div className={ALERT_HEAD_CLASS}>
            <span className={dotClass} aria-hidden="true" />
            <h3 className={ALERT_TITLE_CLASS}>{t.alerts.actionError.title}</h3>
          </div>
          <p className={ALERT_DESCRIPTION_CLASS}>
            {t.alerts.actionError.description}
          </p>
          <div className={ALERT_FOOTER_CLASS}>
            <Button
              variant="primary"
              size="sm"
              loading={props.retrying}
              onClick={props.onRetry}
              className="max-[768px]:w-full"
            >
              {t.alerts.actionError.action}
            </Button>
          </div>
        </section>
      );

    case "session-expired":
      return (
        <section className={sectionClass} role="alert" aria-live="assertive">
          <div className={ALERT_HEAD_CLASS}>
            <span className={dotClass} aria-hidden="true" />
            <h3 className={ALERT_TITLE_CLASS}>
              {t.alerts.sessionExpired.title}
            </h3>
          </div>
          <p className={ALERT_DESCRIPTION_CLASS}>
            {t.alerts.sessionExpired.description}
          </p>
          <div className={ALERT_FOOTER_CLASS}>
            <Button
              variant="secondary"
              size="sm"
              loading={props.loading}
              onClick={props.onReauthenticate}
              className="max-[768px]:w-full"
            >
              {t.alerts.sessionExpired.action}
            </Button>
          </div>
        </section>
      );
  }
}
