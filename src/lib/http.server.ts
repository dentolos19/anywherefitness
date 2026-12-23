/** Answers the methods a server route does not handle, which would otherwise render the app's HTML. */
export function rejectMethod(...allowed: string[]) {
  const headers = { Allow: allowed.join(", ") };
  return ({ request }: { request: Request }) =>
    new Response(null, { headers, status: request.method === "OPTIONS" ? 204 : 405 });
}

/** Answers a request the router should not see: a trailing slash moves permanently, and pages are read-only. */
export function preflight(request: Request) {
  const url = new URL(request.url);
  if (url.pathname.length > 1 && url.pathname.endsWith("/")) {
    url.pathname = url.pathname.replace(/\/+$/, "");
    return Response.redirect(url.href, 308);
  }
  if (!url.pathname.startsWith("/api/") && request.method !== "GET" && request.method !== "HEAD")
    return new Response("Method Not Allowed", { headers: { Allow: "GET, HEAD" }, status: 405 });
}

/** Every page and API response depends on the session, so nothing may store one that does not say otherwise. */
export function withoutStorage(response: Response) {
  if (response.headers.has("Cache-Control")) return response;
  const headers = new Headers(response.headers);
  headers.set("Cache-Control", "private, no-store");
  return new Response(response.body, { headers, status: response.status, statusText: response.statusText });
}
