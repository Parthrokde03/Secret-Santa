import { describe, expect, it } from "vitest";
import { matchEveryone, secureShuffle } from "@/lib/matching";

const RUNS = 1000;

describe("matchEveryone", () => {
  for (let size = 3; size <= 50; size++) {
    it(`gives a valid draw ${RUNS} times for ${size} people`, () => {
      const names = Array.from({ length: size }, (_, i) => `Person ${i}`);
      const everyone = new Set(names);
      for (let run = 0; run < RUNS; run++) {
        const pairs = matchEveryone(names);
        const givers = new Set(pairs.map((p) => p.giver));
        const receivers = new Set(pairs.map((p) => p.receiver));
        const valid =
          pairs.length === size &&
          givers.size === size &&
          receivers.size === size &&
          pairs.every(
            (p) => p.giver !== p.receiver && everyone.has(p.giver) && everyone.has(p.receiver),
          );
        if (!valid) expect.fail(`Invalid draw on run ${run}`);
      }
    });
  }

  it("does not change the input list", () => {
    const names = ["A", "B", "C"];
    matchEveryone(names);
    expect(names).toEqual(["A", "B", "C"]);
  });
});

describe("secureShuffle", () => {
  it("produces every order about equally often", () => {
    const counts = new Map<string, number>();
    const runs = 60_000;
    for (let i = 0; i < runs; i++) {
      const order = secureShuffle(["a", "b", "c"]).join("");
      counts.set(order, (counts.get(order) ?? 0) + 1);
    }
    expect(counts.size).toBe(6);
    // Expected 10,000 each with a deviation near 91, so 600 is beyond chance.
    for (const count of counts.values()) expect(Math.abs(count - runs / 6)).toBeLessThan(600);
  });
});
