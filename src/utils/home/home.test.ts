import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  checkMicrophoneAccess,
  classifyMicrophoneError,
  filterGames,
  formatSavedCountdown,
  isValidRoomCodeFormat,
  normalizeRoomCode,
  normalizeSearchText,
} from "./index.ts";

const SAMPLE_GAMES = [
  { id: "1", name: "Valorant" },
  { id: "2", name: "League of Legends" },
  { id: "3", name: "Counter-Strike 2" },
  { id: "4", name: "Pokémon Unite" },
];

describe("home game search and room code utilities", () => {
  it("normalizes accents and case during game filtering and excludes selected IDs", () => {
    assert.equal(normalizeSearchText("  Pokémon  "), "pokemon");
    assert.deepEqual(filterGames(SAMPLE_GAMES, "pokemon"), [
      { id: "4", name: "Pokémon Unite" },
    ]);
    assert.deepEqual(filterGames(SAMPLE_GAMES, "val", new Set(["1"])), []);
    assert.equal(filterGames(SAMPLE_GAMES, "", new Set(["2"])).length, 3);
  });

  it("normalizes and validates room codes", () => {
    assert.equal(normalizeRoomCode("  bd-9k4m2p  "), "BD-9K4M2P");
    assert.equal(normalizeRoomCode("bd 9k4m 2p"), "BD9K4M2P");
    assert.equal(isValidRoomCodeFormat("BD-9K4M2P"), true);
    assert.equal(isValidRoomCodeFormat("  bd-demo "), true);
    assert.equal(isValidRoomCodeFormat(""), false);
    assert.equal(isValidRoomCodeFormat("AB"), false);
    assert.equal(isValidRoomCodeFormat("BD--1234"), false);
    assert.equal(isValidRoomCodeFormat("BD-9K4!"), false);
  });

  it("formats saved countdown duration as MM:SS", () => {
    assert.equal(formatSavedCountdown(760), "12:40");
    assert.equal(formatSavedCountdown(65), "01:05");
    assert.equal(formatSavedCountdown(0), "00:00");
    assert.equal(formatSavedCountdown(-10), "00:00");
  });
});

describe("microphone access classification", () => {
  it("classifies DOMException errors into no_device vs blocked", () => {
    assert.equal(classifyMicrophoneError({ name: "NotFoundError" }), "no_device");
    assert.equal(
      classifyMicrophoneError({ name: "DevicesNotFoundError" }),
      "no_device",
    );
    assert.equal(classifyMicrophoneError({ name: "NotAllowedError" }), "blocked");
    assert.equal(
      classifyMicrophoneError({ name: "PermissionDeniedError" }),
      "blocked",
    );
  });

  it("falls back safely to no_device in Node SSR environment", async () => {
    assert.equal(await checkMicrophoneAccess(), "no_device");
  });
});
