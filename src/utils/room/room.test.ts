import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { GameItem, RoomPartner, RoomServerEvent } from "../../types.ts";
import {
  DEFAULT_MAX_SWAPS,
  DEFAULT_SESSION_SECONDS,
  DevRoomTransport,
  QUEUE_EXPAND_THRESHOLD_SECONDS,
  SAFETY_DETAILS_MAX_LENGTH,
  SAFETY_REPORT_REASONS,
  canEnableCamera,
  canSwapDuo,
  createInitialRoomState,
  enumerateRoomDevices,
  formatRoomCountdown,
  isMinorUser,
  reduceRoomState,
  shouldConsumeTokenOnLeave,
  validateSafetyReportPayload,
} from "./index.ts";

const GAMES: GameItem[] = [
  { id: "val", name: "Valorant" },
  { id: "lol", name: "League of Legends" },
];

const PARTNER: RoomPartner = {
  id: "partner-1",
  nickname: "Kael",
  avatarKey: "initials",
  cameraEnabled: true,
  speaking: false,
  contacts: { discord: "@kael_gg", steam: "kael_fps" },
};

describe("room state machine (RF03-RF09)", () => {
  it("initializes with savedSeconds when present or 1200s default, timer paused in searching", () => {
    const saved = createInitialRoomState({
      user: { age: 24, savedSeconds: 760 },
      selectedGames: GAMES,
    });
    assert.equal(saved.phase, "searching");
    assert.equal(saved.remainingSeconds, 760);
    assert.equal(saved.timerRunning, false);
    assert.equal(saved.swapsRemaining, DEFAULT_MAX_SWAPS);
    assert.equal(saved.isMinor, false);
    assert.equal(formatRoomCountdown(saved.remainingSeconds), "12:40");

    const fresh = createInitialRoomState({
      user: { age: 16, savedSeconds: 0 },
      selectedGames: GAMES,
    });
    assert.equal(fresh.remainingSeconds, DEFAULT_SESSION_SECONDS);
    assert.equal(fresh.isMinor, true);
    assert.equal(isMinorUser({ age: 17 }), true);
    assert.equal(isMinorUser({ age: 18 }), false);
    assert.equal(canEnableCamera(fresh), false);
    assert.equal(canEnableCamera(saved), true);
  });

  it("shows 2-minute queue expand banner at 120s and blocks camera for minors", () => {
    let state = createInitialRoomState({
      user: { age: 16 },
      selectedGames: GAMES,
    });

    state = reduceRoomState(state, { type: "queue:tick", waitSeconds: 119 });
    assert.equal(state.expandSuggestionVisible, false);

    state = reduceRoomState(state, {
      type: "queue:tick",
      waitSeconds: QUEUE_EXPAND_THRESHOLD_SECONDS,
    });
    assert.equal(state.expandSuggestionVisible, true);

    // Minor cannot enable camera and partner camera is stripped in minor rooms
    state = reduceRoomState(state, { type: "local:set_camera", enabled: true });
    assert.equal(state.cameraEnabled, false);

    state = reduceRoomState(state, {
      type: "match:found",
      roomCode: "BD-9K4M2P",
      partner: PARTNER,
      sharedGames: [GAMES[0]],
    });
    assert.equal(state.phase, "active");
    assert.equal(state.partner?.cameraEnabled, false);
    assert.equal(state.timerRunning, false);

    state = reduceRoomState(state, { type: "room:partner_camera", enabled: true });
    assert.equal(state.partner?.cameraEnabled, false);
  });

  it("starts timer only on call:started, consumes token on like, and reveals ephemeral contacts on mutual match", () => {
    let state = createInitialRoomState({
      user: { age: 24, savedSeconds: 1122 },
      selectedGames: GAMES,
    });

    state = reduceRoomState(state, {
      type: "match:found",
      roomCode: "BD-9K4M2P",
      partner: PARTNER,
      sharedGames: [GAMES[0]],
    });
    assert.equal(state.timerRunning, false);
    assert.equal(shouldConsumeTokenOnLeave(state), false);

    state = reduceRoomState(state, {
      type: "call:started",
      remainingSeconds: 1122,
    });
    assert.equal(state.timerRunning, true);
    assert.equal(state.webrtcConnected, true);

    // Liking immediately consumes the token for this call (RF03)
    state = reduceRoomState(state, { type: "local:like_optimistic" });
    assert.equal(state.matchStatus, "liked");
    assert.equal(state.tokenConsumed, true);
    assert.equal(shouldConsumeTokenOnLeave(state), true);

    // Mutual match unlocks Discord/Steam contacts (RF08)
    state = reduceRoomState(state, {
      type: "match:mutual",
      contacts: { discord: "@kael_gg", steam: "kael_fps" },
    });
    assert.equal(state.matchStatus, "matched");
    assert.deepEqual(state.matchedContacts, {
      discord: "@kael_gg",
      steam: "kael_fps",
    });

    // Reaching 00:00 ends the session (RF09)
    state = reduceRoomState(state, {
      type: "call:timer_sync",
      remainingSeconds: 0,
    });
    assert.equal(state.phase, "ended");
    assert.equal(state.timerRunning, false);
  });

  it("handles partner swap (free), self swap to 0/10, partner disconnect, and FLUXO 10B reconnect/offline", () => {
    let state = createInitialRoomState({
      user: { age: 24 },
      selectedGames: GAMES,
      swapsRemaining: 1,
    });
    state = reduceRoomState(state, {
      type: "match:found",
      roomCode: "BD-9K4M2P",
      partner: PARTNER,
      sharedGames: [GAMES[0]],
    });
    state = reduceRoomState(state, {
      type: "call:started",
      remainingSeconds: 900,
    });
    assert.equal(canSwapDuo(state), true);

    // Partner disconnected: timer keeps running
    state = reduceRoomState(state, { type: "room:partner_disconnected" });
    assert.equal(state.phase, "partner_disconnected");
    assert.equal(state.timerRunning, true);

    state = reduceRoomState(state, { type: "room:partner_reconnected" });
    assert.equal(state.phase, "active");
    assert.equal(state.webrtcConnected, true);

    // Partner spin: free swap (swapsRemaining unchanged)
    state = reduceRoomState(state, {
      type: "room:rotated",
      reason: "partner_spin",
      swapsRemaining: 1,
    });
    assert.equal(state.phase, "partner_rotated");
    assert.equal(state.swapsRemaining, 1);
    assert.equal(state.timerRunning, false);

    // Re-match then self spin down to 0/10
    state = reduceRoomState(state, {
      type: "match:found",
      roomCode: "BD-7X2N8Q",
      partner: PARTNER,
      sharedGames: [GAMES[0]],
    });
    state = reduceRoomState(state, {
      type: "room:rotated",
      reason: "self_spin",
      swapsRemaining: 0,
    });
    assert.equal(state.phase, "searching");
    assert.equal(state.swapsRemaining, 0);
    assert.equal(canSwapDuo(state), false);

    // FLUXO 10B: connection lost -> attempts 1..5 -> offline -> restored
    state = reduceRoomState(state, { type: "connection:lost", attempt: 1 });
    assert.equal(state.phase, "reconnecting");
    assert.equal(state.reconnectAttempt, 1);
    assert.equal(state.timerRunning, false);

    state = reduceRoomState(state, { type: "connection:attempt", attempt: 6 });
    assert.equal(state.phase, "offline");
    assert.equal(state.reconnectAttempt, 5);

    state = reduceRoomState(state, {
      type: "connection:restored",
      phase: "active",
    });
    assert.equal(state.phase, "active");
    assert.equal(state.timerRunning, true);
  });
});

