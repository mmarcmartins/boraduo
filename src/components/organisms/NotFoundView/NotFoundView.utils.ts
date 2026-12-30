import type { HeaderAuthBalance, HeaderAuthUser } from "@organisms/HeaderAuth";
import type { AuthUser } from "@/types";

export function toGlobalHeaderBalance(
  user: Pick<AuthUser, "tokens" | "savedSeconds">,
): HeaderAuthBalance {
  const tokens = Math.max(0, user.tokens ?? 0);
  const savedSeconds = Math.max(0, user.savedSeconds ?? 0);
  if (tokens > 0 || savedSeconds > 0) {
    return {
      status: "active",
      tokens,
      ...(savedSeconds > 0 ? { savedSeconds } : {}),
    };
  }
  return { status: "zero" };
}

export function toGlobalHeaderUser(
  user: Pick<AuthUser, "name" | "avatarKey">,
): HeaderAuthUser {
  return {
    nickname: user.name,
    avatarVariant: user.avatarKey === "initials" ? "initials" : "default",
  };
}
