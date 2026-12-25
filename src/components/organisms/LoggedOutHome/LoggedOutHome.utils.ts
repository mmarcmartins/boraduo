import type { AuthProvider } from "@/types";

export function navigateToOAuthStart(provider: AuthProvider): void {
  window.location.assign(
    `/api/auth/start?provider=${encodeURIComponent(provider)}`,
  );
}
