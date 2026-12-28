import { useEffect, useId, useRef, type ReactNode } from "react";
import { CloseIcon } from "@atoms";
import { useI18n } from "../../../i18n";
import { cn } from "../../../utils/cn";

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

  // eslint-disable-next-line no-restricted-syntax -- manage document keydown, body scroll lock, and focus restoration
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
      className="fixed inset-0 z-[var(--z-modal-backdrop)] flex items-center justify-center p-4 bg-black/72 backdrop-blur-[4px] max-[768px]:items-end max-[768px]:p-0"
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
        className={cn(
          "relative z-[var(--z-modal)] w-full max-w-[480px] max-h-[calc(100vh-48px)] overflow-y-auto bg-surface text-white border-[1.5px] border-beige rounded-xl shadow-calm p-6 flex flex-col gap-4 max-[768px]:max-w-full max-[768px]:max-h-[85vh] max-[768px]:border-b-0 max-[768px]:rounded-t-xl max-[768px]:rounded-b-none max-[768px]:pt-4 max-[768px]:px-5 max-[768px]:pb-6 max-[768px]:animate-bd-sheet-up",
          className,
        )}
      >
        <div
          className="hidden max-[768px]:block w-[44px] h-[4px] mx-auto mt-0 mb-2 rounded-pill bg-blob"
          aria-hidden="true"
        />
        <div className="flex items-start justify-between gap-3">
          <h2
            id={titleId}
            className="font-ui text-lg font-bold text-white leading-[1.3]"
          >
            {title}
          </h2>
          <button
            ref={closeButtonRef}
            type="button"
            className="inline-flex items-center justify-center w-[var(--touch-target-min)] h-[var(--touch-target-min)] -mt-2 -mr-2 mb-0 ml-0 rounded-md border border-blob bg-surface-alt text-muted-light cursor-pointer shrink-0 transition-[border-color,color,background-color] duration-[140ms] ease-[ease] hover:border-beige hover:text-white hover:bg-button-bg"
            onClick={onClose}
            aria-label={t.modal.closeAria}
          >
            <CloseIcon size={18} />
          </button>
        </div>
        <div className="font-sans text-sm text-muted-light leading-[1.55]">
          {children}
        </div>
        {footer && (
          <div className="flex items-center justify-end gap-3 pt-2 max-[768px]:flex-col-reverse max-[768px]:items-stretch">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
