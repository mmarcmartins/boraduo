import { Button } from "@atoms/Button";
import { StatusBadge } from "@atoms/StatusBadge";
import { DeviceSelectField } from "@molecules/FormFields";
import { useI18n } from "@i18n";
import type { AuthProvider, LinkedProviderAccount } from "@/types";
import { cn } from "@utils/cn";
import {
  canUnlinkProvider,
  normalizeLinkedAccounts,
  type AudioDeviceOption,
} from "@utils/profile";

export interface ProfileLinkedAccountsCardProps {
  accounts?: readonly LinkedProviderAccount[];
  pendingProvider?: AuthProvider | null;
  onConnectProvider: (provider: AuthProvider) => void;
  onRequestUnlinkProvider: (provider: AuthProvider) => void;
  audioInputs: AudioDeviceOption[];
  audioOutputs: AudioDeviceOption[];
  audioInputId: string;
  audioOutputId: string;
  onAudioInputChange: (deviceId: string) => void;
  onAudioOutputChange: (deviceId: string) => void;
  permissionNeeded?: boolean;
  supportsOutputSelection?: boolean;
  disabled?: boolean;
  className?: string;
}

export function ProfileLinkedAccountsCard({
  accounts,
  pendingProvider = null,
  onConnectProvider,
  onRequestUnlinkProvider,
  audioInputs,
  audioOutputs,
  audioInputId,
  audioOutputId,
  onAudioInputChange,
  onAudioOutputChange,
  permissionNeeded = false,
  supportsOutputSelection = true,
  disabled = false,
  className,
}: ProfileLinkedAccountsCardProps) {
  const { t } = useI18n();
  const normalizedAccounts = normalizeLinkedAccounts(accounts);

  return (
    <section
      aria-labelledby="profile-linked-accounts-title"
      className={cn(
        "flex w-full flex-col gap-6 rounded-[14px] border-[1.5px] border-blob bg-surface p-5 tablet:p-6",
        className,
      )}
    >
      <div className="flex flex-col gap-4">
        <h2
          id="profile-linked-accounts-title"
          className="m-0 font-sans text-[18px] font-semibold leading-snug text-white"
        >
          {t.profile.linkedAccountsTitle}
        </h2>

        <div className="flex flex-col gap-3">
          {normalizedAccounts.map((account) => {
            const isDiscord = account.provider === "discord";
            const providerName = isDiscord
              ? t.profile.discordLabel
              : t.profile.steamProviderLabel;
            const providerBadge = isDiscord ? "D" : "S";
            const canUnlink = canUnlinkProvider(
              normalizedAccounts,
              account.provider,
            );
            const isPending = pendingProvider === account.provider;
            const actionDisabled = disabled || pendingProvider !== null;

            return (
              <div
                key={account.provider}
                data-provider={account.provider}
                className="flex flex-col gap-3 rounded-lg border border-blob bg-bg px-4 py-3.5 tablet:flex-row tablet:items-center tablet:justify-between"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-blob bg-surface-alt font-ui text-sm font-bold text-beige-light"
                  >
                    {providerBadge}
                  </span>

                  <div className="flex min-w-0 flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-ui text-sm font-semibold text-white">
                        {providerName}
                      </span>

                      {account.connected && account.isPrimary && (
                        <StatusBadge tone="beige">
                          {t.profile.primaryAccountBadge}
                        </StatusBadge>
                      )}

                      {account.connected && !account.isPrimary && (
                        <StatusBadge tone="lime">
                          {t.profile.connectedBadge}
                        </StatusBadge>
                      )}
                    </div>

                    <span className="truncate font-sans text-xs text-muted">
                      {account.connected && account.identifier
                        ? account.identifier
                        : t.profile.notConnectedLabel}
                    </span>
                  </div>
                </div>

                <div className="flex shrink-0 items-center justify-end">
                  {account.connected ? (
                    canUnlink ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        loading={isPending}
                        loadingLabel={t.profile.unlinkingAction}
                        disabled={actionDisabled}
                        onClick={() =>
                          onRequestUnlinkProvider(account.provider)
                        }
                      >
                        {t.profile.unlinkAction}
                      </Button>
                    ) : (
                      <p className="m-0 max-w-[240px] text-left font-sans text-xs leading-snug text-muted tablet:text-right">
                        {t.profile.lastProviderHint}
                      </p>
                    )
                  ) : (
                    <Button
                      variant="secondary"
                      size="sm"
                      loading={isPending}
                      loadingLabel={t.profile.connectingAction}
                      disabled={actionDisabled}
                      onClick={() => onConnectProvider(account.provider)}
                    >
                      {t.profile.connectAction}
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="h-px w-full bg-blob" aria-hidden="true" />

      <div className="flex flex-col gap-4">
        <h3 className="m-0 font-sans text-[16px] font-semibold leading-snug text-white">
          {t.profile.audioPreferencesTitle}
        </h3>

        <div className="grid grid-cols-1 gap-4 tablet:grid-cols-2">
          <DeviceSelectField
            id="profile-audio-input"
            label={t.profile.defaultMicLabel}
            options={audioInputs}
            value={audioInputId}
            onChange={(event) => onAudioInputChange(event.target.value)}
            hint={permissionNeeded ? t.profile.micPermissionHint : undefined}
            disabled={disabled}
          />

          <DeviceSelectField
            id="profile-audio-output"
            label={t.profile.defaultOutputLabel}
            options={audioOutputs}
            value={audioOutputId}
            onChange={(event) => onAudioOutputChange(event.target.value)}
            hint={
              !supportsOutputSelection
                ? t.profile.outputUnsupportedHint
                : undefined
            }
            disabled={disabled || !supportsOutputSelection}
          />
        </div>
      </div>
    </section>
  );
}
