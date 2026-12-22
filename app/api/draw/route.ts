import { json, readJson } from "@/lib/http";
import { matchEveryone } from "@/lib/matching";
import { createEventId, createTokens, getSetupProblem } from "@/lib/token";
import { validateDraw } from "@/lib/validation";

const DAY_MS = 24 * 60 * 60 * 1000;

function getOrigin(request: Request): string {
  const origin = request.headers.get("origin");
  return origin && /^https?:\/\//.test(origin) ? origin : new URL(request.url).origin;
}

export async function POST(request: Request) {
  const problem = getSetupProblem();
  if (problem) return json({ error: "setup", message: problem }, 503);

  // One day of slack, because HR's time zone may be behind the server's.
  const earliest = new Date(Date.now() - DAY_MS).toISOString().slice(0, 10);
  const result = validateDraw(await readJson(request, 200_000), earliest);
  if (!result.ok) return json({ error: "validation", errors: result.errors }, 400);

  const { names, ...details } = result.data;
  const pairs = matchEveryone(names);
  const id = createEventId();
  const tokens = createTokens(pairs, details, id);
  const origin = getOrigin(request);
  const linkByName = new Map(pairs.map(({ giver }, i) => [giver, `${origin}/g/${tokens[i]}`]));

  // Reply in the order HR typed the names. The shuffled order is the list of pairings.
  return json({
    id,
    ...details,
    employees: names.map((name) => ({ name, link: linkByName.get(name)! })),
  });
}
