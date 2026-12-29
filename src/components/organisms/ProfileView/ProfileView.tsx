import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@atoms/Button";
import { MetaBalls } from "@atoms/MetaBalls";
import { ProfileAccountCard } from "@molecules/ProfileAccountCard";
import { ProfileAvatarCard } from "@molecules/ProfileAvatarCard";
import { ProfileLinkedAccountsCard } from "@molecules/ProfileLinkedAccountsCard";
import { ProfilePlayerDataCard } from "@molecules/ProfilePlayerDataCard";
import { SystemAlert } from "@molecules/SystemAlert";
import { HeaderAuth } from "@organisms/HeaderAuth";
import { Modal } from "@organisms/Modal";
import { useI18n } from "@i18n";
import type {
  AuthProvider,
  AuthUser,
  ProfileUpdatePayload,
} from "@/types";
import { cn } from "@utils/cn";
import {
  DEFAULT_DEVICE_ID,
  enumerateAudioDevices,
  loadAudioPreferences,
  profileFormSchema,
  saveAudioPreferences,
  type ProfileFormInput,
} from "@utils/profile";
import { queryClient } from "@utils/query";
import { showSuccessToast } from "@utils/toast";
import {
  buildProfileDefaultValues,
  deleteAccountRequest,
  formatUnlinkModalBody,
  linkProviderRequest,
  resolveProfileFieldError,
  signOutProfileRequest,
  toHeaderAuthBalance,
  toHeaderAuthUser,
  toProfileUpdatePayload,
  unlinkProviderRequest,
  updateProfileRequest,
  type ProfileFormOutput,
} from "./ProfileView.utils";

export interface ProfileViewProps {
  user: AuthUser;
  onSaveProfile?: (payload: ProfileUpdatePayload) => Promise<AuthUser>;
  onLinkProvider?: (provider: AuthProvider) => Promise<AuthUser>;
  onUnlinkProvider?: (provider: AuthProvider) => Promise<AuthUser>;
  onSignOut?: () => Promise<void>;
  onDeleteAccount?: () => Promise<void>;
  initialSaveError?: boolean;
  className?: string;
}

