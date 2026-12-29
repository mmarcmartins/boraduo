import type { MatchButtonState, SwapButtonState } from "@molecules/RoomActionButtons";
import type { CameraControlState } from "@organisms/RoomControlBar";
import type { GameItem, RoomSessionState } from "@/types";
import availableGames from "../../../../public/availableGames.json";

const CATALOG_GAMES: readonly GameItem[] = availableGames;

export function resolveRoomGames(gameIds?: readonly string[]): GameItem[] {
  if (!gameIds || gameIds.length === 0) {
    return CATALOG_GAMES.slice(0, 2);
  }
  const byId = new Map(CATALOG_GAMES.map((g) => [g.id, g]));
  const byLowerName = new Map(
    CATALOG_GAMES.map((g) => [g.name.toLowerCase(), g]),
  );
  const resolved: GameItem[] = [];
  for (const raw of gameIds) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const found = byId.get(trimmed) ?? byLowerName.get(trimmed.toLowerCase());
    if (found) {
      resolved.push(found);
    } else {
      resolved.push({ id: trimmed, name: trimmed });
    }
  }
  return resolved.length > 0 ? resolved : CATALOG_GAMES.slice(0, 2);
}

export function deriveCameraControlState(
  state: Pick<RoomSessionState, "isMinor" | "cameraEnabled">,
): CameraControlState {
  if (state.isMinor) {
    return "minor-disabled";
  }
  return state.cameraEnabled ? "on" : "off";
}

export function deriveMatchButtonState(
  state: Pick<RoomSessionState, "phase" | "matchStatus">,
): MatchButtonState {
  if (state.phase !== "active") {
    return "disabled";
  }
  if (state.matchStatus === "matched") {
    return "matched";
  }
  if (state.matchStatus === "liked") {
    return "waiting";
  }
  return "default";
}

export function deriveSwapButtonState(
  state: Pick<RoomSessionState, "phase" | "swapsRemaining" | "swapsMax">,
): SwapButtonState {
  if (state.swapsRemaining <= 0) {
    return {
      status: "exhausted",
      remaining: 0,
      max: state.swapsMax,
      sublabelKind: "token",
    };
  }
  if (state.phase === "active" || state.phase === "partner_disconnected") {
    return {
      status: "default",
      remaining: state.swapsRemaining,
      max: state.swapsMax,
    };
  }
  return {
    status: "disabled",
    remaining: state.swapsRemaining,
    max: state.swapsMax,
  };
}

export function isStageConnectionLost(
  phase: RoomSessionState["phase"],
): boolean {
  return phase === "reconnecting" || phase === "offline";
}

export function isHudActiveMode(state: RoomSessionState): boolean {
  return (
    Boolean(state.roomCode) &&
    (state.phase === "active" || state.phase === "partner_disconnected")
  );
}
