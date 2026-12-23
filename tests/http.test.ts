import { expect, spyOn, test } from "bun:test";

import { DrizzleQueryError } from "drizzle-orm";

import { logError, preflight, rejectMethod, secureResponse } from "#/lib/http.server";

const request = (path: string, method = "GET", headers: Record<string, string> = {}) =>
  new Request(`https://example.com${path}`, { headers, method });

test("adds the security headers and keeps a policy the route already set", async () => {
  const response = secureResponse(
    new Response("Missing", { headers: { "Content-Security-Policy": "sandbox" }, status: 404 }),
  );
  expect(response.status).toBe(404);
  expect(await response.text()).toBe("Missing");
  expect(response.headers.get("Content-Security-Policy")).toBe("sandbox");
  expect(response.headers.get("X-Content-Type-Options")).toBe("nosniff");
  expect(response.headers.get("Strict-Transport-Security")).toBe("max-age=31536000");
});

test("static assets send the same headers as the Worker", async () => {
  const [, block] = (await Bun.file("public/_headers").text()).split(/^\/\*\n/m);
  const headers = block
    .split("\n\n")[0]
    .split("\n")
    .map((line) => line.trim().split(/:\s(.*)/));
  const { "cache-control": _, ...expected } = Object.fromEntries(secureResponse(new Response()).headers);
  expect(Object.fromEntries(headers.map(([name, value]) => [name.toLowerCase(), value]))).toEqual(expected);
});

test("responses are not stored unless their route says so", () => {
  expect(secureResponse(new Response("")).headers.get("Cache-Control")).toBe("private, no-store");
  const cached = new Response("", { headers: { "Cache-Control": "private, max-age=3600" } });
  expect(secureResponse(cached).headers.get("Cache-Control")).toBe("private, max-age=3600");
});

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

  const reject = rejectMethod("GET", "OPTIONS");
  expect(reject({ request: request("/api/posts", "PUT") }).status).toBe(405);
  const options = reject({ request: request("/api/posts", "OPTIONS") });
  expect(options.status).toBe(204);
  expect(options.headers.get("Allow")).toBe("GET, OPTIONS");
});

test("another site cannot write with a visitor's session", () => {
  const status = (headers: Record<string, string>, method = "POST") =>
    preflight(request("/api/auth/login", method, headers))?.status;
  expect(status({ "Sec-Fetch-Site": "cross-site" })).toBe(403);
  expect(status({ "Sec-Fetch-Site": "same-site" })).toBe(403);
  expect(status({ Origin: "https://evil.example" })).toBe(403);
  expect(status({ Origin: "null" })).toBe(403);
  expect(status({ "Sec-Fetch-Site": "same-origin" })).toBeUndefined();
  expect(status({ Origin: "https://example.com" })).toBeUndefined();
  expect(status({})).toBeUndefined();
  expect(status({ "Sec-Fetch-Site": "cross-site" }, "GET")).toBeUndefined();
});

test("a failed query is logged without its parameters", () => {
  const log = spyOn(console, "error").mockImplementation(() => {});
  logError("sign_up_failed", new DrizzleQueryError("select ?", ["casey@example.com"], new Error("D1_ERROR: busy")));
  logError("sign_up_failed", new DrizzleQueryError("select ?", ["casey@example.com"]));
  const lines = log.mock.calls.map(([line]) => line as string);
  log.mockRestore();
  expect(JSON.parse(lines[0])).toEqual({ event: "sign_up_failed", message: "D1_ERROR: busy", name: "Error" });
  expect(lines.join()).not.toContain("casey@example.com");
});
