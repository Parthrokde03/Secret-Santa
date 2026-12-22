import "server-only";
import { randomInt } from "node:crypto";

export type Pair = { giver: string; receiver: string };

/** Unbiased Fisher-Yates shuffle using a cryptographically secure source. */
export function secureShuffle<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Shuffles everyone into one circle where each person gives to the next.
 * With distinct names, everyone gives once, receives once and never gets themselves.
 */
export function matchEveryone(names: readonly string[]): Pair[] {
  if (names.length < 2) throw new Error("At least two people are needed.");
  const circle = secureShuffle(names);
  return circle.map((giver, i) => ({ giver, receiver: circle[(i + 1) % circle.length] }));
}
