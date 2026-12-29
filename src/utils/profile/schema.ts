import { z } from "zod";
import type {
  AuthProvider,
  AudioPreferences,
  LinkedProviderAccount,
  OnboardingPayload,
  ProfileUpdatePayload,
} from "../../types.ts";
import {
  onboardingFormSchema,
  type OnboardingFormInput,
  type OnboardingValidationCode,
} from "../onboarding/schema.ts";

const optionalDeviceId = z
  .union([z.string(), z.undefined(), z.null()])
  .transform((value) => {
    if (typeof value !== "string") {
      return undefined;
    }
    const trimmed = value.trim();
    return trimmed === "" ? undefined : trimmed;
  });

export const profileFormSchema = onboardingFormSchema.and(
  z.object({
    audioInputId: optionalDeviceId,
    audioOutputId: optionalDeviceId,
  }),
);

export interface ProfileFormInput extends OnboardingFormInput {
  audioInputId: string;
  audioOutputId: string;
}

export type ProfileParseResult =
  | { ok: true; data: ProfileUpdatePayload }
  | {
      ok: false;
      errors: Partial<Record<keyof OnboardingPayload, OnboardingValidationCode>>;
    };

export function parseProfileUpdatePayload(input: unknown): ProfileParseResult {
  const normalizedInput =
    typeof input === "object" && input !== null && !Array.isArray(input)
      ? {
          ...(input as Record<string, unknown>),
          audioInputId:
            (input as Record<string, unknown>).audioInputId ??
            ((input as Record<string, unknown>).audioPreferences as
              | AudioPreferences
              | undefined)?.inputDeviceId,
          audioOutputId:
            (input as Record<string, unknown>).audioOutputId ??
            ((input as Record<string, unknown>).audioPreferences as
              | AudioPreferences
              | undefined)?.outputDeviceId,
        }
      : input;

  const result = profileFormSchema.safeParse(normalizedInput);
  if (result.success) {
    const audioPreferences: AudioPreferences = {};
    if (result.data.audioInputId) {
      audioPreferences.inputDeviceId = result.data.audioInputId;
    }
    if (result.data.audioOutputId) {
      audioPreferences.outputDeviceId = result.data.audioOutputId;
    }
    const data: ProfileUpdatePayload = {
      avatarKey: result.data.avatarKey,
      nickname: result.data.nickname,
      age: result.data.age,
      ...(result.data.discord ? { discord: result.data.discord } : {}),
      ...(result.data.steam ? { steam: result.data.steam } : {}),
      ...(Object.keys(audioPreferences).length > 0 ? { audioPreferences } : {}),
    };
    return { ok: true, data };
  }

  const errors: Partial<Record<keyof OnboardingPayload, OnboardingValidationCode>> = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as keyof OnboardingPayload | undefined;
    if (field && !errors[field]) {
      errors[field] = issue.message as OnboardingValidationCode;
    }
  }
  return { ok: false, errors };
}

export function normalizeLinkedAccounts(
  accounts?: readonly LinkedProviderAccount[],
): LinkedProviderAccount[] {
  const byProvider = new Map<AuthProvider, LinkedProviderAccount>();
  for (const account of accounts ?? []) {
    byProvider.set(account.provider, account);
  }
  return (["google", "discord"] as const).map(
    (provider) =>
      byProvider.get(provider) ?? {
        provider,
        connected: false,
      },
  );
}

export function canUnlinkProvider(
  accounts: readonly LinkedProviderAccount[],
  provider: AuthProvider,
): boolean {
  const normalized = normalizeLinkedAccounts(accounts);
  const target = normalized.find((item) => item.provider === provider);
  if (!target?.connected) {
    return false;
  }
  const connectedCount = normalized.filter((item) => item.connected).length;
  return connectedCount > 1;
}
