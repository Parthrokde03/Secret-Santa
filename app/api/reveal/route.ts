import { json, readJson } from "@/lib/http";
import { getSetupProblem, readToken } from "@/lib/token";

export async function POST(request: Request) {
  const problem = getSetupProblem();
  if (problem) return json({ error: "setup" }, 503);

  const body = (await readJson(request, 10_000)) as { token?: unknown } | null;
  const assignment = typeof body?.token === "string" ? readToken(body.token) : null;
  if (!assignment) return json({ error: "invalid_link" }, 400);

  const { receiver, budget, date } = assignment;
  return json({ receiver, budget, date });
}
