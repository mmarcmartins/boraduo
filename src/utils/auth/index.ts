export {
  formatSuspensionDeadline,
  parseAuthErrorParams,
  parseAuthProvider,
  resolvePostAuthDestination,
  resolveRouteGuardRedirect,
} from "./routing";
export type {
  AuthErrorParams,
  AuthRoute,
  SuspensionDeadlineCopy,
} from "./routing";
export {
  CannotUnlinkLastProviderError,
  DEV_ONBOARDED_TOKEN,
  InsufficientTokensError,
  InvalidRoomCodeError,
  RateLimitedError,
  createAuthClient,
  parseAuthSession,
  parseDevOutcome,
  readAuthClientConfig,
  resetDevOnboardingState,
  resetDevProfileState,
} from "./client";
export type {
  AuthClient,
  AuthClientConfig,
  AuthGrant,
  DevOutcome,
  DevSessionKey,
} from "./client";
export {
  AUTH_LAST_PROVIDER_COOKIE,
  AUTH_SESSION_COOKIE,
  handleAccountDelete,
  handleAuthCallback,
  handleAuthLogout,
  handleAuthStart,
  handleBillingCheckout,
  handleBillingOrderStatus,
  handleDevSession,
  handleOnboardingSubmit,
  handleProfileProviderLink,
  handleProfileProviderUnlink,
  handleProfileUpdate,
  handleQueueJoin,
  handleRoomReconnect,
  handleSessionMiddleware,
  resolveRequestSession,
} from "./server";
export type { AuthEnv, CookieSetOptions, CookieStore } from "./server";
