import type { AuthProvider } from "@/types";

export function resolveAuthErrorRetryHref(
  provider?: AuthProvider | null,
): string {
  return provider ? `/api/auth/start?provider=${provider}` : "/";
}
