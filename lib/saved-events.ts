import type { EmployeeLink } from "./csv";

/** What POST /api/draw returns. */
export type Draw = {
  id: string;
  eventName: string;
  budget: string;
  date: string;
  employees: EmployeeLink[];
};

/** `key` names the event in this browser. `id` is null for draws made before openings were counted. */
export type SavedEvent = Omit<Draw, "id"> & { key: string; id: string | null };

const KEY = "secret-santa:events";
const OLD_KEY = "secret-santa:latest-draw";

function isDrawLike(value: unknown): value is Omit<Draw, "id"> {
  const draw = value as Partial<Draw> | null;
  return (
    typeof draw === "object" &&
    draw !== null &&
    [draw.eventName, draw.budget, draw.date].every((v) => typeof v === "string") &&
    Array.isArray(draw.employees) &&
    draw.employees.length > 0 &&
    draw.employees.every(
      (e) => typeof e?.name === "string" && typeof e.link === "string" && /^https?:/.test(e.link),
    )
  );
}

function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
}

export function loadEvents(): SavedEvent[] {
  const stored = read(KEY);
  const events = (Array.isArray(stored) ? stored : []).filter(
    (e): e is SavedEvent => isDrawLike(e) && typeof (e as SavedEvent).key === "string",
  );
  // Bring over the single draw that earlier versions of the app saved.
  const old = read(OLD_KEY);
  if (!isDrawLike(old)) return events;
  const { eventName, budget, date, employees } = old;
  const migrated = [...events, { key: newKey(), id: null, eventName, budget, date, employees }];
  if (saveEvents(migrated)) localStorage.removeItem(OLD_KEY);
  return migrated;
}

/** Returns false when the browser blocks storage or it is full. */
export function saveEvents(events: SavedEvent[]): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(events));
    return true;
  } catch {
    return false;
  }
}

export const newKey = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
