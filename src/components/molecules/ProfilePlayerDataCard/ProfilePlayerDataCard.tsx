import { Controller, type Control } from "react-hook-form";
import { NumberField, TextField } from "@molecules/FormFields";
import { useI18n } from "@i18n";
import { cn } from "@utils/cn";
import {
  AGE_MAX,
  AGE_MIN,
  NICKNAME_MAX_LENGTH,
} from "@utils/onboarding";
import type { ProfileFormInput } from "@utils/profile";

export interface ProfilePlayerDataErrors {
  nickname?: string;
  age?: string;
}

export interface ProfilePlayerDataCardProps {
  control: Control<ProfileFormInput, unknown>;
  errors?: ProfilePlayerDataErrors;
  disabled?: boolean;
  className?: string;
}

export function ProfilePlayerDataCard({
  control,
  errors,
  disabled = false,
  className,
}: ProfilePlayerDataCardProps) {
  const { t } = useI18n();

  return (
    <section
      aria-labelledby="profile-player-data-title"
      className={cn(
        "flex w-full flex-col gap-5 rounded-[14px] border-[1.5px] border-blob bg-surface p-5 tablet:p-6",
        className,
      )}
    >
      <h2
        id="profile-player-data-title"
        className="m-0 font-sans text-[18px] font-semibold leading-snug text-white"
      >
        {t.profile.playerDataCardTitle}
      </h2>

      <div className="grid grid-cols-1 gap-4 tablet:grid-cols-2">
        <Controller
          name="nickname"
          control={control}
          render={({ field }) => (
            <TextField
              id="profile-nickname"
              name={field.name}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              label={t.onboarding.nicknameLabel}
              placeholder={t.onboarding.nicknamePlaceholder}
              hint={t.onboarding.nicknameHint}
              autoComplete="nickname"
              maxLength={NICKNAME_MAX_LENGTH}
              disabled={disabled}
              error={errors?.nickname}
            />
          )}
        />

        <Controller
          name="age"
          control={control}
          render={({ field }) => (
            <NumberField
              id="profile-age"
              name={field.name}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              label={t.onboarding.ageLabel}
              placeholder={t.onboarding.agePlaceholder}
              hint={t.profile.ageHint}
              inputMode="numeric"
              min={AGE_MIN}
              max={AGE_MAX}
              step={1}
              disabled={disabled}
              error={errors?.age}
            />
          )}
        />
      </div>
    </section>
  );
}
