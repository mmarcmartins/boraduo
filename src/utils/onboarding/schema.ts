import { z } from "zod";
import type { AvatarKey, OnboardingPayload } from "../../types.ts";

export const AVATAR_KEYS = ["initials", "neutral_01"] as const;

export const NICKNAME_MIN_LENGTH = 2;
export const NICKNAME_MAX_LENGTH = 40;
export const AGE_MIN = 13;
export const AGE_MAX = 120;

export type OnboardingValidationCode =
  | "avatar_invalid"
  | "nickname_required"
  | "nickname_too_short"
  | "nickname_too_long"
  | "age_required"
  | "age_invalid"
  | "age_too_young"
  | "age_too_old"
  | "discord_invalid"
  | "steam_invalid"
  | "contact_required";

const DISCORD_HANDLE_REGEX = /^(?!.*\.\.)[a-zA-Z0-9._]{2,32}(?:#\d{4})?$/;
const STEAM_NICK_REGEX = /^[a-zA-Z0-9._-]{2,32}$/;
const STEAM_URL_REGEX =
  /^https?:\/\/(?:www\.)?steamcommunity\.com\/(?:id\/[a-zA-Z0-9_-]{2,32}|profiles\/\d{17})\/?$/i;

export function isValidDiscordHandle(value: string): boolean {
  return DISCORD_HANDLE_REGEX.test(value);
}

export function isValidSteamContact(value: string): boolean {
  return STEAM_NICK_REGEX.test(value) || STEAM_URL_REGEX.test(value);
}

const optionalTrimmedString = z
  .union([z.string(), z.undefined(), z.null()])
  .transform((value) => {
    if (typeof value !== "string") {
      return undefined;
    }
    const trimmed = value.trim();
    return trimmed === "" ? undefined : trimmed;
  });

export const onboardingFormSchema = z
  .object({
    avatarKey: z.enum(AVATAR_KEYS, {
      errorMap: () => ({ message: "avatar_invalid" }),
    }),
    nickname: z
      .string({ required_error: "nickname_required" })
      .transform((value) => value.trim())
      .superRefine((value, ctx) => {
        if (value.length === 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "nickname_required",
          });
          return;
        }
        if (value.length < NICKNAME_MIN_LENGTH) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "nickname_too_short",
          });
          return;
        }
        if (value.length > NICKNAME_MAX_LENGTH) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "nickname_too_long",
          });
        }
      }),
    age: z
      .union([z.number(), z.string(), z.undefined(), z.null()])
      .superRefine((value, ctx) => {
        if (
          value === undefined ||
          value === null ||
          (typeof value === "string" && value.trim() === "")
        ) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "age_required",
          });
          return;
        }
        if (typeof value === "string" && !/^\d+$/.test(value.trim())) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "age_invalid",
          });
          return;
        }
        const parsed =
          typeof value === "number" ? value : Number.parseInt(value.trim(), 10);
        if (!Number.isInteger(parsed) || Number.isNaN(parsed)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "age_invalid",
          });
          return;
        }
        if (parsed < AGE_MIN) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "age_too_young",
          });
          return;
        }
        if (parsed > AGE_MAX) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "age_too_old",
          });
        }
      })
      .transform((value) =>
        typeof value === "number"
          ? value
          : Number.parseInt(String(value).trim(), 10),
      ),
    discord: optionalTrimmedString.superRefine((value, ctx) => {
      if (value !== undefined && !isValidDiscordHandle(value)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "discord_invalid",
        });
      }
    }),
    steam: optionalTrimmedString.superRefine((value, ctx) => {
      if (value !== undefined && !isValidSteamContact(value)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "steam_invalid",
        });
      }
    }),
  })
  .superRefine((data, ctx) => {
    if (!data.discord && !data.steam) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["discord"],
        message: "contact_required",
      });
    }
  });

export interface OnboardingFormInput {
  avatarKey: AvatarKey;
  nickname: string;
  age: string;
  discord: string;
  steam: string;
}

export type OnboardingParseResult =
  | { ok: true; data: OnboardingPayload }
  | { ok: false; errors: Partial<Record<keyof OnboardingPayload, OnboardingValidationCode>> };

export function parseOnboardingPayload(input: unknown): OnboardingParseResult {
  const result = onboardingFormSchema.safeParse(input);
  if (result.success) {
    const data: OnboardingPayload = {
      avatarKey: result.data.avatarKey,
      nickname: result.data.nickname,
      age: result.data.age,
      ...(result.data.discord ? { discord: result.data.discord } : {}),
      ...(result.data.steam ? { steam: result.data.steam } : {}),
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
