import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button, LinkButton } from "@atoms/Button";
import { MetaBalls } from "@atoms/MetaBalls";
import { TextField } from "@molecules/FormFields";
import { GameMultiSelect } from "@molecules/GameMultiSelect";
import { SystemAlert } from "@molecules/SystemAlert";
import { HeaderAuth } from "@organisms/HeaderAuth";
import { MicrophoneModal } from "@organisms/MicrophoneModal";
import { useI18n } from "@i18n";
import type {
  AuthUser,
  GameItem,
  MicrophoneCheckStatus,
  MicrophoneModalState,
  QueueJoinResult,
  RoomReconnectResult,
} from "@/types";
import { cn } from "@utils/cn";
import {
  checkMicrophoneAccess,
  normalizeRoomCode,
  requestMicrophonePermission,
} from "@utils/home";
import { queryClient } from "@utils/query";
import availableGames from "../../../../public/availableGames.json";
import {
  formatHomeGreeting,
  formatSavedTimeHint,
  isInvalidRoomError,
  isRateLimitError,
  joinQueueRequest,
  reconnectRoomRequest,
  resolveInitialSelectedGames,
  toHomeHeaderBalance,
  toHomeHeaderUser,
  type PendingHomeAction,
} from "./LoggedInHome.utils";

const DEFAULT_GAMES: readonly GameItem[] = availableGames;

export interface LoggedInHomeProps {
  user: AuthUser;
  games?: readonly GameItem[];
  initialSelectedGameIds?: string[];
  initialRoomCode?: string;
  initialRoomCodeError?: boolean;
  initialRateLimited?: boolean;
  initialMicModal?: MicrophoneModalState | null;
  onCheckMic?: () => Promise<MicrophoneCheckStatus>;
  onRequestMic?: () => Promise<MicrophoneCheckStatus>;
  onJoinQueue?: (gameIds: string[]) => Promise<QueueJoinResult>;
  onReconnectRoom?: (roomCode: string) => Promise<RoomReconnectResult>;
  buyTokensHref?: string;
  termsHref?: string;
  className?: string;
}

