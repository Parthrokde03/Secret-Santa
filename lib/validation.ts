export const MIN_NAMES = 3;
export const MAX_NAMES = 500;
export const MAX_NAME_CHARS = 80;
export const MAX_EVENT_CHARS = 80;
export const MAX_BUDGET_CHARS = 40;

export type DrawInput = { eventName: string; budget: string; date: string; names: string[] };
export type DrawErrors = Partial<Record<keyof DrawInput, string>>;

const clean = (value: unknown) =>
  typeof value === "string" ? value.normalize("NFC").replace(/\s+/g, " ").trim() : "";

export function parseNames(text: string): string[] {
  return text.split(/\r\n|\r|\n/).map(clean).filter(Boolean);
}

/** Names that appear more than once, ignoring case, as first typed. */
export function findDuplicates(names: readonly string[]): string[] {
  const seen = new Map<string, { name: string; count: number }>();
  for (const name of names) {
    const key = name.normalize("NFKC").toLowerCase();
    const entry = seen.get(key);
    if (entry) entry.count++;
    else seen.set(key, { name, count: 1 });
  }
  return [...seen.values()].filter((e) => e.count > 1).map((e) => e.name);
}

function isRealDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

function checkNames(names: string[]): string | undefined {
  if (names.length < MIN_NAMES) return `Add at least ${MIN_NAMES} names, one per line.`;
  if (names.length > MAX_NAMES) {
    return `A draw can have up to ${MAX_NAMES} names. You have ${names.length}.`;
  }
  const long = names.find((name) => name.length > MAX_NAME_CHARS);
  if (long) return `“${long.slice(0, 30)}…” is too long. Keep names under ${MAX_NAME_CHARS} characters.`;

  const duplicates = findDuplicates(names);
  if (duplicates.length > 0) {
    const shown = duplicates.slice(0, 5).map((name) => `“${name}”`).join(", ");
    const more = duplicates.length > 5 ? ` and ${duplicates.length - 5} more` : "";
    return `${shown}${more} ${duplicates.length === 1 ? "is" : "are"} listed more than once. Add a surname or department to tell them apart, like “${duplicates[0]} (Finance)”.`;
  }
}

/**
 * Shared by the form and the API. `earliestDate` (YYYY-MM-DD) is passed in because
 * the browser knows HR's calendar day and the server does not.
 */
export function validateDraw(
  input: unknown,
  earliestDate: string,
): { ok: true; data: DrawInput } | { ok: false; errors: DrawErrors } {
  const raw = (typeof input === "object" && input !== null ? input : {}) as Record<string, unknown>;
  const data: DrawInput = {
    eventName: clean(raw.eventName),
    budget: clean(raw.budget),
    date: clean(raw.date),
    names: Array.isArray(raw.names) ? raw.names.map(clean).filter(Boolean) : [],
  };
  const errors: DrawErrors = {};

  if (!data.eventName) errors.eventName = "Enter a name for the event.";
  else if (data.eventName.length > MAX_EVENT_CHARS) {
    errors.eventName = `Keep the event name under ${MAX_EVENT_CHARS} characters.`;
  }
  if (!data.budget) errors.budget = "Enter a budget.";
  else if (data.budget.length > MAX_BUDGET_CHARS) {
    errors.budget = `Keep the budget under ${MAX_BUDGET_CHARS} characters.`;
  }
  if (!isRealDate(data.date)) errors.date = "Choose the gift exchange date.";
  else if (data.date < earliestDate) errors.date = "Choose today or a later date.";

  const namesError = checkNames(data.names);
  if (namesError) errors.names = namesError;

  return Object.keys(errors).length > 0 ? { ok: false, errors } : { ok: true, data };
}
