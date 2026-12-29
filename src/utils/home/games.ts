import type { GameItem } from "../../types.ts";

const ROOM_CODE_REGEX = /^[A-Z0-9]+(?:-[A-Z0-9]+)*$/;
const ROOM_CODE_MIN_LENGTH = 4;
const ROOM_CODE_MAX_LENGTH = 16;

export function normalizeSearchText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

export function filterGames(
  games: readonly GameItem[],
  query: string,
  selectedIds: ReadonlySet<string> = new Set(),
): GameItem[] {
  const normalizedQuery = normalizeSearchText(query);
  return games.filter((game) => {
    if (selectedIds.has(game.id)) {
      return false;
    }
    if (normalizedQuery === "") {
      return true;
    }
    return normalizeSearchText(game.name).includes(normalizedQuery);
  });
}

export function normalizeRoomCode(raw: string): string {
  return raw.trim().replace(/\s+/g, "").toUpperCase();
}

export function isValidRoomCodeFormat(raw: string): boolean {
  const normalized = normalizeRoomCode(raw);
  return (
    normalized.length >= ROOM_CODE_MIN_LENGTH &&
    normalized.length <= ROOM_CODE_MAX_LENGTH &&
    ROOM_CODE_REGEX.test(normalized)
  );
}

export function formatSavedCountdown(savedSeconds: number): string {
  const clamped = Math.max(0, Math.floor(savedSeconds));
  const minutes = Math.floor(clamped / 60);
  const seconds = clamped % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}
