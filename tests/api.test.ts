import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST as status } from "@/app/api/status/route";
import { POST as draw } from "@/app/api/draw/route";
import { POST as reveal } from "@/app/api/reveal/route";

// Outside a real request, run "after" work straight away and let tests wait for it.
const pending: Promise<unknown>[] = [];
vi.mock("next/server", () => ({ after: (task: () => Promise<unknown>) => pending.push(task()) }));

const names = ["Asha", "Ravi", "Meera", "Tom", "Zoë"];
const input = { eventName: "Party", budget: "₹500", date: "2099-12-20", names };
const post = (body: unknown) =>
  new Request("http://localhost:3000/api", {
    method: "POST",
    headers: { origin: "https://santa.example" },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });

beforeEach(() => vi.stubEnv("SANTA_SECRET", "a".repeat(64)));
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("API", () => {
  it("returns names and links in HR's order, with nothing about pairings", async () => {
    const body = await (await draw(post(input))).json();
    expect(Object.keys(body).sort()).toEqual(["budget", "date", "employees", "eventName", "id"]);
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

describe("opened counts", () => {
  const sent: string[] = [];
  const sets = new Map<string, Set<string>>();

  beforeEach(() => {
    sent.length = 0;
    sets.clear();
    vi.stubEnv("KV_REST_API_URL", "https://store.example");
    vi.stubEnv("KV_REST_API_TOKEN", "token");
    // A stand-in for the Upstash REST pipeline endpoint.
    vi.stubGlobal("fetch", async (url: string, init: { body: string }) => {
      expect(url).toBe("https://store.example/pipeline");
      sent.push(init.body);
      const replies = (JSON.parse(init.body) as string[][]).map(([command, key, value]) => {
        const set = sets.get(key) ?? new Set();
        sets.set(key, set);
        if (command === "SADD") set.add(value);
        return { result: command === "SCARD" ? set.size : 1 };
      });
      return Response.json(replies);
    });
  });

  const open = async (link: string) => {
    const response = await reveal(post({ token: link.split("/g/")[1] }));
    await Promise.all(pending);
    return response;
  };
  const opened = async (...events: string[]) =>
    (await (await status(post({ events }))).json()).opened;

  it("counts each person once and keeps events apart", async () => {
    const one = await (await draw(post(input))).json();
    const two = await (await draw(post(input))).json();
    expect(await opened(one.id, two.id)).toEqual({ [one.id]: 0, [two.id]: 0 });
    await open(one.employees[0].link);
    await open(one.employees[0].link);
    await open(one.employees[1].link);
    await open(two.employees[0].link);
    expect(await opened(one.id, two.id)).toEqual({ [one.id]: 2, [two.id]: 1 });
  });

  it("never sends a name to the store", async () => {
    const event = await (await draw(post(input))).json();
    for (const { link } of event.employees) await open(link);
    const stored = sent.join();
    for (const text of [...names.filter((n) => n !== "Tom"), "Party"]) {
      expect(stored).not.toContain(text);
    }
    expect(await opened(event.id)).toEqual({ [event.id]: 5 });
  });

  it("still reveals when the store is down", async () => {
    const event = await (await draw(post(input))).json();
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal("fetch", async () => new Response("no", { status: 500 }));
    expect((await open(event.employees[0].link)).status).toBe(200);
    expect((await status(post({ events: [event.id] }))).status).toBe(502);
  });

  it("rejects bad requests and says when counting is off", async () => {
    for (const bad of [{}, { events: [] }, { events: ["x"] }, { events: [5] }, "{"]) {
      expect((await status(post(bad))).status).toBe(400);
    }
    vi.stubEnv("KV_REST_API_URL", "");
    expect((await status(post({ events: ["a".repeat(22)] }))).status).toBe(503);
  });
});
