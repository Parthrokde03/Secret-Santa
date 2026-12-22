import "server-only";

export function json(body: unknown, status = 200): Response {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

/** Parse errors can quote the input, so they are swallowed rather than logged. */
export async function readJson(request: Request, maxChars: number): Promise<unknown> {
  if (Number(request.headers.get("content-length")) > maxChars * 4) return null;
  try {
    const text = await request.text();
    return text.length > maxChars ? null : JSON.parse(text);
  } catch {
    return null;
  }
}
