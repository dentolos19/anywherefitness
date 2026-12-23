import { beforeEach, expect, mock, test } from "bun:test";

import { loadHandlers } from "./server-route";

let allowed = true;
let hashes = 0;
const keys: string[] = [];

mock.module("#/lib/database/server", () => ({
  getDatabase: () => ({ select: () => ({ from: () => ({ where: () => ({ limit: async () => [] }) }) }) }),
  getRateLimit: () => ({
    limit: async ({ key }: { key: string }) => {
      keys.push(key);
      return { success: allowed };
    },
  }),
}));
mock.module("#/lib/database/auth", () => ({
  createSession: async () => "",
  hashPassword: async () => {
    hashes++;
    return "hash";
  },
  verifyPassword: async () => {
    hashes++;
    return false;
  },
}));

const login = await loadHandlers("api/auth/login");
const register = await loadHandlers("api/auth/register");

const post = (path: string, body: unknown, headers: Record<string, string> = {}) =>
  new Request(`https://example.com/api/auth/${path}`, {
    body: JSON.stringify(body),
    headers: { "Content-Type": "application/json", ...headers },
    method: "POST",
  });

beforeEach(() => {
  allowed = true;
  hashes = 0;
  keys.length = 0;
});

test("login and register return 429 before hashing a password when over the limit", async () => {
  allowed = false;
  const responses = await Promise.all([
    login("POST", post("login", { password: "password", username: "user" })),
    register(
      "POST",
      post("register", { email: "user@example.com", name: "User", password: "password", username: "user" }),
    ),
  ]);
  for (const response of responses) expect(response.status).toBe(429);
  expect(hashes).toBe(0);
});

test("login and register are limited by the client IP", async () => {
  await login("POST", post("login", { password: "password", username: "user" }, { "cf-connecting-ip": "203.0.113.7" }));
  await login("POST", post("login", { password: "password", username: "user" }));
  expect(keys).toEqual(["203.0.113.7", "unknown"]);
});

test("requests under the limit reach the password check", async () => {
  const response = await login("POST", post("login", { password: "password", username: "user" }));
  expect(response.status).toBe(401);
});
