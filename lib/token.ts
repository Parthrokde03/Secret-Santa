import "server-only";
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import type { Pair } from "./matching";
import type { Tracking } from "./opened";

export type DrawDetails = { eventName: string; budget: string; date: string };
export type Assignment = Pair & DrawDetails & { tracking: Tracking | null };

const IV_BYTES = 12;
const TAG_BYTES = 16;
const LENGTH_BYTES = 2;
const PAD_BLOCK = 64;
const MAX_TOKEN_CHARS = 8192;
const MIN_SECRET_CHARS = 32;
const VERSION = 2;
const PERSON_ID_BYTES = 9;
const EVENT_ID_BYTES = 16;

/** Thrown when SANTA_SECRET is unusable. The message is safe to show to HR. */
export class SetupError extends Error {}

export function getSetupProblem(): string | null {
  const secret = process.env.SANTA_SECRET?.trim();
  if (!secret) return "SANTA_SECRET is not set.";
  if (secret.length < MIN_SECRET_CHARS) {
    return `SANTA_SECRET is too short. Use at least ${MIN_SECRET_CHARS} characters.`;
  }
  return null;
}

function getKey(): Buffer {
  const problem = getSetupProblem();
  if (problem) throw new SetupError(problem);
  return createHash("sha256").update(process.env.SANTA_SECRET!.trim()).digest();
}

export const createEventId = () => randomBytes(EVENT_ID_BYTES).toString("base64url");

function serialize(pair: Pair, details: DrawDetails, eventId: string): Buffer {
  const personId = randomBytes(PERSON_ID_BYTES).toString("base64url");
  return Buffer.from(
    JSON.stringify([
      VERSION,
      pair.giver,
      pair.receiver,
      details.eventName,
      details.budget,
      details.date,
      eventId,
      personId,
    ]),
    "utf8",
  );
}

function encrypt(body: Buffer, paddedLength: number, key: Buffer): string {
  // Layout: [2-byte body length][body][zero padding]
  const plain = Buffer.alloc(paddedLength);
  plain.writeUInt16BE(body.length, 0);
  body.copy(plain, LENGTH_BYTES);

  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv("aes-256-gcm", key, iv, { authTagLength: TAG_BYTES });
  const encrypted = Buffer.concat([cipher.update(plain), cipher.final()]);
  return Buffer.concat([iv, encrypted, cipher.getAuthTag()]).toString("base64url");
}

/**
 * Encrypts a whole draw. Every token in it is padded to the same length, sized
 * for the longest name on both sides, so a link's length says nothing about
 * who its owner is gifting.
 */
export function createTokens(
  pairs: readonly Pair[],
  details: DrawDetails,
  eventId: string,
): string[] {
  const key = getKey();
  const nameBytes = (name: string) => Buffer.byteLength(JSON.stringify(name));
  const longest = pairs.reduce(
    (best, { giver }) => (nameBytes(giver) > nameBytes(best) ? giver : best),
    "",
  );
  const largest =
    LENGTH_BYTES + serialize({ giver: longest, receiver: longest }, details, eventId).length;
  const paddedLength = Math.ceil(largest / PAD_BLOCK) * PAD_BLOCK;
  return pairs.map((pair) => encrypt(serialize(pair, details, eventId), paddedLength, key));
}

/** Returns null for anything damaged, modified or encrypted with another secret. */
export function readToken(token: string): Assignment | null {
  const key = getKey();
  if (token.length > MAX_TOKEN_CHARS || !/^[A-Za-z0-9_-]+$/.test(token)) return null;

  const data = Buffer.from(token, "base64url");
  // Node ignores stray trailing bits, so insist on the one canonical spelling.
  if (data.toString("base64url") !== token) return null;
  if (data.length < IV_BYTES + TAG_BYTES + LENGTH_BYTES) return null;

  try {
    const decipher = createDecipheriv("aes-256-gcm", key, data.subarray(0, IV_BYTES), {
      authTagLength: TAG_BYTES,
    });
    decipher.setAuthTag(data.subarray(-TAG_BYTES));
    const plain = Buffer.concat([
      decipher.update(data.subarray(IV_BYTES, -TAG_BYTES)),
      decipher.final(),
    ]);
    const length = plain.readUInt16BE(0);
    const parsed: unknown = JSON.parse(
      plain.subarray(LENGTH_BYTES, LENGTH_BYTES + length).toString("utf8"),
    );
    if (!Array.isArray(parsed)) return null;
    // Version 1 links were shared before openings were counted. They still work.
    const known =
      (parsed[0] === 1 && parsed.length === 6) || (parsed[0] === VERSION && parsed.length === 8);
    if (!known) return null;
    const fields = parsed.slice(1);
    if (!fields.every((field) => typeof field === "string")) return null;
    const [giver, receiver, eventName, budget, date, eventId, personId] = fields as string[];
    const tracking = eventId && personId ? { eventId, personId } : null;
    return { giver, receiver, eventName, budget, date, tracking };
  } catch {
    return null;
  }
}
