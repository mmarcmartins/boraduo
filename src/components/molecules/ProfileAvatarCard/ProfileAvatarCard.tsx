import { Avatar } from "@atoms/Avatar";
import { AvatarSelector } from "@molecules/AvatarSelector";
import { useI18n } from "@i18n";
import type { AvatarKey } from "@/types";
import { cn } from "@utils/cn";

export interface ProfileAvatarCardProps {
  avatarKey: AvatarKey;
  nickname: string;
  onAvatarChange: (value: AvatarKey) => void;
  disabled?: boolean;
  error?: string;
  className?: string;
}

export function ProfileAvatarCard({
  avatarKey,
  nickname,
  onAvatarChange,
  disabled = false,
  error,
  className,
}: ProfileAvatarCardProps) {
  const { t } = useI18n();
  const displayNickname = nickname.trim() || "—";

  return (
    <section
      aria-labelledby="profile-avatar-card-title"
      className={cn(
        "flex w-full flex-col gap-5 rounded-[14px] border-[1.5px] border-blob bg-surface p-5 tablet:p-6",
        className,
      )}
    >
      <h2
        id="profile-avatar-card-title"
        className="m-0 font-sans text-[18px] font-semibold leading-snug text-white"
      >
        {t.profile.avatarCardTitle}
      </h2>

      <div
        data-testid="profile-avatar-preview"
        className="flex flex-col items-center gap-2.5 rounded-lg border border-blob bg-bg px-4 py-5 text-center"
      >
        {avatarKey === "initials" ? (
          <Avatar
            variant="initials"
            nickname={nickname}
            size="lg"
            ringTone="beige"
          />
        ) : (
          <Avatar variant="default" size="lg" ringTone="beige" />
        )}

        <p className="m-0 max-w-full truncate font-ui text-base font-semibold text-white">
          {displayNickname}
        </p>

        <p className="m-0 font-sans text-xs leading-relaxed text-muted">
          {t.profile.avatarCardHint}
        </p>
      </div>

      <AvatarSelector
        value={avatarKey}
        nickname={nickname}
        onChange={onAvatarChange}
        disabled={disabled}
        error={error}
      />
    </section>
  );
}
