import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  DEFAULT_DEVICE_ID,
  canUnlinkProvider,
  enumerateAudioDevices,
  loadAudioPreferences,
  normalizeLinkedAccounts,
  parseProfileUpdatePayload,
} from "./index.ts";

describe("parseProfileUpdatePayload", () => {
  it("accepts valid profile payload with audio preferences", () => {
    const result = parseProfileUpdatePayload({
      avatarKey: "neutral_01",
      nickname: "  Feaven  ",
      age: "24",
      discord: "feaven_gg",
      steam: "https://steamcommunity.com/id/feaven_gg",
      audioInputId: "mic-1",
      audioOutputId: "spk-2",
    });

    assert.deepEqual(result, {
      ok: true,
      data: {
        avatarKey: "neutral_01",
        nickname: "Feaven",
        age: 24,
        discord: "feaven_gg",
        steam: "https://steamcommunity.com/id/feaven_gg",
        audioPreferences: {
          inputDeviceId: "mic-1",
          outputDeviceId: "spk-2",
        },
      },
    });
  });

  it("rejects invalid age and missing contacts", () => {
    const result = parseProfileUpdatePayload({
      avatarKey: "initials",
      nickname: "Feaven",
      age: 11,
      discord: "",
      steam: "",
    });
    assert.deepEqual(result, {
      ok: false,
      errors: {
        age: "age_too_young",
        discord: "contact_required",
      },
    });
  });
});

describe("linked provider invariants", () => {
  it("normalizes missing providers to disconnected entries", () => {
    assert.deepEqual(
      normalizeLinkedAccounts([
        { provider: "google", connected: true, identifier: "a@b.com", isPrimary: true },
      ]),
      [
        { provider: "google", connected: true, identifier: "a@b.com", isPrimary: true },
        { provider: "discord", connected: false },
      ],
    );
  });

  it("prevents unlinking the last connected provider", () => {
    const bothConnected = [
      { provider: "google" as const, connected: true, isPrimary: true },
      { provider: "discord" as const, connected: true },
    ];
    assert.equal(canUnlinkProvider(bothConnected, "discord"), true);
    assert.equal(canUnlinkProvider(bothConnected, "google"), true);

    const onlyGoogle = [
      { provider: "google" as const, connected: true, isPrimary: true },
      { provider: "discord" as const, connected: false },
    ];
    assert.equal(canUnlinkProvider(onlyGoogle, "google"), false);
    assert.equal(canUnlinkProvider(onlyGoogle, "discord"), false);
  });
});

describe("audio preferences SSR safety", () => {
  it("returns empty preferences and system defaults in Node without window/navigator", async () => {
    assert.deepEqual(loadAudioPreferences(), {});
    const snapshot = await enumerateAudioDevices({
      systemDefault: "Padrão do sistema",
      microphonePrefix: "Microfone",
      speakerPrefix: "Saída de áudio",
    });
    assert.deepEqual(snapshot.inputs, [
      { value: DEFAULT_DEVICE_ID, label: "Padrão do sistema" },
    ]);
    assert.deepEqual(snapshot.outputs, [
      { value: DEFAULT_DEVICE_ID, label: "Padrão do sistema" },
    ]);
    assert.equal(snapshot.supportsOutputSelection, false);
  });
});
