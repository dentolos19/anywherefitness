import { env } from "cloudflare:workers";

import { logError } from "#/lib/http.server";

/** Returns a 429 response when the key is over the limit, or `null` to let the request continue. */
export async function limitRequest(limiter: "AUTH_LIMIT" | "UPLOAD_LIMIT", key: string) {
  // A limiter that fails must not take the feature down with it.
  const { success } = await env[limiter].limit({ key }).catch((error: unknown) => {
    logError("rate_limit_failed", error);
    return { success: true };
  });
  if (success) return null;
  return Response.json(
    { error: "Too many attempts. Try again in a minute." },
    { headers: { "Retry-After": "60" }, status: 429 },
  );
}

export const limitSignIn = (request: Request) =>
  limitRequest("AUTH_LIMIT", request.headers.get("cf-connecting-ip") ?? "unknown");
