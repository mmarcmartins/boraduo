import { useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { Button } from "@atoms/Button";
import { SecurityIcon } from "@atoms/Icons";
import { MetaBalls } from "@atoms/MetaBalls";
import { StatusBadge } from "@atoms/StatusBadge";
import { AvatarSelector } from "@molecules/AvatarSelector";
import { NumberField, TextField } from "@molecules/FormFields";
import { SystemAlert } from "@molecules/SystemAlert";
import { HeaderLoggedOut } from "@organisms/HeaderLoggedOut";
import { useI18n } from "@i18n";
import type { OnboardingPayload, OnboardingPrefill } from "@/types";
import { cn } from "@utils/cn";
import {
  AGE_MAX,
  AGE_MIN,
  NICKNAME_MAX_LENGTH,
  onboardingFormSchema,
  type OnboardingFormInput,
} from "@utils/onboarding";
import {
  buildOnboardingDefaultValues,
  normalizeOnboardingPayload,
  resolveOnboardingFieldError,
  signOutRequest,
  submitOnboardingRequest,
} from "./OnboardingCard.utils";

export interface OnboardingCardProps {
  prefill?: OnboardingPrefill;
  onSubmit?: (payload: OnboardingPayload) => void | Promise<void>;
  onSignOut?: () => void | Promise<void>;
  initialSubmitting?: boolean;
  initialServerError?: boolean;
  className?: string;
}

export function OnboardingCard({
  prefill,
  onSubmit,
  onSignOut,
  initialSubmitting = false,
  initialServerError = false,
  className,
}: OnboardingCardProps) {
  const { t } = useI18n();
  const [isSubmitting, setIsSubmitting] = useState(initialSubmitting);
  const [hasServerError, setHasServerError] = useState(initialServerError);
  const submittingRef = useRef(initialSubmitting);
  const signingOutRef = useRef(false);

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<OnboardingFormInput, unknown, OnboardingPayload>({
    resolver: zodResolver(onboardingFormSchema),
    defaultValues: buildOnboardingDefaultValues(prefill),
  });

  const liveNickname = watch("nickname");

  const handleValidSubmit = async (data: OnboardingPayload) => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setIsSubmitting(true);
    setHasServerError(false);

    const payload = normalizeOnboardingPayload(data);

    try {
      if (onSubmit) {
        await onSubmit(payload);
      } else {
        await submitOnboardingRequest(payload);
      }
    } catch {
      setHasServerError(true);
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    if (signingOutRef.current) return;
    signingOutRef.current = true;

    if (onSignOut) {
      try {
        await onSignOut();
      } finally {
        signingOutRef.current = false;
      }
      return;
    }

    await signOutRequest();
  };

  const submitForm = handleSubmit(handleValidSubmit);

  return (
    <div
      className={cn(
        "relative flex min-h-screen w-full flex-col overflow-x-hidden bg-bg text-white",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 hidden overflow-hidden opacity-20 lg:block"
      >
        <MetaBalls
          color="#393A3E"
          cursorBallColor="#393A3E"
          cursorBallSize={2}
          ballCount={15}
          animationSize={10}
          enableMouseInteraction={true}
          enableTransparency={true}
          hoverSmoothness={0.15}
          clumpFactor={0.8}
          speed={0.2}
        />
      </div>

      <HeaderLoggedOut
        showSignOut={true}
        onSignOut={handleSignOut}
        className="relative z-10 border-b-[rgba(57,58,62,0.45)] lg:min-h-[96px] lg:px-20 max-[768px]:min-h-[64px] max-[768px]:px-4"
      />

      <main className="relative z-10 flex w-full flex-1 flex-col items-center justify-start px-4 pb-10 pt-5 tablet:justify-center tablet:px-8 tablet:py-12">
        <section
          aria-labelledby="onboarding-title"
          className="flex w-full max-w-[358px] flex-col rounded-[14px] border-[1.5px] border-blob bg-surface px-[18px] pb-7 pt-5 tablet:max-w-[700px] tablet:px-12 tablet:pb-10 tablet:pt-8"
        >
          <div className="flex flex-col items-center text-center">
            <StatusBadge
              tone="gold"
              className="min-h-8 rounded-pill border-gold bg-bg px-3.5 py-1 font-sans text-[12px] font-semibold tablet:px-4 tablet:text-[13px]"
            >
              <span className="inline-flex items-center gap-2">
                <span
                  className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-pill bg-gold font-ui text-[0.7rem] font-bold text-bg"
                  aria-hidden="true"
                >
                  T
                </span>
                <span className="hidden tablet:inline">
                  {t.onboarding.badgeDesktop}
                </span>
                <span className="tablet:hidden">
                  {t.onboarding.badgeMobile}
                </span>
              </span>
            </StatusBadge>

            <h1
              id="onboarding-title"
              className="m-0 mt-4 font-sans text-[20px] font-semibold leading-snug text-white tablet:mt-5 tablet:text-[26px]"
            >
              <span className="hidden tablet:inline">
                {t.onboarding.titleDesktop}
              </span>
              <span className="tablet:hidden">{t.onboarding.titleMobile}</span>
            </h1>

            <p className="m-0 mt-1.5 font-sans text-[13px] font-normal leading-5 text-muted tablet:mt-2 tablet:text-[15px]">
              {t.onboarding.subtitle}
            </p>
          </div>

          <form
            noValidate
            onSubmit={submitForm}
            className="mt-6 flex w-full flex-col gap-5 tablet:mt-7"
          >
            <Controller
              name="avatarKey"
              control={control}
              render={({ field }) => (
                <AvatarSelector
                  value={field.value}
                  nickname={liveNickname}
                  onChange={field.onChange}
                  disabled={isSubmitting}
                  error={resolveOnboardingFieldError(
                    errors.avatarKey?.message,
                    t.onboarding.errors,
                  )}
                />
              )}
            />

            <div className="grid grid-cols-1 gap-4 tablet:grid-cols-2">
              <Controller
                name="nickname"
                control={control}
                render={({ field }) => (
                  <TextField
                    id="onboarding-nickname"
                    name={field.name}
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    label={t.onboarding.nicknameLabel}
                    placeholder={t.onboarding.nicknamePlaceholder}
                    hint={t.onboarding.nicknameHint}
                    autoComplete="nickname"
                    maxLength={NICKNAME_MAX_LENGTH}
                    disabled={isSubmitting}
                    error={resolveOnboardingFieldError(
                      errors.nickname?.message,
                      t.onboarding.errors,
                    )}
                  />
                )}
              />

              <Controller
                name="age"
                control={control}
                render={({ field }) => (
                  <NumberField
                    id="onboarding-age"
                    name={field.name}
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    label={t.onboarding.ageLabel}
                    placeholder={t.onboarding.agePlaceholder}
                    hint={t.onboarding.ageHint}
                    inputMode="numeric"
                    min={AGE_MIN}
                    max={AGE_MAX}
                    step={1}
                    disabled={isSubmitting}
                    error={resolveOnboardingFieldError(
                      errors.age?.message,
                      t.onboarding.errors,
                    )}
                  />
                )}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 tablet:grid-cols-2">
              <Controller
                name="discord"
                control={control}
                render={({ field }) => (
                  <TextField
                    id="onboarding-discord"
                    name={field.name}
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    label={t.onboarding.discordLabel}
                    placeholder={t.onboarding.discordPlaceholder}
                    hint={t.onboarding.discordHint}
                    autoComplete="off"
                    disabled={isSubmitting}
                    error={resolveOnboardingFieldError(
                      errors.discord?.message,
                      t.onboarding.errors,
                    )}
                  />
                )}
              />

              <Controller
                name="steam"
                control={control}
                render={({ field }) => (
                  <TextField
                    id="onboarding-steam"
                    name={field.name}
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    label={t.onboarding.steamLabel}
                    placeholder={t.onboarding.steamPlaceholder}
                    hint={t.onboarding.steamHint}
                    autoComplete="off"
                    disabled={isSubmitting}
                    error={resolveOnboardingFieldError(
                      errors.steam?.message,
                      t.onboarding.errors,
                    )}
                  />
                )}
              />
            </div>

            <div
              role="note"
              className="flex items-center gap-3 rounded-lg border border-blob bg-bg px-4 py-3 text-muted-light"
            >
              <SecurityIcon
                size={18}
                className="shrink-0 text-beige"
                title={t.icons.security}
              />
              <p className="m-0 font-sans text-xs leading-relaxed text-muted-light tablet:text-[13px]">
                {t.onboarding.privacyNotice}
              </p>
            </div>

            {hasServerError && (
              <SystemAlert
                type="action-error"
                onRetry={submitForm}
                retrying={isSubmitting}
              />
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              loading={isSubmitting}
              loadingLabel={t.onboarding.submittingCta}
              disabled={isSubmitting}
              className="min-h-[48px] rounded-md font-sans text-[15px] font-medium tablet:min-h-[52px]"
            >
              {t.onboarding.submitCta}
            </Button>

            <p className="m-0 text-center font-sans text-xs leading-relaxed text-muted">
              {t.onboarding.editLaterHint}
            </p>
          </form>
        </section>
      </main>
    </div>
  );
}
