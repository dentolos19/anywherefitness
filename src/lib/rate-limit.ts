import { getRateLimit } from "#/lib/database/server";

/** Returns a 429 response when the client IP is over the limit, or `null` to let the request continue. */
export async function limitRequest(request: Request) {
  const key = request.headers.get("cf-connecting-ip") ?? "unknown";
  const { success } = await getRateLimit().limit({ key });
  if (success) return null;
  return Response.json(
    { error: "Too many attempts. Try again in a minute." },
    { headers: { "Retry-After": "60" }, status: 429 },
  );
}
