import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST as draw } from "@/app/api/draw/route";
import { POST as reveal } from "@/app/api/reveal/route";

const names = ["Asha", "Ravi", "Meera", "Tom", "Zoë"];
const input = { eventName: "Party", budget: "₹500", date: "2099-12-20", names };
const post = (body: unknown) =>
  new Request("http://localhost:3000/api", {
    method: "POST",
    headers: { origin: "https://santa.example" },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });

beforeEach(() => vi.stubEnv("SANTA_SECRET", "a".repeat(64)));
afterEach(() => vi.unstubAllEnvs());

describe("API", () => {
  it("returns names and links in HR's order, with nothing about pairings", async () => {
    const body = await (await draw(post(input))).json();
    expect(Object.keys(body).sort()).toEqual(["budget", "date", "employees", "eventName"]);
    expect(body.employees.map((e: { name: string }) => e.name)).toEqual(names);
    for (const employee of body.employees) {
      expect(Object.keys(employee)).toEqual(["name", "link"]);
      expect(employee.link).toMatch(/^https:\/\/santa\.example\/g\/[\w-]+$/);
    }
  });

  it("reveals a full valid draw, the same way each time", async () => {
    const { employees } = await (await draw(post(input))).json();
    const open = async (link: string) =>
      (await reveal(post({ token: link.split("/g/")[1] }))).json();
    const received: string[] = [];
    for (const { name, link } of employees) {
      const first = await open(link);
      expect(await open(link)).toEqual(first);
      expect(first).toEqual({ receiver: first.receiver, budget: "₹500", date: "2099-12-20" });
      expect(first.receiver).not.toBe(name);
      received.push(first.receiver);
    }
    expect(received.sort()).toEqual([...names].sort());
  });

  it("rejects bad input", async () => {
    expect((await draw(post({ ...input, names: ["A", "a", "B"] }))).status).toBe(400);
    expect((await draw(post("{not json"))).status).toBe(400);
    for (const bad of ["{not json", {}, { token: 5 }, { token: "abc" }, null]) {
      expect((await reveal(post(bad))).status).toBe(400);
    }
  });

  it("reports a setup error when the secret is missing", async () => {
    vi.stubEnv("SANTA_SECRET", "");
    const response = await draw(post(input));
    expect(response.status).toBe(503);
    expect((await response.json()).message).toMatch(/SANTA_SECRET/);
    expect((await reveal(post({ token: "abc" }))).status).toBe(503);
  });

  it("never logs", async () => {
    const spies = (["log", "info", "warn", "error"] as const).map((m) => vi.spyOn(console, m));
    const { employees } = await (await draw(post(input))).json();
    await reveal(post({ token: employees[0].link.split("/g/")[1] }));
    await reveal(post("{Asha"));
    for (const spy of spies) expect(spy).not.toHaveBeenCalled();
  });
});
