import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  isValidDiscordHandle,
  isValidSteamContact,
  parseOnboardingPayload,
} from "./schema.ts";

describe("parseOnboardingPayload", () => {
  it("accepts a valid payload with Discord only and trims fields", () => {
    const result = parseOnboardingPayload({
      avatarKey: "initials",
      nickname: "  Feaven  ",
      age: "22",
      discord: "  feaven_gg  ",
      steam: "   ",
    });

    assert.deepEqual(result, {
      ok: true,
      data: {
        avatarKey: "initials",
        nickname: "Feaven",
        age: 22,
        discord: "feaven_gg",
      },
    });
  });

  it("accepts a valid payload with Steam only (nick or URL)", () => {
    const withNick = parseOnboardingPayload({
      avatarKey: "neutral_01",
      nickname: "Duo Player",
      age: 13,
      discord: "",
      steam: "feaven_gg",
    });
    assert.deepEqual(withNick, {
      ok: true,
      data: {
        avatarKey: "neutral_01",
        nickname: "Duo Player",
        age: 13,
        steam: "feaven_gg",
      },
    });

    const withUrl = parseOnboardingPayload({
      avatarKey: "initials",
      nickname: "Veteran",
      age: 120,
      steam: "https://steamcommunity.com/id/feaven_gg",
    });
    assert.deepEqual(withUrl, {
      ok: true,
      data: {
        avatarKey: "initials",
        nickname: "Veteran",
        age: 120,
        steam: "https://steamcommunity.com/id/feaven_gg",
      },
    });
  });

  it("accepts both Discord and Steam together", () => {
    const result = parseOnboardingPayload({
      avatarKey: "initials",
      nickname: "Feaven",
      age: 25,
      discord: "feaven#1234",
      steam: "https://steamcommunity.com/profiles/76561198000000000",
    });
    assert.equal(result.ok, true);
  });

  it("rejects when neither Discord nor Steam is provided", () => {
    const result = parseOnboardingPayload({
      avatarKey: "initials",
      nickname: "Feaven",
      age: 20,
      discord: "   ",
      steam: "",
    });
    assert.deepEqual(result, {
      ok: false,
      errors: { discord: "contact_required" },
    });
  });

  it("validates nickname bounds and required check", () => {
    assert.deepEqual(
      parseOnboardingPayload({
        avatarKey: "initials",
        nickname: "   ",
        age: 20,
        discord: "feaven",
      }),
      { ok: false, errors: { nickname: "nickname_required" } },
    );

    assert.deepEqual(
      parseOnboardingPayload({
        avatarKey: "initials",
        nickname: "A",
        age: 20,
        discord: "feaven",
      }),
      { ok: false, errors: { nickname: "nickname_too_short" } },
    );

    assert.deepEqual(
      parseOnboardingPayload({
        avatarKey: "initials",
        nickname: "a".repeat(41),
        age: 20,
        discord: "feaven",
      }),
      { ok: false, errors: { nickname: "nickname_too_long" } },
    );
  });

  it("validates age bounds (13-120) and integer requirement", () => {
    assert.deepEqual(
      parseOnboardingPayload({
        avatarKey: "initials",
        nickname: "Feaven",
        age: "",
        discord: "feaven",
      }),
      { ok: false, errors: { age: "age_required" } },
    );

    assert.deepEqual(
      parseOnboardingPayload({
        avatarKey: "initials",
        nickname: "Feaven",
        age: "18.5",
        discord: "feaven",
      }),
      { ok: false, errors: { age: "age_invalid" } },
    );

    assert.deepEqual(
      parseOnboardingPayload({
        avatarKey: "initials",
        nickname: "Feaven",
        age: 12,
        discord: "feaven",
      }),
      { ok: false, errors: { age: "age_too_young" } },
    );

    assert.deepEqual(
      parseOnboardingPayload({
        avatarKey: "initials",
        nickname: "Feaven",
        age: 121,
        discord: "feaven",
      }),
      { ok: false, errors: { age: "age_too_old" } },
    );
  });

  it("validates Discord handle and Steam contact formats", () => {
    assert.equal(isValidDiscordHandle("feaven_gg"), true);
    assert.equal(isValidDiscordHandle("feaven.gg#1234"), true);
    assert.equal(isValidDiscordHandle("bad..name"), false);
    assert.equal(isValidDiscordHandle("has space"), false);

    assert.equal(isValidSteamContact("feaven_gg"), true);
    assert.equal(
      isValidSteamContact("https://steamcommunity.com/id/feaven_gg/"),
      true,
    );
    assert.equal(
      isValidSteamContact("https://steamcommunity.com/profiles/76561198000000000"),
      true,
    );
    assert.equal(isValidSteamContact("https://evil.com/id/feaven"), false);
    assert.equal(isValidSteamContact("bad nick with spaces"), false);
  });
});
