import { expect, test } from "bun:test";

import { preflight, rejectMethod, withoutStorage } from "#/lib/http.server";

const request = (path: string, method = "GET") => new Request(`https://example.com${path}`, { method });

test("a trailing slash redirects permanently on the same origin", () => {
  for (const [path, location] of [
    ["/about/", "https://example.com/about"],
    ["/track/gym/?a=1", "https://example.com/track/gym?a=1"],
    ["//evil.example/", "https://example.com//evil.example"],
  ]) {
    const response = preflight(request(path));
    expect(response?.status).toBe(308);
    expect(response?.headers.get("Location")).toBe(location);
  }
  expect(preflight(request("/"))).toBeUndefined();
  expect(preflight(request("/about"))).toBeUndefined();
});

test("pages only answer reads, and API routes list the methods they allow", () => {
  expect(preflight(request("/about", "POST"))?.status).toBe(405);
  expect(preflight(request("/api/posts", "POST"))).toBeUndefined();

  const reject = rejectMethod("GET", "OPTIONS");
  expect(reject({ request: request("/api/posts", "PUT") }).status).toBe(405);
  const options = reject({ request: request("/api/posts", "OPTIONS") });
  expect(options.status).toBe(204);
  expect(options.headers.get("Allow")).toBe("GET, OPTIONS");
});

test("responses are not stored unless their route says so", () => {
  expect(withoutStorage(new Response("")).headers.get("Cache-Control")).toBe("private, no-store");
  const cached = new Response("", { headers: { "Cache-Control": "private, max-age=3600" } });
  expect(withoutStorage(cached).headers.get("Cache-Control")).toBe("private, max-age=3600");
});
