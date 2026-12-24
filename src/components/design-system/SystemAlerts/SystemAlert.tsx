import { Button } from "../Button";
import { SignalBarsIcon } from "../Icons";
import { useI18n } from "../../../i18n";
import "./SystemAlert.scss";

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

export function SystemAlert(props: SystemAlertProps) {
  const { t } = useI18n();
  const baseClass = ["bd-alert", `bd-alert--${props.type}`, props.className ?? ""]
    .filter(Boolean)
    .join(" ");

  switch (props.type) {
    case "reconnecting":
      return (
        <section className={baseClass} role="alert" aria-live="assertive">
          <div className="bd-alert__head">
            <span className="bd-alert__dot" aria-hidden="true" />
            <h3 className="bd-alert__title">{t.alerts.reconnecting.title}</h3>
          </div>
          <p className="bd-alert__description">
            {t.alerts.reconnecting.description}
          </p>
          <div className="bd-alert__footer">
            <Button
              variant="secondary"
              size="sm"
              loading={props.retrying}
              onClick={props.onRetry}
            >
              {t.alerts.reconnecting.action}
            </Button>
          </div>
        </section>
      );

    case "unstable-audio":
      return (
        <section className={baseClass} role="status" aria-live="polite">
          <div className="bd-alert__head">
            <span className="bd-alert__dot" aria-hidden="true" />
            <h3 className="bd-alert__title">{t.alerts.unstableAudio.title}</h3>
          </div>
          <p className="bd-alert__description">
            {t.alerts.unstableAudio.description}
          </p>
          <div className="bd-alert__footer">
            <div className="bd-alert__signal">
              <SignalBarsIcon size={22} activeBars={props.signalBars ?? 2} />
              <span>{t.alerts.unstableAudio.status}</span>
            </div>
          </div>
        </section>
      );

    case "rate-limit":
      return (
        <section className={baseClass} role="alert" aria-live="assertive">
          <div className="bd-alert__head">
            <span className="bd-alert__dot" aria-hidden="true" />
            <h3 className="bd-alert__title">{t.alerts.rateLimit.title}</h3>
          </div>
          <p className="bd-alert__description">
            {t.alerts.rateLimit.description}
          </p>
          <div className="bd-alert__footer">
            <Button variant="primary" size="sm" onClick={props.onDismiss}>
              {t.alerts.rateLimit.action}
            </Button>
          </div>
        </section>
      );

    case "privacy-guarantee":
      return (
        <section className={baseClass} role="status" aria-live="polite">
          <div className="bd-alert__head">
            <span className="bd-alert__dot" aria-hidden="true" />
            <h3 className="bd-alert__title">
              {t.alerts.privacyGuarantee.title}
            </h3>
          </div>
          <p className="bd-alert__description">
            {t.alerts.privacyGuarantee.description}
          </p>
        </section>
      );

    case "action-error":
      return (
        <section className={baseClass} role="alert" aria-live="assertive">
          <div className="bd-alert__head">
            <span className="bd-alert__dot" aria-hidden="true" />
            <h3 className="bd-alert__title">{t.alerts.actionError.title}</h3>
          </div>
          <p className="bd-alert__description">
            {t.alerts.actionError.description}
          </p>
          <div className="bd-alert__footer">
            <Button
              variant="primary"
              size="sm"
              loading={props.retrying}
              onClick={props.onRetry}
            >
              {t.alerts.actionError.action}
            </Button>
          </div>
        </section>
      );

    case "session-expired":
      return (
        <section className={baseClass} role="alert" aria-live="assertive">
          <div className="bd-alert__head">
            <span className="bd-alert__dot" aria-hidden="true" />
            <h3 className="bd-alert__title">{t.alerts.sessionExpired.title}</h3>
          </div>
          <p className="bd-alert__description">
            {t.alerts.sessionExpired.description}
          </p>
          <div className="bd-alert__footer">
            <Button
              variant="secondary"
              size="sm"
              loading={props.loading}
              onClick={props.onReauthenticate}
            >
              {t.alerts.sessionExpired.action}
            </Button>
          </div>
        </section>
      );
  }
}
