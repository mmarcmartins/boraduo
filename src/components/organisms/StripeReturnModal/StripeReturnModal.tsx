import {
  AlertCircleIcon,
  Button,
  LinkButton,
  SpinnerIcon,
  StatusBadge,
} from "@atoms";
import { Modal } from "@organisms/Modal";
import { useI18n } from "@i18n";
import type { StripeOrderStatus } from "@/types";
import { cn } from "@utils/cn";

export interface StripeReturnModalProps {
  open: boolean;
  status: StripeOrderStatus;
  tokensAdded?: number;
  homeHref?: string;
  onClose: () => void;
  onTryAgain?: () => void;
  className?: string;
}

export function StripeReturnModal({
  open,
  status,
  tokensAdded = 0,
  homeHref = "/",
  onClose,
  onTryAgain,
  className,
}: StripeReturnModalProps) {
  const { t } = useI18n();

  if (!open) {
    return null;
  }

  const isPending = status === "pending";
  const isPaid = status === "paid";
  const tokenUnit =
    tokensAdded === 1 ? t.header.tokensSingular : t.header.tokensPlural;
  const addedChip = t.buy.modalConfirmedChip.replace(
    "{tokens}",
    `${tokensAdded} ${tokenUnit}`,
  );

  const title = isPending
    ? t.buy.modalConfirmingTitle
    : isPaid
      ? t.buy.modalConfirmedTitle
      : t.buy.modalFailedTitle;

  const handleClose = () => {
    if (isPending) return;
    onClose();
  };

  const footer = isPending ? undefined : isPaid ? (
    <div className="flex items-center justify-end gap-3 w-full max-[768px]:flex-col-reverse max-[768px]:items-stretch">
      <Button variant="secondary" size="md" onClick={handleClose}>
        {t.buy.modalCloseAction}
      </Button>
      <LinkButton
        href={homeHref}
        variant="primary"
        size="md"
        onClick={handleClose}
      >
        {t.buy.modalFindDuoAction}
      </LinkButton>
    </div>
  ) : (
    <div className="flex items-center justify-end gap-3 w-full max-[768px]:flex-col-reverse max-[768px]:items-stretch">
      <LinkButton
        href={homeHref}
        variant="secondary"
        size="md"
        onClick={handleClose}
      >
        {t.buy.modalBackAction}
      </LinkButton>
      <Button
        variant="primary"
        size="md"
        onClick={onTryAgain ?? handleClose}
      >
        {t.buy.modalTryAgainAction}
      </Button>
    </div>
  );

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={title}
      footer={footer}
      closeOnBackdrop={!isPending}
      className={cn("max-w-[480px]", className)}
    >
      {isPending ? (
        <div className="flex flex-col items-center gap-4 py-6 text-center">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-pill bg-bg border border-blue/50 text-blue">
            <SpinnerIcon size={28} />
          </div>
          <p className="m-0 font-sans text-sm text-muted leading-[1.6] max-w-[360px]">
            {t.buy.modalConfirmingBody}
          </p>
        </div>
      ) : isPaid ? (
        <div className="flex flex-col items-center gap-4 py-4 text-center">
          <div
            aria-hidden="true"
            className="inline-flex items-center justify-center w-14 h-14 rounded-pill bg-bg border-2 border-lime text-lime font-ui text-2xl font-bold"
          >
            ✓
          </div>
          {tokensAdded > 0 && (
            <StatusBadge tone="lime" dot>
              {addedChip}
            </StatusBadge>
          )}
          <p className="m-0 font-sans text-sm text-muted leading-[1.6] max-w-[360px]">
            {t.buy.modalConfirmedBody}
          </p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-4 py-4 text-center">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-pill bg-bg border-2 border-pink text-pink">
            <AlertCircleIcon size={28} />
          </div>
          <div className="flex flex-col gap-1.5 max-w-[380px]">
            <p className="m-0 font-sans text-sm text-white leading-[1.5]">
              {t.buy.modalFailedBody}
            </p>
            <p className="m-0 font-sans text-xs text-muted leading-[1.5]">
              {t.buy.modalFailedHint}
            </p>
          </div>
        </div>
      )}
    </Modal>
  );
}