describe("DevRoomTransport and SSR media safety", () => {
  it("pairs immediately when initialRoomCode is provided and supports spin + cancel", async () => {
    const events: RoomServerEvent[] = [];
    const transport = new DevRoomTransport({
      initialRoomCode: "BD-9K4M2P",
      sharedGames: GAMES,
      autoPairDelayMs: null,
      initialSwapsRemaining: 3,
    });

    const disconnect = transport.connect((ev) => events.push(ev));
    assert.equal(events[0]?.type, "match:found");
    assert.equal(events[1]?.type, "call:started");

    await transport.send({ type: "room:spin" });
    assert.equal(events[2]?.type, "room:rotated");
    if (events[2]?.type === "room:rotated") {
      assert.equal(events[2].swapsRemaining, 2);
    }

    await transport.send({ type: "queue:cancel" });
    assert.equal(events[3]?.type, "call:ended");
    disconnect();
  });

  it("enumerates empty device snapshot safely in Node SSR", async () => {
    const snap = await enumerateRoomDevices({
      micFallback: "Mic",
      speakerFallback: "Speaker",
      cameraFallback: "Camera",
    });
    assert.deepEqual(snap.audioInputs, []);
    assert.deepEqual(snap.videoInputs, []);
    assert.equal(snap.supportsOutputSelection, false);
  });
});

