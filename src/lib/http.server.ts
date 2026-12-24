import { isRecord } from "#/lib/validation.server";

const SECURITY_HEADERS = {
  "Content-Security-Policy": "frame-ancestors 'none'; base-uri 'self'; object-src 'none'",
  "Permissions-Policy": "camera=(), geolocation=(), microphone=(), payment=(), usb=()",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Strict-Transport-Security": "max-age=31536000",
  "X-Content-Type-Options": "nosniff",
};

const MAX_JSON_SIZE = 256 * 1024;

/** An error whose message is safe to show to the client. */
export class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

// Route-specific policies, such as sandboxed images, take precedence over the defaults.
export function secureResponse(response: Response) {
  if (response.status === 101) return response;
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) if (!headers.has(name)) headers.set(name, value);
  // Every page and API response depends on the session, so nothing may store one that does not say otherwise.
  if (!headers.has("Cache-Control")) headers.set("Cache-Control", "private, no-store");
  return new Response(response.body, { headers, status: response.status, statusText: response.statusText });
}

/** Answers the methods a server route does not handle, which would otherwise render the app's HTML. */
export function methodNotAllowed(...methods: string[]) {
  const headers = { Allow: [...methods, "OPTIONS"].join(", ") };
  return ({ request }: { request: Request }) =>
    new Response(null, { headers, status: request.method === "OPTIONS" ? 204 : 405 });
}

/** Browsers send at least one of these headers with every write, so a request without them carries no visitor's cookie. */
function isCrossOrigin(request: Request) {
  const site = request.headers.get("Sec-Fetch-Site");
  if (site) return site !== "same-origin";
  const origin = request.headers.get("Origin");
  return origin !== null && origin !== new URL(request.url).origin;
}

/**
 * Answers a request the router should not see: a trailing slash moves permanently, pages are read-only, and another
 * site cannot write with a visitor's session.
 */
export function preflight(request: Request) {
  const url = new URL(request.url);
  if (url.pathname.length > 1 && url.pathname.endsWith("/")) {
    url.pathname = url.pathname.replace(/\/+$/, "");
    return Response.redirect(url.href, 308);
  }
  if (["GET", "HEAD"].includes(request.method)) return;
  if (!url.pathname.startsWith("/api/"))
    return new Response("Method Not Allowed", { headers: { Allow: "GET, HEAD" }, status: 405 });
  if (request.method !== "OPTIONS" && isCrossOrigin(request))
    return Response.json({ error: "Requests from another site are not allowed." }, { status: 403 });
}

export async function readJson(request: Request) {
  const text = await request.text();
  if (text.length > MAX_JSON_SIZE) throw new HttpError(413, "The request is too large.");
  try {
    const data: unknown = JSON.parse(text);
    if (isRecord(data)) return data;
  } catch {
    // Reported below, without the parser's message, which quotes the body.
  }
  throw new HttpError(400, "The request body must be a JSON object.");
}

export async function readForm(request: Request, maxSize: number) {
  if (Number(request.headers.get("Content-Length")) > maxSize) throw new HttpError(413, "The request is too large.");
  return request.formData().catch(() => {
    throw new HttpError(400, "The request body must be a form.");
  });
}

/** Logs a failure without its message when that holds query parameters, such as an email or a password hash. */
export function logError(event: string, error: unknown) {
  const source = error instanceof Error && error.cause instanceof Error ? error.cause : error;
  const message = source instanceof Error && !source.message.startsWith("Failed query") ? source.message : undefined;
  console.error(JSON.stringify({ event, message, name: source instanceof Error ? source.name : typeof source }));
}

export function errorResponse(event: string, error: unknown, message = "An unexpected server error occurred.") {
  if (error instanceof HttpError) return Response.json({ error: error.message }, { status: error.status });
  logError(event, error);
  return Response.json({ error: message }, { status: 500 });
}
