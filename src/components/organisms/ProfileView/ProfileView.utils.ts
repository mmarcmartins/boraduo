import type { z } from "zod";
import type { HeaderAuthBalance, HeaderAuthUser } from "@organisms/HeaderAuth";
import type { TranslationDictionary } from "@i18n";
import type {
  AudioPreferences,
  AuthProvider,
  AuthUser,
  ProfileUpdatePayload,
} from "@/types";
import type { OnboardingValidationCode } from "@utils/onboarding";
import {
  DEFAULT_DEVICE_ID,
  profileFormSchema,
  type ProfileFormInput,
} from "@utils/profile";

export type ProfileFormOutput = z.output<typeof profileFormSchema>;

export function buildProfileDefaultValues(
  user: AuthUser,
  storedAudio?: AudioPreferences,
): ProfileFormInput {
  return {
    avatarKey: user.avatarKey ?? "initials",
    nickname: user.name ?? "",
    age: user.age !== undefined ? String(user.age) : "",
    discord: user.discord ?? "",
    steam: user.steam ?? "",
    audioInputId:
      user.audioPreferences?.inputDeviceId ??
      storedAudio?.inputDeviceId ??
      DEFAULT_DEVICE_ID,
    audioOutputId:
      user.audioPreferences?.outputDeviceId ??
      storedAudio?.outputDeviceId ??
      DEFAULT_DEVICE_ID,
  };
}

export function toProfileUpdatePayload(
  data: ProfileFormOutput,
): ProfileUpdatePayload {
  const audioPreferences: AudioPreferences = {};
  if (data.audioInputId) {
    audioPreferences.inputDeviceId = data.audioInputId;
  }
  if (data.audioOutputId) {
    audioPreferences.outputDeviceId = data.audioOutputId;
  }

  return {
    avatarKey: data.avatarKey,
    nickname: data.nickname,
    age: data.age,
    ...(data.discord ? { discord: data.discord } : {}),
    ...(data.steam ? { steam: data.steam } : {}),
    ...(Object.keys(audioPreferences).length > 0 ? { audioPreferences } : {}),
  };
}

export function toHeaderAuthBalance(user: AuthUser): HeaderAuthBalance {
  const tokens = user.tokens ?? 0;
  if (tokens > 0) {
    return {
      status: "active",
      tokens,
      savedSeconds: user.savedSeconds,
    };
  }
  return { status: "zero" };
}

export function toHeaderAuthUser(user: AuthUser): HeaderAuthUser {
  return {
    nickname: user.name,
    avatarVariant: user.avatarKey === "initials" ? "initials" : "default",
  };
}

export function resolveProfileFieldError(
  message: string | undefined,
  errors: TranslationDictionary["onboarding"]["errors"],
): string | undefined {
  if (!message) {
    return undefined;
  }
  if (message in errors) {
    return errors[message as OnboardingValidationCode];
  }
  return undefined;
}

export function formatUnlinkModalBody(
  template: string,
  providerLabel: string,
): string {
  return template.replace("{provider}", providerLabel);
}

function extractUserFromResponse(body: unknown): AuthUser {
  if (typeof body === "object" && body !== null) {
    const record = body as Record<string, unknown>;
    if (record.user && typeof record.user === "object") {
      return record.user as AuthUser;
    }
    if (
      record.session &&
      typeof record.session === "object" &&
      "user" in (record.session as Record<string, unknown>)
    ) {
      return (record.session as { user: AuthUser }).user;
    }
  }
  return body as AuthUser;
}

export async function updateProfileRequest(
  payload: ProfileUpdatePayload,
): Promise<AuthUser> {
  const response = await fetch("/api/profile", {
    method: "PATCH",
    credentials: "same-origin",
    headers: {
      "content-type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`Profile update failed with status ${response.status}`);
  }

  const body: unknown = await response.json();
  return extractUserFromResponse(body);
}

export async function linkProviderRequest(
  provider: AuthProvider,
): Promise<AuthUser> {
  const response = await fetch(`/api/profile/providers/${provider}`, {
    method: "POST",
    credentials: "same-origin",
    headers: { accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Link provider failed with status ${response.status}`);
  }

  const body: unknown = await response.json();
  return extractUserFromResponse(body);
}

export async function unlinkProviderRequest(
  provider: AuthProvider,
): Promise<AuthUser> {
  const response = await fetch(`/api/profile/providers/${provider}`, {
    method: "DELETE",
    credentials: "same-origin",
    headers: { accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Unlink provider failed with status ${response.status}`);
  }

  const body: unknown = await response.json();
  return extractUserFromResponse(body);
}

export async function signOutProfileRequest(): Promise<void> {
  try {
    await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "same-origin",
      headers: { accept: "application/json" },
    });
  } finally {
    window.location.assign("/");
  }
}

export async function deleteAccountRequest(): Promise<void> {
  const response = await fetch("/api/profile", {
    method: "DELETE",
    credentials: "same-origin",
    headers: { accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Delete account failed with status ${response.status}`);
  }

  window.location.assign("/");
}
