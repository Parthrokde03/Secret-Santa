import type { EmployeeLink } from "./csv";

export type SavedDraw = {
  eventName: string;
  budget: string;
  date: string;
  employees: EmployeeLink[];
};

const KEY = "secret-santa:latest-draw";

export function loadDraw(): SavedDraw | null {
  try {
    const draw = JSON.parse(localStorage.getItem(KEY) ?? "null") as SavedDraw | null;
    const valid =
      draw !== null &&
      [draw.eventName, draw.budget, draw.date].every((v) => typeof v === "string") &&
      Array.isArray(draw.employees) &&
      draw.employees.length > 0 &&
      draw.employees.every(
        (e) => typeof e?.name === "string" && typeof e.link === "string" && /^https?:/.test(e.link),
      );
    return valid ? draw : null;
  } catch {
    return null;
  }
}

/** Returns false when the browser blocks storage, as some private windows do. */
export function saveDraw(draw: SavedDraw): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(draw));
    return true;
  } catch {
    return false;
  }
}
