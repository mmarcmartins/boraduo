import { useId } from "react";
import { Avatar } from "@atoms/Avatar";
import { useI18n } from "@i18n";
import type { AvatarKey } from "@/types";
import { cn } from "@utils/cn";

export interface AvatarSelectorProps {
  value: AvatarKey;
  nickname: string;
  onChange: (value: AvatarKey) => void;
  disabled?: boolean;
  error?: string;
  className?: string;
}

export function AvatarSelector({
  value,
  nickname,
  onChange,
  disabled = false,
  error,
  className,
}: AvatarSelectorProps) {
  const { t } = useI18n();
  const baseId = useId();
  const labelId = `${baseId}-label`;
  const errorId = error ? `${baseId}-error` : undefined;

  const options: ReadonlyArray<{
    key: AvatarKey;
    title: string;
    description: string;
  }> = [
    {
      key: "initials",
      title: t.onboarding.avatarInitialsTitle,
      description: t.onboarding.avatarInitialsDescription,
    },
    {
      key: "neutral_01",
      title: t.onboarding.avatarDefaultTitle,
      description: t.onboarding.avatarDefaultDescription,
    },
  ];

  return (
    <div className={cn("flex w-full flex-col gap-2", className)}>
      <span
        id={labelId}
        className="font-ui text-sm font-medium text-muted-light"
      >
        {t.onboarding.avatarSectionLabel}
      </span>

      <div
        role="radiogroup"
        aria-labelledby={labelId}
        aria-invalid={error ? true : undefined}
        aria-describedby={errorId}
        className="grid grid-cols-2 gap-3"
      >
        {options.map((option) => {
          const isSelected = value === option.key;

          return (
            <button
              key={option.key}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={disabled}
              onClick={() => onChange(option.key)}
              className={cn(
                "flex min-h-[124px] cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border px-3 py-4 text-center transition-[border-color,background-color,box-shadow] duration-[140ms] ease-[ease] focus-visible:border-blue focus-visible:shadow-[0_0_0_2px_rgba(76,169,255,0.28)] focus-visible:outline-none",
                isSelected
                  ? "border-[1.5px] border-beige bg-button-bg shadow-[0_0_0_1px_rgba(237,207,170,0.28)]"
                  : "border-blob bg-input-bg hover:border-muted hover:bg-surface-alt",
                error && !isSelected && "border-[rgba(255,34,97,0.6)]",
                disabled && "cursor-not-allowed opacity-55",
              )}
            >
              {option.key === "initials" ? (
                <Avatar
                  variant="initials"
                  nickname={nickname}
                  size="lg"
                  ringTone={isSelected ? "beige" : "none"}
                />
              ) : (
                <Avatar
                  variant="default"
                  size="lg"
                  ringTone={isSelected ? "beige" : "none"}
                />
              )}

              <div className="flex flex-col items-center gap-0.5">
                <span
                  className={cn(
                    "font-ui text-sm font-semibold leading-tight",
                    isSelected ? "text-beige-light" : "text-white",
                  )}
                >
                  {option.title}
                </span>
                <span className="font-sans text-[11.5px] leading-snug text-muted">
                  {option.description}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {error && (
        <span
          id={errorId}
          role="alert"
          className="font-ui text-xs font-medium text-pink"
        >
          {error}
        </span>
      )}
    </div>
  );
}
