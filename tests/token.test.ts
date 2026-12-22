import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createTokens, readToken, SetupError } from "@/lib/token";

const details = { eventName: "Diwali & Christmas 🎁", budget: "₹1,000", date: "2030-12-20" };
const pairs = [
  { giver: "Al", receiver: "Bartholomew Featherstonehaugh" },
  { giver: "Bartholomew Featherstonehaugh", receiver: "प्रिया शर्मा" },
  { giver: "प्रिया शर्मा", receiver: 'Zoë "Zed" O\'Neil' },
  { giver: 'Zoë "Zed" O\'Neil', receiver: "Al" },
];

beforeEach(() => vi.stubEnv("SANTA_SECRET", "a".repeat(64)));
afterEach(() => vi.unstubAllEnvs());

describe("tokens", () => {
  it("decrypt to what was encrypted, every time", () => {
    createTokens(pairs, details).forEach((token, i) => {
      expect(readToken(token)).toEqual({ ...pairs[i], ...details });
      expect(readToken(token)).toEqual({ ...pairs[i], ...details });
    });
  });

  it("are URL safe and all the same length within a draw", () => {
    const tokens = createTokens(pairs, details);
    expect(new Set(tokens.map((t) => t.length)).size).toBe(1);
    for (const token of tokens) expect(token).toMatch(/^[A-Za-z0-9_-]+$/);
  });

  it("use a new IV each time", () => {
    const ivs = Array.from({ length: 200 }, () => createTokens(pairs, details)[0].slice(0, 16));
    expect(new Set(ivs).size).toBe(200);
  });

  it("are rejected when any single character is changed", () => {
    const [token] = createTokens(pairs, details);
    for (let i = 0; i < token.length; i++) {
      const swapped = token[i] === "A" ? "B" : "A";
      expect(readToken(token.slice(0, i) + swapped + token.slice(i + 1))).toBeNull();
    }
  });

  it("are rejected when the unused trailing bits are changed", () => {
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
    const [token] = createTokens(pairs, details);
    for (const last of alphabet) {
      if (last !== token.at(-1)) expect(readToken(token.slice(0, -1) + last)).toBeNull();
    }
  });

  it("are rejected when truncated, extended or nonsense", () => {
    const [token] = createTokens(pairs, details);
    for (const bad of ["", "x", "hello", "../etc", token.slice(0, -1), token.slice(4), `${token}AAAA`, `${token}=`, ` ${token}`, "A".repeat(9000)]) {
      expect(readToken(bad)).toBeNull();
    }
  });

  it("are rejected under a different secret", () => {
    const [token] = createTokens(pairs, details);
    vi.stubEnv("SANTA_SECRET", "b".repeat(64));
    expect(readToken(token)).toBeNull();
  });

  it("refuse to work without a proper secret", () => {
    const [token] = createTokens(pairs, details);
    for (const secret of ["", "   ", "short"]) {
      vi.stubEnv("SANTA_SECRET", secret);
      expect(() => createTokens(pairs, details)).toThrow(SetupError);
      expect(() => readToken(token)).toThrow(SetupError);
    }
  });
});
