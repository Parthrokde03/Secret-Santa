import { json, readJson } from "@/lib/http";
import { countOpened, isTrackingOn } from "@/lib/opened";

const MAX_EVENTS = 100;

/**
 * Counts only. An event's ID is random and known only to the browser that
 * created it, so nobody else can ask about it.
 */
export async function POST(request: Request) {
  const body = (await readJson(request, 10_000)) as { events?: unknown } | null;
  const events = body?.events;
  if (
    !Array.isArray(events) ||
    events.length === 0 ||
    events.length > MAX_EVENTS ||
    !events.every((id) => typeof id === "string" && /^[A-Za-z0-9_-]{22}$/.test(id))
  ) {
    return json({ error: "invalid" }, 400);
  }
  if (!isTrackingOn()) return json({ error: "tracking_off" }, 503);
  try {
    return json({ opened: await countOpened(events) });
  } catch {
    return json({ error: "unavailable" }, 502);
  }
}
