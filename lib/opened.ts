import "server-only";

/**
 * Remembers how many gifts in an event have been opened. It stores random IDs
 * only: no names, no pairings, and nothing that says who has or hasn't opened.
 */
const TIMEOUT_MS = 3000;
const KEEP_AFTER_EVENT_MS = 90 * 24 * 60 * 60 * 1000;

export type Tracking = { eventId: string; personId: string };

function getStore() {
  // Vercel's Upstash integration sets the KV_ names. Upstash itself uses the others.
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url: url.replace(/\/+$/, ""), token } : null;
}

export const isTrackingOn = () => getStore() !== null;

async function run(commands: (string | number)[][]): Promise<unknown[]> {
  const store = getStore();
  if (!store) throw new Error("No store");
  const response = await fetch(`${store.url}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${store.token}`, "Content-Type": "application/json" },
    body: JSON.stringify(commands),
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error("Store request failed");
  const replies = (await response.json()) as { result?: unknown; error?: string }[];
  if (replies.some((reply) => reply.error)) throw new Error("Store command failed");
  return replies.map((reply) => reply.result);
}

const keyFor = (eventId: string) => `santa:opened:${eventId}`;

/** Safe to repeat: a set counts each person once. Never throws. */
export async function recordOpened({ eventId, personId }: Tracking, date: string): Promise<void> {
  if (!isTrackingOn()) return;
  const expiresAt = Math.floor(
    (Math.max(Date.parse(`${date}T00:00:00Z`) || 0, Date.now()) + KEEP_AFTER_EVENT_MS) / 1000,
  );
  try {
    await run([
      ["SADD", keyFor(eventId), personId],
      ["EXPIREAT", keyFor(eventId), expiresAt],
    ]);
  } catch {
    // The reveal matters more than the count, and opening again records it.
    console.error("Could not record an opened gift.");
  }
}

export async function countOpened(eventIds: string[]): Promise<Record<string, number>> {
  const counts = await run(eventIds.map((id) => ["SCARD", keyFor(id)]));
  return Object.fromEntries(eventIds.map((id, i) => [id, Number(counts[i])]));
}
