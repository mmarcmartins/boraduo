import type { HeaderAuthBalance, HeaderAuthUser } from "@organisms/HeaderAuth";
import type {
  AuthUser,
  GameItem,
  QueueJoinResult,
  RoomReconnectResult,
} from "@/types";
import { InvalidRoomCodeError, RateLimitedError } from "@utils/auth";
import { formatSavedCountdown, normalizeRoomCode } from "@utils/home";

export type PendingHomeAction =
  | { kind: "queue"; gameIds: string[] }
  | { kind: "reconnect"; roomCode: string };

export class HomeRequestError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "HomeRequestError";
    this.status = status;
  }
}

export function toHomeHeaderBalance(user: AuthUser): HeaderAuthBalance {
  const tokens = user.tokens ?? 0;
  const savedSeconds = user.savedSeconds ?? 0;
  if (tokens > 0 || savedSeconds > 0) {
    return {
      status: "active",
      tokens,
      ...(savedSeconds > 0 ? { savedSeconds } : {}),
    };
  }
  return { status: "zero" };
}

export function toHomeHeaderUser(user: AuthUser): HeaderAuthUser {
  return {
    nickname: user.name,
    avatarVariant: user.avatarKey === "initials" ? "initials" : "default",
  };
}

export function resolveInitialSelectedGames(
  games: readonly GameItem[],
  initialSelectedGameIds?: readonly string[],
): GameItem[] {
  if (!initialSelectedGameIds || initialSelectedGameIds.length === 0) {
    return [];
  }
  const byId = new Map(games.map((game) => [game.id, game]));
  const seen = new Set<string>();
  const resolved: GameItem[] = [];
  for (const id of initialSelectedGameIds) {
    if (seen.has(id)) continue;
    const match = byId.get(id);
    if (match) {
      seen.add(id);
      resolved.push(match);
    }
  }
  return resolved;
}

export function formatHomeGreeting(template: string, nickname: string): string {
  return template.replace("{nickname}", nickname);
}

export function formatSavedTimeHint(
  template: string,
  savedSeconds: number,
): string {
  return template.replace("{time}", formatSavedCountdown(savedSeconds));
}

export function isRateLimitError(error: unknown): boolean {
  if (error instanceof RateLimitedError) {
    return true;
  }
  if (error instanceof HomeRequestError && error.status === 429) {
    return true;
  }
  return (
    typeof error === "object" &&
    error !== null &&
    "name" in error &&
    (error as { name?: unknown }).name === "RateLimitedError"
  );
}

export function isInvalidRoomError(error: unknown): boolean {
  if (error instanceof InvalidRoomCodeError) {
    return true;
  }
  if (
    error instanceof HomeRequestError &&
    (error.status === 400 || error.status === 404 || error.status === 410)
  ) {
    return true;
  }
  return (
    typeof error === "object" &&
    error !== null &&
    "name" in error &&
    (error as { name?: unknown }).name === "InvalidRoomCodeError"
  );
}

export async function joinQueueRequest(
  gameIds: string[],
): Promise<QueueJoinResult> {
  const response = await fetch("/api/queue/join", {
    method: "POST",
    credentials: "same-origin",
    headers: {
      "content-type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify({ gameIds }),
  });

  if (response.status === 429) {
    throw new RateLimitedError();
  }
  if (!response.ok) {
    throw new HomeRequestError(
      `Queue join failed with status ${response.status}`,
      response.status,
    );
  }

  const body = (await response.json()) as { roomUrl?: string };
  const roomUrl =
    typeof body.roomUrl === "string" && body.roomUrl !== ""
      ? body.roomUrl
      : `/room/queue?games=${encodeURIComponent(gameIds.join(","))}`;

  window.location.assign(roomUrl);
  return { roomUrl };
}

export async function reconnectRoomRequest(
  roomCode: string,
): Promise<RoomReconnectResult> {
  const normalized = normalizeRoomCode(roomCode);
  const response = await fetch("/api/rooms/reconnect", {
    method: "POST",
    credentials: "same-origin",
    headers: {
      "content-type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify({ roomCode: normalized }),
  });

  if (response.status === 429) {
    throw new RateLimitedError();
  }
  if (response.status === 404 || response.status === 410) {
    throw new InvalidRoomCodeError();
  }
  if (!response.ok) {
    throw new HomeRequestError(
      `Room reconnect failed with status ${response.status}`,
      response.status,
    );
  }

  const body = (await response.json()) as {
    roomCode?: string;
    roomUrl?: string;
  };
  const resolvedCode =
    typeof body.roomCode === "string" && body.roomCode !== ""
      ? normalizeRoomCode(body.roomCode)
      : normalized;
  const roomUrl =
    typeof body.roomUrl === "string" && body.roomUrl !== ""
      ? body.roomUrl
      : `/room/${encodeURIComponent(resolvedCode)}`;

  window.location.assign(roomUrl);
  return { roomCode: resolvedCode, roomUrl };
}
