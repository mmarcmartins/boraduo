import type {
  GameItem,
  RoomClientEvent,
  RoomPartner,
  RoomServerEvent,
  RoomTransport,
} from "../../types";
import { DEFAULT_MAX_SWAPS, DEFAULT_SESSION_SECONDS } from "./state.ts";

export interface DevRoomTransportOptions {
  initialRoomCode?: string | null;
  sharedGames?: GameItem[];
  initialRemainingSeconds?: number;
  initialSwapsRemaining?: number;
  autoPairDelayMs?: number | null;
  partner?: RoomPartner;
}

const DEFAULT_DEV_PARTNER: RoomPartner = {
  id: "partner-dev-01",
  nickname: "Kael",
  avatarKey: "initials",
  cameraEnabled: false,
  speaking: false,
  contacts: {
    discord: "@kael_gg",
    steam: "kael_fps",
  },
};

const ROTATION_PARTNERS: readonly RoomPartner[] = [
  DEFAULT_DEV_PARTNER,
  {
    id: "partner-dev-02",
    nickname: "Mina",
    avatarKey: "neutral_01",
    cameraEnabled: false,
    speaking: false,
    contacts: {
      discord: "@mina_val",
      steam: "mina_plays",
    },
  },
  {
    id: "partner-dev-03",
    nickname: "Rafa",
    avatarKey: "initials",
    cameraEnabled: false,
    speaking: false,
    contacts: {
      discord: "@rafa_duo",
    },
  },
];

function generateRoomCode(index: number): string {
  const codes = ["BD-9K4M2P", "BD-7X2N8Q", "BD-4P9L6R", "BD-3T8V5W"];
  return codes[index % codes.length];
}

export class DevRoomTransport implements RoomTransport {
  private listener: ((event: RoomServerEvent) => void) | null = null;
  private remainingSeconds: number;
  private swapsRemaining: number;
  private partnerIndex = 0;
  private roomCode: string | null;
  private readonly blockedPartnerIds = new Set<string>();
  private readonly sharedGames: GameItem[];
  private readonly autoPairDelayMs: number | null;
  private readonly customPartner?: RoomPartner;
  private timers: ReturnType<typeof setTimeout>[] = [];

  constructor(options: DevRoomTransportOptions = {}) {
    this.roomCode = options.initialRoomCode ?? null;
    this.sharedGames = options.sharedGames ?? [];
    this.remainingSeconds =
      options.initialRemainingSeconds ?? DEFAULT_SESSION_SECONDS;
    this.swapsRemaining = options.initialSwapsRemaining ?? DEFAULT_MAX_SWAPS;
    this.autoPairDelayMs =
      options.autoPairDelayMs === undefined ? 1200 : options.autoPairDelayMs;
    this.customPartner = options.partner;
  }

  private emit(event: RoomServerEvent): void {
    this.listener?.(event);
  }

  private schedule(fn: () => void, ms: number): void {
    const id = setTimeout(fn, ms);
    this.timers.push(id);
  }

  private clearTimers(): void {
    for (const id of this.timers) {
      clearTimeout(id);
    }
    this.timers = [];
  }

  private currentPartner(): RoomPartner {
    if (
      this.customPartner &&
      this.partnerIndex === 0 &&
      !this.blockedPartnerIds.has(this.customPartner.id)
    ) {
      return this.customPartner;
    }
    for (let offset = 0; offset < ROTATION_PARTNERS.length; offset += 1) {
      const candidate =
        ROTATION_PARTNERS[
          (this.partnerIndex + offset) % ROTATION_PARTNERS.length
        ];
      if (!this.blockedPartnerIds.has(candidate.id)) {
        return candidate;
      }
    }
    return {
      id: `partner-fresh-${this.partnerIndex + 1}`,
      nickname: "Nox",
      avatarKey: "initials",
      cameraEnabled: false,
      speaking: false,
      contacts: { discord: "@nox_duo" },
    };
  }

  private pairNow(): void {
    const partner = this.currentPartner();
    const code = this.roomCode ?? generateRoomCode(this.partnerIndex);
    this.roomCode = code;
    this.emit({
      type: "match:found",
      roomCode: code,
      partner,
      sharedGames: this.sharedGames,
    });
    this.emit({
      type: "call:started",
      remainingSeconds: this.remainingSeconds,
    });
  }

