import { useEffect, useId, useRef, type ReactNode } from "react";
import { CloseIcon } from "./Icons";
import { useI18n } from "../../i18n";
import "./Modal.scss";

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  closeOnBackdrop?: boolean;
  className?: string;
}

export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  closeOnBackdrop = true,
  className = "",
}: ModalProps) {
  const { t } = useI18n();
  const titleId = useId();
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    const previousActive = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previousActive?.focus?.();
    };
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  return (
    <div
      className="bd-calm-backdrop"
      onMouseDown={(event) => {
        if (closeOnBackdrop && event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={["bd-modal", className].filter(Boolean).join(" ")}
      >
        <div className="bd-modal__handle" aria-hidden="true" />
        <div className="bd-modal__header">
          <h2 id={titleId} className="bd-modal__title">
            {title}
          </h2>
          <button
            ref={closeButtonRef}
            type="button"
            className="bd-modal__close"
            onClick={onClose}
            aria-label={t.modal.closeAria}
          >
            <CloseIcon size={18} />
          </button>
        </div>
        <div className="bd-modal__body">{children}</div>
        {footer && <div className="bd-modal__footer">{footer}</div>}
      </div>
    </div>
  );
}
