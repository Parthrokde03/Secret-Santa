import { describe, expect, it } from "vitest";
import { csvCell, toCsv } from "@/lib/csv";
import { formatDate } from "@/lib/format";
import { findDuplicates, parseNames, validateDraw } from "@/lib/validation";

const base = { eventName: "Party", budget: "₹500", date: "2030-12-20", names: ["A", "B", "C"] };
const check = (changes: object) => {
  const result = validateDraw({ ...base, ...changes }, "2030-01-01");
  return result.ok ? {} : result.errors;
};

describe("validation", () => {
  it("trims names and ignores blank lines", () => {
    expect(parseNames("  Asha \r\n\n\t\nRavi   Kumar\n")).toEqual(["Asha", "Ravi Kumar"]);
  });

  it("finds duplicates ignoring case and spacing", () => {
    expect(findDuplicates(parseNames("Asha\nravi  k\nASHA\nRavi K\nMeera"))).toEqual(["Asha", "ravi k"]);
    expect(check({ names: ["Asha", "asha ", "Ravi"] }).names).toMatch(/surname or department/);
  });

  it("allows 3 to 500 names", () => {
    const people = (n: number) => Array.from({ length: n }, (_, i) => `P${i}`);
    expect(check({ names: people(2) }).names).toBeTruthy();
    expect(check({ names: people(3) })).toEqual({});
    expect(check({ names: people(500) })).toEqual({});
    expect(check({ names: people(501) }).names).toMatch(/500/);
    expect(check({ names: ["A", "B", " ", ""] }).names).toBeTruthy();
  });

  it("requires a real date that has not passed", () => {
    expect(check({ date: "2030-02-30" }).date).toBeTruthy();
    expect(check({ date: "2029-12-31" }).date).toBeTruthy();
    expect(check({ date: "2030-01-01" })).toEqual({});
  });

  it("survives junk input", () => {
    for (const junk of [null, 5, "x", [], { names: "A" }, { names: [1, null] }]) {
      expect(validateDraw(junk, "2030-01-01").ok).toBe(false);
    }
  });
});

describe("csv", () => {
  it("neutralises formulas and escapes quotes", () => {
    for (const start of ["=", "+", "-", "@", "＝"]) {
      expect(csvCell(`${start}cmd()`)).toBe(`"'${start}cmd()"`);
    }
    expect(csvCell('Zoë "Zed", O\'Neil')).toBe('"Zoë ""Zed"", O\'Neil"');
  });

  it("writes a header and one row per person", () => {
    expect(toCsv([{ name: "Asha", link: "https://x/g/1" }])).toBe(
      '\uFEFF"Name","Private link"\r\n"Asha","https://x/g/1"\r\n',
    );
  });
});

it("formats dates the same way everywhere", () => {
  expect(formatDate("2026-12-25")).toBe("Fri 25 December 2026");
});