  connect(onEvent: (event: RoomServerEvent) => void): () => void {
    this.listener = onEvent;

    if (this.roomCode) {
      this.pairNow();
    } else if (this.autoPairDelayMs !== null) {
      this.schedule(() => this.pairNow(), this.autoPairDelayMs);
    }

    return () => {
      this.clearTimers();
      this.listener = null;
    };
  }

  async send(event: RoomClientEvent): Promise<void> {
    switch (event.type) {
      case "queue:join":
        if (this.autoPairDelayMs !== null) {
          this.schedule(() => this.pairNow(), this.autoPairDelayMs);
        }
        break;

      case "queue:cancel":
        this.clearTimers();
        this.emit({ type: "call:ended", reason: "cancelled" });
        break;

      case "room:reconnect":
        this.roomCode = event.roomCode;
        this.pairNow();
        break;

      case "match:interest": {
        this.emit({ type: "match:liked_ack" });
        const partner = this.currentPartner();
        this.schedule(() => {
          this.emit({
            type: "match:mutual",
            contacts: partner.contacts ?? { discord: "@kael_gg" },
          });
        }, 350);
        break;
      }

      case "room:spin": {
        if (this.swapsRemaining <= 0) {
          return;
        }
        this.swapsRemaining -= 1;
        this.partnerIndex += 1;
        this.roomCode = null;
        this.emit({
          type: "room:rotated",
          reason: "self_spin",
          swapsRemaining: this.swapsRemaining,
          roomCode: null,
        });
        if (this.autoPairDelayMs !== null) {
          this.schedule(() => this.pairNow(), Math.min(this.autoPairDelayMs, 600));
        }
        break;
      }

      case "connection:retry":
        this.emit({
          type: "connection:restored",
          phase: this.roomCode ? "active" : "searching",
        });
        break;

      case "safety:report": {
        const { partnerId, leaveAfter } = event.payload;
        if (this.blockedPartnerIds.has(partnerId)) {
          return;
        }
        this.blockedPartnerIds.add(partnerId);
        this.partnerIndex += 1;
        this.roomCode = null;
        this.clearTimers();
        this.emit({
          type: "safety:blocked_ack",
          action: "report",
          leaveAfter,
        });
        if (!leaveAfter && this.autoPairDelayMs !== null) {
          this.schedule(
            () => this.pairNow(),
            Math.max(this.autoPairDelayMs, 1400),
          );
        }
        break;
      }

      case "safety:block": {
        const { partnerId } = event.payload;
        if (this.blockedPartnerIds.has(partnerId)) {
          return;
        }
        this.blockedPartnerIds.add(partnerId);
        this.partnerIndex += 1;
        this.roomCode = null;
        this.clearTimers();
        this.emit({
          type: "safety:blocked_ack",
          action: "block",
          leaveAfter: false,
        });
        if (this.autoPairDelayMs !== null) {
          this.schedule(
            () => this.pairNow(),
            Math.max(this.autoPairDelayMs, 1400),
          );
        }
        break;
      }

      case "room:leave":
        this.clearTimers();
        this.emit({ type: "call:ended", reason: "left" });
        break;

      case "call:ready":
      case "camera:toggle":
        break;
    }
  }

  /** Helper for tests and dev tooling to inject server events directly. */
  dispatchServerEvent(event: RoomServerEvent): void {
    this.emit(event);
  }
}

export function createWebSocketRoomTransport(wsUrl: string): RoomTransport {
  let socket: WebSocket | null = null;

  return {
    connect(onEvent) {
      if (typeof WebSocket === "undefined") {
        return () => {};
      }
      socket = new WebSocket(wsUrl);
      socket.addEventListener("message", (msg) => {
        try {
          const parsed = JSON.parse(String(msg.data)) as RoomServerEvent;
          if (parsed && typeof parsed.type === "string") {
            onEvent(parsed);
          }
        } catch {
          // Ignore malformed signaling messages.
        }
      });
      socket.addEventListener("close", () => {
        onEvent({ type: "connection:lost", attempt: 1 });
      });
      return () => {
        socket?.close();
        socket = null;
      };
    },
    async send(event) {
      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify(event));
      }
    },
  };
}
