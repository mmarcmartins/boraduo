import { useState, type FormEvent } from "react";
import { Avatar, Button, ReportIcon, SecurityIcon } from "@atoms";
import { TextAreaField } from "@molecules/FormFields";
import { Modal } from "@organisms/Modal";
import { useI18n } from "@i18n";
import type {
  RoomPartner,
  SafetyActionKind,
  SafetyReportPayload,
  SafetyReportReason,
} from "@/types";
import { cn } from "@utils/cn";
import {
  SAFETY_DETAILS_MAX_LENGTH,
  SAFETY_REPORT_REASONS,
  validateSafetyReportPayload,
} from "@utils/room";

export interface SafetyModalProps {
  open: boolean;
  partner: RoomPartner | null;
  initialMode?: SafetyActionKind;
  submitting?: boolean;
  onClose: () => void;
  onSubmitReport: (payload: SafetyReportPayload) => void;
  onConfirmBlock: (partnerId: string) => void;
  className?: string;
}

export function SafetyModal({
  open,
  partner,
  initialMode = "report",
  submitting = false,
  onClose,
  onSubmitReport,
  onConfirmBlock,
  className,
}: SafetyModalProps) {
  const { t } = useI18n();
  const [mode, setMode] = useState<SafetyActionKind>(initialMode);
  const [reason, setReason] = useState<SafetyReportReason | null>(null);
  const [details, setDetails] = useState("");
  const [leaveAfter, setLeaveAfter] = useState(false);

  if (!open || !partner) {
    return null;
  }

  const handleClose = () => {
    if (submitting) return;
    setReason(null);
    setDetails("");
    setLeaveAfter(false);
    setMode(initialMode);
    onClose();
  };

  const handleReportSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (submitting) return;
    const valid = validateSafetyReportPayload({
      partnerId: partner.id,
      reason,
      details,
      leaveAfter,
    });
    if (!valid) return;
    onSubmitReport(valid);
  };

  const handleBlockConfirm = () => {
    if (submitting) return;
    onConfirmBlock(partner.id);
  };

  const modalTitle =
    mode === "report"
      ? t.room.safety.reportTitle
      : t.room.safety.blockTitle.replace("{nickname}", partner.nickname);

  const footer =
    mode === "report" ? (
      <div className="flex items-center justify-between gap-3 w-full max-[768px]:flex-col-reverse max-[768px]:items-stretch">
        <Button
          variant="ghost"
          size="md"
          disabled={submitting}
          onClick={handleClose}
        >
          {t.room.safety.cancelAction}
        </Button>
        <Button
          type="submit"
          form="safety-report-form"
          variant="danger"
          size="md"
          disabled={!reason || submitting}
          loading={submitting}
        >
          {submitting
            ? t.room.safety.submittingReportAction
            : t.room.safety.submitReportAction}
        </Button>
      </div>
    ) : (
      <div className="flex items-center justify-between gap-3 w-full max-[768px]:flex-col-reverse max-[768px]:items-stretch">
        <Button
          variant="ghost"
          size="md"
          disabled={submitting}
          onClick={handleClose}
        >
          {t.room.safety.cancelAction}
        </Button>
        <Button
          variant="danger"
          size="md"
          disabled={submitting}
          loading={submitting}
          onClick={handleBlockConfirm}
        >
          {submitting
            ? t.room.safety.blockingAction
            : t.room.safety.confirmBlockAction}
        </Button>
      </div>
    );

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={modalTitle}
      footer={footer}
      closeOnBackdrop={!submitting}
      className={cn("max-w-[540px]", className)}
    >
      <div className="flex flex-col gap-5">
        <div
          role="tablist"
          aria-label={t.room.stage.reportBlockAction}
          className="grid grid-cols-2 gap-2 p-1 rounded-lg bg-bg border border-blob"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "report"}
            onClick={() => setMode("report")}
            className={cn(
              "inline-flex items-center justify-center gap-2 min-h-[44px] px-3 rounded-md font-ui text-xs font-semibold cursor-pointer transition-colors border",
              mode === "report"
                ? "bg-surface text-white border-pink"
                : "bg-transparent text-muted border-transparent hover:text-white",
            )}
          >
            <ReportIcon size={15} />
            <span>{t.room.safety.tabReport}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "block"}
            onClick={() => setMode("block")}
            className={cn(
              "inline-flex items-center justify-center gap-2 min-h-[44px] px-3 rounded-md font-ui text-xs font-semibold cursor-pointer transition-colors border",
              mode === "block"
                ? "bg-surface text-white border-pink"
                : "bg-transparent text-muted border-transparent hover:text-white",
            )}
          >
            <SecurityIcon size={15} />
            <span>{t.room.safety.tabBlock}</span>
          </button>
        </div>

        {mode === "report" ? (
          <form
            id="safety-report-form"
            onSubmit={handleReportSubmit}
            className="flex flex-col gap-4"
          >
            <p className="m-0 font-sans text-sm text-muted leading-[1.5]">
              {t.room.safety.reportSubtitle}
            </p>

            <fieldset className="m-0 p-0 border-0 flex flex-col gap-2">
              <legend className="sr-only">{t.room.safety.reasonsLabel}</legend>
              {SAFETY_REPORT_REASONS.map((item) => {
                const selected = reason === item;
                return (
                  <label
                    key={item}
                    className={cn(
                      "flex items-center gap-3 min-h-[46px] px-3.5 py-2.5 rounded-md border cursor-pointer transition-colors font-sans text-sm",
                      selected
                        ? "bg-bg border-pink text-white"
                        : "bg-bg/60 border-blob text-muted-light hover:border-muted",
                    )}
                  >
                    <input
                      type="radio"
                      name="safety-report-reason"
                      value={item}
                      checked={selected}
                      onChange={() => setReason(item)}
                      className="w-4 h-4 accent-pink shrink-0 cursor-pointer"
                    />
                    <span>{t.room.safety.reasons[item]}</span>
                  </label>
                );
              })}
            </fieldset>

            <div className="flex flex-col gap-1">
              <TextAreaField
                label={t.room.safety.detailsLabel}
                placeholder={t.room.safety.detailsPlaceholder}
                value={details}
                maxLength={SAFETY_DETAILS_MAX_LENGTH}
                onChange={(e) => setDetails(e.target.value)}
                rows={3}
              />
              <span className="self-end font-ui text-[0.7rem] text-muted tabular-nums">
                {details.length}/{SAFETY_DETAILS_MAX_LENGTH}
              </span>
            </div>

            <label className="flex items-center gap-3 min-h-[44px] px-3 py-2 rounded-md bg-bg/60 border border-blob cursor-pointer font-sans text-xs text-muted-light">
              <input
                type="checkbox"
                checked={leaveAfter}
                onChange={(e) => setLeaveAfter(e.target.checked)}
                className="w-4 h-4 accent-pink shrink-0 cursor-pointer"
              />
              <span>{t.room.safety.leaveAfterLabel}</span>
            </label>
          </form>
        ) : (
          <div className="flex flex-col items-center gap-4 py-4 text-center">
            {partner.avatarKey === "initials" ? (
              <Avatar
                variant="initials"
                nickname={partner.nickname}
                size="lg"
                ringTone="beige"
              />
            ) : (
              <Avatar variant="default" size="lg" ringTone="beige" />
            )}

            <p className="m-0 font-sans text-sm text-muted leading-[1.55] max-w-[380px]">
              {t.room.safety.blockDescription}
            </p>
          </div>
        )}
      </div>
    </Modal>
  );
}
