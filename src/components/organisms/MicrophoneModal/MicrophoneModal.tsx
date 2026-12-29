import { Button } from "@atoms/Button";
import {
  MicrophoneIcon,
  MinorWarningIcon,
  MutedIcon,
} from "@atoms/Icons";
import { Modal } from "@organisms/Modal";
import { useI18n } from "@i18n";
import type { MicrophoneModalState } from "@/types";

export interface MicrophoneModalProps {
  state: MicrophoneModalState | null;
  checking?: boolean;
  onClose: () => void;
  onRequestPermission: () => void;
  onRetry: () => void;
}

export function MicrophoneModal({
  state,
  checking = false,
  onClose,
  onRequestPermission,
  onRetry,
}: MicrophoneModalProps) {
  const { t } = useI18n();

  if (state === null) {
    return null;
  }

  if (state === "prompt") {
    return (
      <Modal
        open={true}
        onClose={onClose}
        title={t.home.mic.promptTitle}
        footer={
          <>
            <Button
              variant="ghost"
              size="md"
              disabled={checking}
              onClick={onClose}
            >
              {t.home.mic.promptCancel}
            </Button>
            <Button
              variant="primary"
              size="md"
              loading={checking}
              loadingLabel={t.home.mic.promptChecking}
              onClick={onRequestPermission}
            >
              {t.home.mic.promptConfirm}
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <div className="flex items-start gap-3">
            <span
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-pill border border-blue/50 bg-surface-alt text-blue"
              aria-hidden="true"
            >
              <MicrophoneIcon size={22} />
            </span>
            <p className="m-0 pt-1 text-sm leading-relaxed text-white">
              {t.home.mic.promptDescription}
            </p>
          </div>
          <p className="m-0 rounded-lg border border-blob bg-surface-alt px-3.5 py-2.5 text-xs leading-relaxed text-muted-light">
            {t.home.mic.promptPrivacy}
          </p>
        </div>
      </Modal>
    );
  }

  if (state === "blocked") {
    const steps = [
      t.home.mic.blockedStep1,
      t.home.mic.blockedStep2,
      t.home.mic.blockedStep3,
    ];

    return (
      <Modal
        open={true}
        onClose={onClose}
        title={t.home.mic.blockedTitle}
        footer={
          <>
            <Button
              variant="ghost"
              size="md"
              disabled={checking}
              onClick={onClose}
            >
              {t.home.mic.blockedBack}
            </Button>
            <Button
              variant="primary"
              size="md"
              loading={checking}
              loadingLabel={t.home.mic.promptChecking}
              onClick={onRetry}
            >
              <span className="max-[768px]:hidden">
                {t.home.mic.blockedRetryDesktop}
              </span>
              <span className="hidden max-[768px]:inline">
                {t.home.mic.blockedRetryMobile}
              </span>
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <div className="flex items-start gap-3">
            <span
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-pill border border-pink/50 bg-pink/15 text-pink"
              aria-hidden="true"
            >
              <MutedIcon size={22} />
            </span>
            <p className="m-0 pt-1 text-sm leading-relaxed text-white">
              {t.home.mic.blockedDescription}
            </p>
          </div>
          <ol className="m-0 flex list-none flex-col gap-2.5 p-0">
            {steps.map((step, index) => (
              <li
                key={index}
                className="flex items-start gap-2.5 rounded-lg border border-blob bg-surface-alt px-3 py-2.5 text-xs leading-relaxed text-muted-light"
              >
                <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-pill border border-beige/50 bg-bg font-ui text-[11px] font-bold text-beige">
                  {index + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </Modal>
    );
  }

  return (
    <Modal
      open={true}
      onClose={onClose}
      title={t.home.mic.noDeviceTitle}
      footer={
        <>
          <Button
            variant="ghost"
            size="md"
            disabled={checking}
            onClick={onClose}
          >
            {t.home.mic.noDeviceBack}
          </Button>
          <Button
            variant="primary"
            size="md"
            loading={checking}
            loadingLabel={t.home.mic.promptChecking}
            onClick={onRetry}
          >
            {t.home.mic.noDeviceRetry}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-start gap-3">
          <span
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-pill border border-gold/50 bg-gold/15 text-gold"
            aria-hidden="true"
          >
            <MinorWarningIcon size={22} />
          </span>
          <p className="m-0 pt-1 text-sm leading-relaxed text-white">
            {t.home.mic.noDeviceDescription}
          </p>
        </div>
        <p className="m-0 rounded-lg border border-beige/35 bg-surface-alt px-3.5 py-2.5 text-xs leading-relaxed text-beige-light">
          {t.home.mic.noDeviceTip}
        </p>
      </div>
    </Modal>
  );
}
