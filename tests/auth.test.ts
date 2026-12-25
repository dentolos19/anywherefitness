import { beforeEach, expect, spyOn, test } from "bun:test";

import { call, env, limiter, resetWorker, signUp } from "./helpers/worker";

const account = { email: "casey@example.com", name: "Casey", password: "password", username: "casey" };
const credentials = { identifier: account.email, password: account.password };

beforeEach(resetWorker);

test("login and register return 429 before hashing a password when over the limit", async () => {
  limiter.answer = async () => ({ success: false });
  const hash = spyOn(crypto.subtle, "deriveBits");
  for (const path of ["auth/login", "auth/register"])
    expect((await call("POST", path, { json: account })).status).toBe(429);
  expect(hash).not.toHaveBeenCalled();
  hash.mockRestore();
});

test("login and register are limited by the client IP", async () => {
  await call("POST", "auth/login", { headers: { "cf-connecting-ip": "203.0.113.7" }, json: credentials });
  await call("POST", "auth/register", { json: account });
  expect(limiter.keys).toEqual(["203.0.113.7", "unknown"]);
});

test("a failing limiter lets the request continue", async () => {
  limiter.answer = async () => {
    throw new Error("Unavailable");
  };
  const log = spyOn(console, "error").mockImplementation(() => {});
  expect((await call("POST", "auth/login", { json: credentials })).status).toBe(401);
  expect(JSON.parse(log.mock.calls[0][0]).event).toBe("rate_limit_failed");
  log.mockRestore();
});

test("an account can register once, sign in, and sign out", async () => {
  expect((await call("POST", "auth/register", { json: account })).status).toBe(201);
  expect((await call("POST", "auth/register", { json: account })).status).toBe(409);
  expect((await call("POST", "auth/login", { json: { ...credentials, password: "wrong" } })).status).toBe(401);

  const response = await call("POST", "auth/login", { json: { ...credentials, identifier: " Casey@Example.com " } });
  expect(response.status).toBe(200);
  const setCookie = response.headers.get("Set-Cookie") ?? "";
  expect(setCookie).toMatch(
    /^anywherefitness\.session=[\w-]{43}; HttpOnly; Max-Age=2592000; Path=\/; SameSite=Lax; Secure$/,
  );
  const cookie = setCookie.split(";")[0];
  expect((await call("GET", "auth/session", { cookie })).status).toBe(200);
  expect((await call("DELETE", "auth/session", { cookie })).status).toBe(204);
  expect((await call("GET", "auth/session", { cookie })).status).toBe(401);
});

test("signing in hashes a password for an unknown account too, so its speed does not reveal who has an account", async () => {
  await signUp("casey");
  const hash = spyOn(crypto.subtle, "deriveBits");
  const attempt = async (identifier: string) => {
    hash.mockClear();
    const response = await call("POST", "auth/login", { json: { identifier, password: "wrong-password" } });
    return { calls: hash.mock.calls.map(([algorithm]) => algorithm), response };
  };
  const [known, unknown] = [await attempt(account.email), await attempt("nobody@example.com")];
  hash.mockRestore();
  expect(unknown.response.status).toBe(401);
  expect(await unknown.response.json()).toEqual(await known.response.json());
  expect(unknown.calls).toHaveLength(1);
  expect(unknown.calls[0]).toMatchObject({ iterations: 100_000, name: "PBKDF2" });
  expect(unknown.calls[0]).toMatchObject({ iterations: (known.calls[0] as { iterations: number }).iterations });
});

test("signing in accepts a username too", async () => {
  await signUp("casey");
  expect((await call("POST", "auth/login", { json: { ...credentials, identifier: " Casey " } })).status).toBe(200);
});

test("a malformed body is a client error", async () => {
  for (const path of ["auth/login", "auth/register"])
    for (const body of ["{", "null", "[]", '"text"']) expect((await call("POST", path, { body })).status).toBe(400);
});

test("registration rejects an invalid email, a username with an @ sign, and oversized fields", async () => {
  for (const change of [
    { email: "casey" },
    { username: "alex@example.com" },
    { name: "a".repeat(101) },
    { username: "a".repeat(51) },
  ])
    expect((await call("POST", "auth/register", { json: { ...account, ...change } })).status).toBe(400);
});

test("signing in deletes the account's expired sessions and no others", async () => {
  await signUp("casey");
  await signUp("robin");
  env.DATABASE.sqlite.run("UPDATE sessions SET expires_at = 1");
  await signUp("alex");
  expect((await call("POST", "auth/login", { json: credentials })).status).toBe(200);
  const sessions = env.DATABASE.sqlite
    .query(
      "SELECT username, expires_at = 1 AS expired FROM sessions JOIN users ON users.id = user_id ORDER BY username",
    )
    .all();
  expect(sessions).toEqual([
    { expired: 0, username: "alex" },
    { expired: 0, username: "casey" },
    { expired: 1, username: "robin" },
  ]);
});
