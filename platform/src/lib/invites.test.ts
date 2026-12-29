import { describe, expect, test } from "bun:test";
import {
  inviteStatus,
  inviteUrl,
  isValidCode,
  isValidEmail,
  nameFromEmail,
  normalizeCode,
  normalizeEmail,
  normalizeFriendLabel,
} from "./invites";

describe("invite & email helpers (#526)", () => {
  test("normalizes and validates emails", () => {
    expect(normalizeEmail("  Anna.K@Example.COM ")).toBe("anna.k@example.com");
    expect(isValidEmail("anna@example.com")).toBe(true);
    expect(isValidEmail("anna+ursa@sub.example.fi")).toBe(true);
    expect(isValidEmail("not-an-email")).toBe(false);
    expect(isValidEmail("a@b")).toBe(false);
    expect(isValidEmail("a b@example.com")).toBe(false);
    expect(isValidEmail("")).toBe(false);
  });

  test("normalizes and validates 6-digit codes", () => {
    expect(normalizeCode("123 456")).toBe("123456");
    expect(normalizeCode("123-456")).toBe("123456");
    expect(isValidCode("004 291")).toBe(true);
    expect(isValidCode("12345")).toBe(false);
    expect(isValidCode("1234567")).toBe(false);
    expect(isValidCode("12a456")).toBe(false);
  });

  test("derives clean labels and display names", () => {
    expect(normalizeFriendLabel("  Anna   from  work ")).toBe("Anna from work");
    expect(nameFromEmail("matti.meikalainen@example.fi")).toBe("Matti meikalainen");
    expect(nameFromEmail("invalid")).toBe("Invalid");
  });

  test("computes invite lifecycle status", () => {
    const now = new Date("2026-12-29T12:00:00.000Z");
    const future = new Date("2027-01-12T12:00:00.000Z");
    const past = new Date("2026-12-28T12:00:00.000Z");
    expect(inviteStatus({ acceptedAt: null, revokedAt: null, expiresAt: future }, now)).toBe(
      "pending",
    );
    expect(inviteStatus({ acceptedAt: past, revokedAt: null, expiresAt: future }, now)).toBe(
      "accepted",
    );
    expect(inviteStatus({ acceptedAt: null, revokedAt: past, expiresAt: future }, now)).toBe(
      "revoked",
    );
    expect(inviteStatus({ acceptedAt: null, revokedAt: null, expiresAt: past }, now)).toBe(
      "expired",
    );
  });

  test("builds invite URL cleanly", () => {
    expect(inviteUrl("https://ursa.example.com/", "tok_123")).toBe(
      "https://ursa.example.com/invite/tok_123",
    );
  });
});
