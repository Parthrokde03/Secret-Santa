import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createCipheriv, createHash } from "node:crypto";
import { createEventId, createTokens as create, readToken, SetupError } from "@/lib/token";

const details = { eventName: "Diwali & Christmas 🎁", budget: "₹1,000", date: "2030-12-20" };
const pairs = [
  { giver: "Al", receiver: "Bartholomew Featherstonehaugh" },
  { giver: "Bartholomew Featherstonehaugh", receiver: "प्रिया शर्मा" },
  { giver: "प्रिया शर्मा", receiver: 'Zoë "Zed" O\'Neil' },
  { giver: 'Zoë "Zed" O\'Neil', receiver: "Al" },
];

const eventId = createEventId();
const createTokens = (p: typeof pairs, d: typeof details) => create(p, d, eventId);

beforeEach(() => vi.stubEnv("SANTA_SECRET", "a".repeat(64)));
afterEach(() => vi.unstubAllEnvs());

describe("tokens", () => {
  it("decrypt to what was encrypted, every time", () => {
    createTokens(pairs, details).forEach((token, i) => {
      expect(readToken(token)).toMatchObject({ ...pairs[i], ...details });
      expect(readToken(token)).toEqual(readToken(token));
    });
  });

  it("carry the event ID and a different random ID per person", () => {
    const tracking = createTokens(pairs, details).map((token) => readToken(token)!.tracking!);
    expect(tracking.every((t) => t.eventId === eventId)).toBe(true);
    expect(new Set(tracking.map((t) => t.personId)).size).toBe(pairs.length);
  });

  it("still open links shared before openings were counted", () => {
    const key = createHash("sha256").update("a".repeat(64)).digest();
    const body = Buffer.from(JSON.stringify([1, "Asha", "Ravi", "Party", "₹500", "2030-12-20"]));
    const plain = Buffer.alloc(128);
    plain.writeUInt16BE(body.length, 0);
    body.copy(plain, 2);
    const iv = Buffer.alloc(12, 7);
    const cipher = createCipheriv("aes-256-gcm", key, iv);
    const sealed = Buffer.concat([iv, cipher.update(plain), cipher.final(), cipher.getAuthTag()]);
    expect(readToken(sealed.toString("base64url"))).toEqual({
      giver: "Asha",
      receiver: "Ravi",
      eventName: "Party",
      budget: "₹500",
      date: "2030-12-20",
      tracking: null,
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
