import { after } from "next/server";
import { json, readJson } from "@/lib/http";
import { recordOpened } from "@/lib/opened";
import { getSetupProblem, readToken } from "@/lib/token";

export async function POST(request: Request) {
  const problem = getSetupProblem();
  if (problem) return json({ error: "setup" }, 503);

  const body = (await readJson(request, 10_000)) as { token?: unknown } | null;
  const assignment = typeof body?.token === "string" ? readToken(body.token) : null;
  if (!assignment) return json({ error: "invalid_link" }, 400);

  const { receiver, budget, date, tracking } = assignment;
  // Counted after the reply is sent, so the reveal never waits for it.
  if (tracking) after(() => recordOpened(tracking, date));
  return json({ receiver, budget, date });
}