export function LoggedInHome({
  user,
  games = DEFAULT_GAMES,
  initialSelectedGameIds,
  initialRoomCode = "",
  initialRoomCodeError = false,
  initialRateLimited = false,
  initialMicModal = null,
  onCheckMic,
  onRequestMic,
  onJoinQueue,
  onReconnectRoom,
  buyTokensHref = "/buy",
  termsHref = "/terms",
  className,
}: LoggedInHomeProps) {
  const { t } = useI18n();

  const [selectedGames, setSelectedGames] = useState<GameItem[]>(() =>
    resolveInitialSelectedGames(games, initialSelectedGameIds),
  );
  const [showMinGamesError, setShowMinGamesError] = useState(false);
  const [roomCode, setRoomCode] = useState(initialRoomCode);
  const [roomCodeError, setRoomCodeError] = useState<
    "required" | "invalid" | null
  >(initialRoomCodeError ? "invalid" : null);
  const [rateLimited, setRateLimited] = useState(initialRateLimited);
  const [micModalState, setMicModalState] =
    useState<MicrophoneModalState | null>(initialMicModal);
  const [pendingAction, setPendingAction] =
    useState<PendingHomeAction | null>(null);

  const joinQueueMutation = useMutation(
    {
      mutationFn: async (gameIds: string[]) =>
        onJoinQueue ? onJoinQueue(gameIds) : joinQueueRequest(gameIds),
      onError: (error) => {
        if (isRateLimitError(error)) {
          setRateLimited(true);
        }
      },
    },
    queryClient,
  );

  const reconnectMutation = useMutation(
    {
      mutationFn: async (code: string) =>
        onReconnectRoom ? onReconnectRoom(code) : reconnectRoomRequest(code),
      onSuccess: () => {
        setRoomCodeError(null);
      },
      onError: (error) => {
        if (isRateLimitError(error)) {
          setRateLimited(true);
          return;
        }
        if (isInvalidRoomError(error)) {
          setRoomCodeError("invalid");
        }
      },
    },
    queryClient,
  );

  const micMutation = useMutation(
    {
      mutationFn: async (input: {
        mode: "check" | "request";
        action: PendingHomeAction;
      }) => {
        const probe =
          input.mode === "request"
            ? (onRequestMic ?? requestMicrophonePermission)
            : (onCheckMic ?? checkMicrophoneAccess);
        const status = await probe();
        return { status, action: input.action };
      },
      onSuccess: ({ status, action }) => {
        if (status === "ready") {
          setMicModalState(null);
          setPendingAction(null);
          if (action.kind === "queue") {
            joinQueueMutation.mutate(action.gameIds);
          } else {
            reconnectMutation.mutate(action.roomCode);
          }
          return;
        }
        setPendingAction(action);
        setMicModalState(status);
      },
    },
    queryClient,
  );

  const savedSeconds = user.savedSeconds ?? 0;
  const tokens = user.tokens ?? 0;
  const hasSavedTime = savedSeconds > 0;
  const hasTokens = tokens > 0;

  const isQueueBusy = joinQueueMutation.isPending || micMutation.isPending;
  const isReconnectBusy = reconnectMutation.isPending;

  const hasQueueActionError =
    joinQueueMutation.isError && !isRateLimitError(joinQueueMutation.error);
  const hasReconnectActionError =
    reconnectMutation.isError &&
    !isRateLimitError(reconnectMutation.error) &&
    !isInvalidRoomError(reconnectMutation.error);
  const hasActionError = hasQueueActionError || hasReconnectActionError;

  const handleGamesChange = (next: GameItem[]) => {
    setSelectedGames(next);
    if (next.length > 0 && showMinGamesError) {
      setShowMinGamesError(false);
    }
  };

  const handleFindDuo = () => {
    if (isQueueBusy) return;
    if (selectedGames.length === 0) {
      setShowMinGamesError(true);
      return;
    }
    setShowMinGamesError(false);
    setRateLimited(false);
    joinQueueMutation.reset();
    const gameIds = selectedGames.map((game) => game.id);
    micMutation.mutate({
      mode: "check",
      action: { kind: "queue", gameIds },
    });
  };

  const handleReconnectSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isReconnectBusy) return;
    const normalized = normalizeRoomCode(roomCode);
    if (normalized === "") {
      setRoomCodeError("required");
      return;
    }
    setRoomCode(normalized);
    setRoomCodeError(null);
    setRateLimited(false);
    reconnectMutation.reset();
    reconnectMutation.mutate(normalized);
  };

  const handleMicRequestOrRetry = () => {
    if (micMutation.isPending) return;
    const action: PendingHomeAction = pendingAction ?? {
      kind: "queue",
      gameIds: selectedGames.map((game) => game.id),
    };
    micMutation.mutate({ mode: "request", action });
  };

  const handleCloseMicModal = () => {
    if (micMutation.isPending) return;
    setMicModalState(null);
    setPendingAction(null);
  };

  const handleRetryActionError = () => {
    if (hasQueueActionError && joinQueueMutation.variables) {
      joinQueueMutation.mutate(joinQueueMutation.variables);
      return;
    }
    if (hasReconnectActionError && reconnectMutation.variables) {
      reconnectMutation.mutate(reconnectMutation.variables);
    }
  };

  const roomCodeErrorMessage =
    roomCodeError === "required"
      ? t.home.roomCodeRequiredError
      : roomCodeError === "invalid"
        ? t.home.roomCodeInvalidDesktop
        : undefined;

  return (
    <div
      className={cn(
        "relative flex min-h-screen w-full flex-col overflow-x-hidden bg-bg text-white",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 hidden overflow-hidden lg:block"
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
        balance={toHomeHeaderBalance(user)}
        user={toHomeHeaderUser(user)}
        buyTokensHref={buyTokensHref}
        className="relative z-10 border-b-[rgba(57,58,62,0.45)] lg:min-h-[96px] lg:px-20 max-[768px]:min-h-[68px] max-[768px]:px-4"
      />

      <main className="relative z-10 mx-auto flex w-full max-w-[1760px] flex-1 flex-col items-center px-[22px] pb-8 pt-6 lg:grid lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:items-center lg:gap-x-16 lg:px-20 lg:py-12">
        <div className="hidden w-full flex-col items-center lg:flex">
          <div className="flex min-h-[58px] w-full max-w-[637px] items-center justify-center rounded-md border-2 border-black bg-beige px-4 py-2.5">
            <p className="m-0 text-center font-sans text-[22px] font-light leading-snug text-black">
              {t.landing.banner}
            </p>
          </div>

          <img
            src="/images/duos.png"
            alt={t.landing.illustrationAlt}
            width={774}
            height={513}
            className="mt-6 h-auto w-full max-w-[774px] select-none object-contain"
          />
        </div>

        <div className="flex w-full max-w-[440px] flex-1 flex-col gap-4 lg:max-w-[580px] lg:flex-none">
          {rateLimited && (
            <SystemAlert
              type="rate-limit"
              onDismiss={() => setRateLimited(false)}
            />
          )}

          {hasActionError && (
            <SystemAlert
              type="action-error"
              onRetry={handleRetryActionError}
              retrying={isQueueBusy || isReconnectBusy}
            />
          )}

          <section className="flex w-full flex-col gap-5 rounded-[14px] border-[1.5px] border-blob bg-surface p-5 shadow-calm lg:p-7">
            <div className="flex flex-col gap-1.5">
              <h1 className="m-0 font-sans text-[22px] font-semibold leading-tight text-white lg:text-[28px]">
                {formatHomeGreeting(t.home.greeting, user.name)}
              </h1>
              <p className="m-0 font-sans text-[13.5px] font-normal leading-relaxed text-muted lg:text-[15px]">
                {t.home.subtitle}
              </p>
            </div>

            <GameMultiSelect
              games={games}
              selected={selectedGames}
              onChange={handleGamesChange}
              error={showMinGamesError ? t.home.minOneGameError : undefined}
              disabled={isQueueBusy}
            />

            <div className="flex flex-col gap-3">
              {hasSavedTime ? (
                <>
                  <p className="m-0 rounded-lg border border-blue/40 bg-surface-alt px-3.5 py-2.5 font-sans text-xs leading-relaxed text-beige-light">
                    {formatSavedTimeHint(t.home.savedTimeHint, savedSeconds)}
                  </p>
                  <Button
                    variant="primary"
                    size="lg"
                    fullWidth
                    loading={isQueueBusy}
                    loadingLabel={t.home.findingDuoCta}
                    onClick={handleFindDuo}
                    className="min-h-[48px]"
                  >
                    {t.home.findDuoCta}
                  </Button>
                </>
              ) : hasTokens ? (
                <Button
                  variant="primary"
                  size="lg"
                  fullWidth
                  loading={isQueueBusy}
                  loadingLabel={t.home.findingDuoCta}
                  onClick={handleFindDuo}
                  className="min-h-[48px]"
                >
                  {t.home.findDuoCta}
                </Button>
              ) : (
                <>
                  <p className="m-0 rounded-lg border border-pink/40 bg-surface-alt px-3.5 py-2.5 font-sans text-xs leading-relaxed text-beige-light">
                    {t.home.zeroTokensHint}
                  </p>
                  <LinkButton
                    variant="solid-pink"
                    size="lg"
                    fullWidth
                    href={buyTokensHref}
                    className="min-h-[48px]"
                  >
                    {t.home.buyTokensCta}
                  </LinkButton>
                </>
              )}
            </div>

            <div
              aria-hidden="true"
              className="h-px w-full bg-[rgba(57,58,62,0.65)]"
            />

            <form
              noValidate
              onSubmit={handleReconnectSubmit}
              className="flex flex-col gap-3"
            >
              <p className="m-0 font-ui text-xs font-semibold uppercase tracking-wide text-beige">
                {t.home.reconnectSectionLabel}
              </p>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                <TextField
                  label={t.home.roomCodeLabel}
                  placeholder={t.home.roomCodePlaceholder}
                  value={roomCode}
                  error={roomCodeErrorMessage}
                  disabled={isReconnectBusy}
                  onChange={(event) => {
                    setRoomCode(event.target.value);
                    if (roomCodeError !== null) {
                      setRoomCodeError(null);
                    }
                  }}
                  className="flex-1"
                />
                <Button
                  type="submit"
                  variant="secondary"
                  size="md"
                  loading={isReconnectBusy}
                  loadingLabel={t.home.joiningRoomCta}
                  className="min-h-[46px] shrink-0 sm:mt-[28px]"
                >
                  {t.home.joinRoomCta}
                </Button>
              </div>
            </form>
          </section>

          <footer className="mt-auto flex items-center justify-center gap-2.5 pt-6 font-sans text-[12.5px] lg:mt-2 lg:justify-start lg:pt-0 lg:text-[13.5px]">
            <span className="text-muted">{t.landing.footerPrivacy}</span>
            <span aria-hidden="true" className="text-blob">
              •
            </span>
            <a
              href={termsHref}
              className="font-medium text-beige underline decoration-[rgba(237,207,170,0.65)] underline-offset-4 transition-colors hover:text-beige-light"
            >
              {t.landing.footerTerms}
            </a>
          </footer>
        </div>
      </main>

      <MicrophoneModal
        state={micModalState}
        checking={micMutation.isPending}
        onClose={handleCloseMicModal}
        onRequestPermission={handleMicRequestOrRetry}
        onRetry={handleMicRequestOrRetry}
      />
    </div>
  );
}
