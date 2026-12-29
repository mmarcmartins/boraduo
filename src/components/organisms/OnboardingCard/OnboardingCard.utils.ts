import type { OnboardingPayload, OnboardingPrefill } from "@/types";
import type { TranslationDictionary } from "@i18n";
import type {
  OnboardingFormInput,
  OnboardingValidationCode,
} from "@utils/onboarding";

export function buildOnboardingDefaultValues(
  prefill?: OnboardingPrefill,
): OnboardingFormInput {
  return {
    avatarKey: "initials",
    nickname: prefill?.nickname ?? "",
    age: "",
    discord: prefill?.discord ?? "",
    steam: "",
  };
}

export function resolveOnboardingFieldError(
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

export function normalizeOnboardingPayload(
  data: OnboardingPayload,
): OnboardingPayload {
  return {
    avatarKey: data.avatarKey,
    nickname: data.nickname,
    age: data.age,
    ...(data.discord ? { discord: data.discord } : {}),
    ...(data.steam ? { steam: data.steam } : {}),
  };
}

export async function submitOnboardingRequest(
  payload: OnboardingPayload,
): Promise<void> {
  const response = await fetch("/api/onboarding", {
    method: "POST",
    credentials: "same-origin",
    headers: {
      "content-type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`Onboarding submit failed with status ${response.status}`);
  }

  window.location.assign("/");
}

export async function signOutRequest(): Promise<void> {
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