export function ProfileView({
  user,
  onSaveProfile,
  onLinkProvider,
  onUnlinkProvider,
  onSignOut,
  onDeleteAccount,
  initialSaveError = false,
  className,
}: ProfileViewProps) {
  const { locale, t } = useI18n();
  const [currentUser, setCurrentUser] = useState<AuthUser>(user);
  const [pendingUnlinkProvider, setPendingUnlinkProvider] =
    useState<AuthProvider | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ProfileFormInput, unknown, ProfileFormOutput>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: buildProfileDefaultValues(user, loadAudioPreferences()),
  });

  const audioDevicesQuery = useQuery(
    {
      queryKey: ["profile-audio-devices", locale],
      queryFn: () =>
        enumerateAudioDevices({
          systemDefault: t.profile.systemDefaultDevice,
          microphonePrefix: t.profile.microphoneFallbackPrefix,
          speakerPrefix: t.profile.speakerFallbackPrefix,
        }),
    },
    queryClient,
  );

  const saveMutation = useMutation(
    {
      mutationFn: async (data: ProfileFormOutput) => {
        const payload = toProfileUpdatePayload(data);
        const updatedUser = onSaveProfile
          ? await onSaveProfile(payload)
          : await updateProfileRequest(payload);
        saveAudioPreferences(payload.audioPreferences ?? {});
        return updatedUser;
      },
      onSuccess: (updatedUser) => {
        setCurrentUser(updatedUser);
        showSuccessToast(t.profile.savedToast, "profile-saved-toast");
      },
    },
    queryClient,
  );

  const linkProviderMutation = useMutation(
    {
      mutationFn: async (provider: AuthProvider) =>
        onLinkProvider
          ? onLinkProvider(provider)
          : linkProviderRequest(provider),
      onSuccess: (updatedUser) => {
        setCurrentUser(updatedUser);
        showSuccessToast(
          t.profile.providerLinkedToast,
          "profile-provider-linked-toast",
        );
      },
    },
    queryClient,
  );

  const unlinkProviderMutation = useMutation(
    {
      mutationFn: async (provider: AuthProvider) =>
        onUnlinkProvider
          ? onUnlinkProvider(provider)
          : unlinkProviderRequest(provider),
      onSuccess: (updatedUser) => {
        setCurrentUser(updatedUser);
        setPendingUnlinkProvider(null);
        showSuccessToast(
          t.profile.providerUnlinkedToast,
          "profile-provider-unlinked-toast",
        );
      },
    },
    queryClient,
  );

  const signOutMutation = useMutation(
    {
      mutationFn: async () => {
        if (onSignOut) {
          await onSignOut();
          return;
        }
        await signOutProfileRequest();
      },
    },
    queryClient,
  );

  const deleteAccountMutation = useMutation(
    {
      mutationFn: async () => {
        if (onDeleteAccount) {
          await onDeleteAccount();
          return;
        }
        await deleteAccountRequest();
      },
      onSuccess: () => {
        setDeleteModalOpen(false);
      },
    },
    queryClient,
  );

  const liveNickname = watch("nickname");
  const liveAvatarKey = watch("avatarKey");
  const audioInputId = watch("audioInputId");
  const audioOutputId = watch("audioOutputId");

  const isSaving = saveMutation.isPending;
  const hasSaveError =
    saveMutation.isError || (initialSaveError && saveMutation.isIdle);

  const pendingProvider: AuthProvider | null = linkProviderMutation.isPending
    ? (linkProviderMutation.variables ?? null)
    : unlinkProviderMutation.isPending
      ? (unlinkProviderMutation.variables ?? null)
      : null;

  const fallbackAudioOption = [
    { value: DEFAULT_DEVICE_ID, label: t.profile.systemDefaultDevice },
  ];
  const audioInputs = audioDevicesQuery.data?.inputs ?? fallbackAudioOption;
  const audioOutputs = audioDevicesQuery.data?.outputs ?? fallbackAudioOption;
  const permissionNeeded = audioDevicesQuery.data?.permissionNeeded ?? false;
  const supportsOutputSelection =
    audioDevicesQuery.data?.supportsOutputSelection ?? true;

  const handleValidSubmit = (data: ProfileFormOutput) => {
    if (isSaving) return;
    saveMutation.mutate(data);
  };

  const submitForm = handleSubmit(handleValidSubmit);

  const handleSignOut = () => {
    if (signOutMutation.isPending) return;
    signOutMutation.mutate();
  };

  const handleConnectProvider = (provider: AuthProvider) => {
    if (pendingProvider !== null) return;
    linkProviderMutation.mutate(provider);
  };

  const handleConfirmUnlink = () => {
    if (!pendingUnlinkProvider || unlinkProviderMutation.isPending) return;
    unlinkProviderMutation.mutate(pendingUnlinkProvider);
  };

  const handleConfirmDeleteAccount = () => {
    if (deleteAccountMutation.isPending) return;
    deleteAccountMutation.mutate();
  };

  const pendingUnlinkLabel =
    pendingUnlinkProvider === "discord"
      ? t.profile.discordLabel
      : t.profile.steamProviderLabel;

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

      <HeaderAuth
        balance={toHeaderAuthBalance(currentUser)}
        user={toHeaderAuthUser(currentUser)}
        className="relative z-10 border-b-[rgba(57,58,62,0.45)] lg:min-h-[96px] lg:px-20 max-[768px]:min-h-[64px] max-[768px]:px-4"
      />

      <main className="relative z-10 mx-auto flex w-full max-w-[1120px] flex-1 flex-col gap-6 px-4 pb-10 pt-6 tablet:px-8 tablet:py-10">
        <div className="flex flex-col gap-4 tablet:flex-row tablet:items-end tablet:justify-between">
          <div className="flex flex-col gap-1.5">
            <h1 className="m-0 font-sans text-[24px] font-semibold leading-tight text-white tablet:text-[30px]">
              {t.profile.pageTitle}
            </h1>
            <p className="m-0 font-sans text-[13.5px] font-normal leading-relaxed text-muted tablet:text-[15px]">
              {t.profile.pageSubtitle}
            </p>
          </div>

          <Button
            type="submit"
            form="profile-form"
            variant="primary"
            size="md"
            loading={isSaving}
            loadingLabel={t.profile.savingChanges}
            disabled={isSaving}
            className="hidden shrink-0 tablet:inline-flex"
          >
            {t.profile.saveChanges}
          </Button>
        </div>

        {hasSaveError && (
          <SystemAlert
            type="action-error"
            onRetry={submitForm}
            retrying={isSaving}
          />
        )}

        <form
          id="profile-form"
          noValidate
          onSubmit={submitForm}
          className="flex w-full flex-col gap-6"
        >
          <div className="grid grid-cols-1 items-start gap-6 tablet:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            <div className="flex flex-col gap-6">
              <ProfileAvatarCard
                avatarKey={liveAvatarKey}
                nickname={liveNickname}
                onAvatarChange={(value) =>
                  setValue("avatarKey", value, { shouldDirty: true })
                }
                disabled={isSaving}
                error={resolveProfileFieldError(
                  errors.avatarKey?.message,
                  t.onboarding.errors,
                )}
              />

              <ProfileAccountCard
                signingOut={signOutMutation.isPending}
                disabled={deleteAccountMutation.isPending}
                onSignOut={handleSignOut}
                onRequestDeleteAccount={() => setDeleteModalOpen(true)}
              />
            </div>

            <div className="flex flex-col gap-6">
              <ProfilePlayerDataCard
                control={control}
                errors={{
                  nickname: resolveProfileFieldError(
                    errors.nickname?.message,
                    t.onboarding.errors,
                  ),
                  age: resolveProfileFieldError(
                    errors.age?.message,
                    t.onboarding.errors,
                  ),
                  discord: resolveProfileFieldError(
                    errors.discord?.message,
                    t.onboarding.errors,
                  ),
                  steam: resolveProfileFieldError(
                    errors.steam?.message,
                    t.onboarding.errors,
                  ),
                }}
                disabled={isSaving}
              />

              <ProfileLinkedAccountsCard
                accounts={currentUser.linkedAccounts}
                pendingProvider={pendingProvider}
                onConnectProvider={handleConnectProvider}
                onRequestUnlinkProvider={(provider) =>
                  setPendingUnlinkProvider(provider)
                }
                audioInputs={audioInputs}
                audioOutputs={audioOutputs}
                audioInputId={audioInputId}
                audioOutputId={audioOutputId}
                onAudioInputChange={(deviceId) =>
                  setValue("audioInputId", deviceId, { shouldDirty: true })
                }
                onAudioOutputChange={(deviceId) =>
                  setValue("audioOutputId", deviceId, { shouldDirty: true })
                }
                permissionNeeded={permissionNeeded}
                supportsOutputSelection={supportsOutputSelection}
                disabled={isSaving}
              />
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            loading={isSaving}
            loadingLabel={t.profile.savingChanges}
            disabled={isSaving}
            className="min-h-[48px] tablet:hidden"
          >
            {t.profile.saveChanges}
          </Button>
        </form>
      </main>

      <Modal
        open={pendingUnlinkProvider !== null}
        onClose={() => {
          if (!unlinkProviderMutation.isPending) {
            setPendingUnlinkProvider(null);
          }
        }}
        title={t.profile.unlinkModalTitle}
        footer={
          <>
            <Button
              variant="ghost"
              size="md"
              disabled={unlinkProviderMutation.isPending}
              onClick={() => setPendingUnlinkProvider(null)}
            >
              {t.profile.unlinkModalCancel}
            </Button>
            <Button
              variant="danger"
              size="md"
              loading={unlinkProviderMutation.isPending}
              loadingLabel={t.profile.unlinkingAction}
              disabled={unlinkProviderMutation.isPending}
              onClick={handleConfirmUnlink}
            >
              {t.profile.unlinkModalConfirm}
            </Button>
          </>
        }
      >
        <p className="m-0">
          {formatUnlinkModalBody(
            t.profile.unlinkModalBody,
            pendingUnlinkLabel,
          )}
        </p>
      </Modal>

      <Modal
        open={deleteModalOpen}
        onClose={() => {
          if (!deleteAccountMutation.isPending) {
            setDeleteModalOpen(false);
          }
        }}
        title={t.profile.deleteModalTitle}
        footer={
          <>
            <Button
              variant="ghost"
              size="md"
              disabled={deleteAccountMutation.isPending}
              onClick={() => setDeleteModalOpen(false)}
            >
              {t.profile.deleteModalCancel}
            </Button>
            <Button
              variant="danger"
              size="md"
              loading={deleteAccountMutation.isPending}
              loadingLabel={t.profile.deleteModalDeleting}
              disabled={deleteAccountMutation.isPending}
              onClick={handleConfirmDeleteAccount}
            >
              {t.profile.deleteModalConfirm}
            </Button>
          </>
        }
      >
        <p className="m-0">{t.profile.deleteModalBody}</p>
      </Modal>
    </div>
  );
}
