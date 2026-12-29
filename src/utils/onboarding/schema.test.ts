import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { parseOnboardingPayload } from "./schema.ts";

describe("parseOnboardingPayload", () => {
  it("accepts a valid payload and trims nickname", () => {
    const result = parseOnboardingPayload({
      avatarKey: "initials",
      nickname: "  Feaven  ",
      age: "22",
    });

    assert.deepEqual(result, {
      ok: true,
      data: {
        avatarKey: "initials",
        nickname: "Feaven",
        age: 22,
      },
    });
  });

  it("accepts minimum and maximum age boundaries (13 and 120)", () => {
    assert.deepEqual(
      parseOnboardingPayload({
        avatarKey: "neutral_01",
        nickname: "Duo Player",
        age: 13,
      }),
      {
        ok: true,
        data: {
          avatarKey: "neutral_01",
          nickname: "Duo Player",
          age: 13,
        },
      },
    );

    assert.deepEqual(
      parseOnboardingPayload({
        avatarKey: "initials",
        nickname: "Veteran",
        age: 120,
      }),
      {
        ok: true,
        data: {
          avatarKey: "initials",
          nickname: "Veteran",
          age: 120,
        },
      },
    );
  });

  it("validates nickname bounds and required check", () => {
    assert.deepEqual(
      parseOnboardingPayload({
        avatarKey: "initials",
        nickname: "   ",
        age: 20,
      }),
      { ok: false, errors: { nickname: "nickname_required" } },
    );

    assert.deepEqual(
      parseOnboardingPayload({
        avatarKey: "initials",
        nickname: "A",
        age: 20,
      }),
      { ok: false, errors: { nickname: "nickname_too_short" } },
    );

    assert.deepEqual(
      parseOnboardingPayload({
        avatarKey: "initials",
        nickname: "a".repeat(41),
        age: 20,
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
      }),
      { ok: false, errors: { age: "age_required" } },
    );

    assert.deepEqual(
      parseOnboardingPayload({
        avatarKey: "initials",
        nickname: "Feaven",
        age: "18.5",
      }),
      { ok: false, errors: { age: "age_invalid" } },
    );

    assert.deepEqual(
      parseOnboardingPayload({
        avatarKey: "initials",
        nickname: "Feaven",
        age: 12,
      }),
      { ok: false, errors: { age: "age_too_young" } },
    );

    assert.deepEqual(
      parseOnboardingPayload({
        avatarKey: "initials",
        nickname: "Feaven",
        age: 121,
      }),
      { ok: false, errors: { age: "age_too_old" } },
    );
  });
});