describe("community safety (RF10 / FLUXO 11B)", () => {
  it("validates report reasons and clamps optional details to 500 chars", () => {
    assert.equal(SAFETY_REPORT_REASONS.length, 5);
    assert.equal(
      validateSafetyReportPayload({ partnerId: "p1", reason: null }),
      null,
    );
    const valid = validateSafetyReportPayload({
      partnerId: "  p1  ",
      reason: "offense_disrespect",
      details: `  ${"x".repeat(600)}  `,
      leaveAfter: true,
    });
    assert.ok(valid);
    assert.equal(valid.partnerId, "p1");
    assert.equal(valid.reason, "offense_disrespect");
    assert.equal(valid.details?.length, SAFETY_DETAILS_MAX_LENGTH);
    assert.equal(valid.leaveAfter, true);
  });

  it("discards contacts, pauses timer, preserves swaps, and transitions to post_block or ended", () => {
    let state = createInitialRoomState({
      user: { age: 24, savedSeconds: 900 },
      selectedGames: GAMES,
      swapsRemaining: 7,
    });
    state = reduceRoomState(state, {
      type: "match:found",
      roomCode: "BD-9K4M2P",
      partner: PARTNER,
      sharedGames: [GAMES[0]],
    });
    state = reduceRoomState(state, {
      type: "call:started",
      remainingSeconds: 900,
    });
    state = reduceRoomState(state, {
      type: "match:mutual",
      contacts: { discord: "@kael_gg", steam: "kael_fps" },
    });

    const postBlock = reduceRoomState(state, {
      type: "safety:blocked_ack",
      action: "block",
      leaveAfter: false,
    });
    assert.equal(postBlock.phase, "post_block");
    assert.equal(postBlock.partner, null);
    assert.equal(postBlock.matchedContacts, null);
    assert.equal(postBlock.timerRunning, false);
    assert.equal(postBlock.swapsRemaining, 7);
    assert.equal(postBlock.lastSafetyAction, "block");

    const leaveAfter = reduceRoomState(state, {
      type: "safety:blocked_ack",
      action: "report",
      leaveAfter: true,
    });
    assert.equal(leaveAfter.phase, "ended");
    assert.equal(leaveAfter.swapsRemaining, 7);
  });

  it("excludes blocked partners permanently and handles duplicate block/report idempotently in DevRoomTransport", async () => {
    const events: RoomServerEvent[] = [];
    const transport = new DevRoomTransport({
      initialRoomCode: "BD-9K4M2P",
      sharedGames: GAMES,
      autoPairDelayMs: null,
      initialSwapsRemaining: 7,
    });
    const disconnect = transport.connect((ev) => events.push(ev));

    const firstPartnerId =
      events[0]?.type === "match:found" ? events[0].partner.id : "";
    assert.ok(firstPartnerId);

    await transport.send({
      type: "safety:block",
      payload: { partnerId: firstPartnerId },
    });
    // Duplicate block for the same partner is ignored (idempotent)
    await transport.send({
      type: "safety:block",
      payload: { partnerId: firstPartnerId },
    });

    const ackEvents = events.filter((e) => e.type === "safety:blocked_ack");
    assert.equal(ackEvents.length, 1);

    // Reconnecting/re-pairing must never return the blocked partner
    await transport.send({ type: "room:reconnect", roomCode: "BD-7X2N8Q" });
    const latestMatch = [...events]
      .reverse()
      .find((e) => e.type === "match:found");
    assert.ok(latestMatch && latestMatch.type === "match:found");
    assert.ok(latestMatch.partner.id !== firstPartnerId);
    disconnect();
  });
});
