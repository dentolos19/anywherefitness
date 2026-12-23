import { Database, type SQLQueryBindings } from "bun:sqlite";
import { mock } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";

/** Implements the parts of a D1 database that Drizzle uses, on an in-memory SQLite database. */
function createDatabase() {
  const sqlite = new Database(":memory:");
  sqlite.run("PRAGMA foreign_keys = ON");
  for (const file of readdirSync("migrations").sort()) sqlite.run(readFileSync(`migrations/${file}`, "utf8"));

  const prepare = (sql: string, params: SQLQueryBindings[] = []) => ({
    all: async () => ({ results: sqlite.query(sql).all(...params) }),
    bind: (...values: SQLQueryBindings[]) => prepare(sql, values),
    raw: async () => sqlite.query(sql).values(...params),
    run: async () => ({ results: sqlite.query(sql).all(...params) }),
  });
  return {
    batch: async (statements: ReturnType<typeof prepare>[]) => {
      const results = [];
      for (const statement of statements) results.push(await statement.all());
      return results;
    },
    prepare: (sql: string) => prepare(sql),
    sqlite,
  };
}

const files = new Map<string, Blob>();

/** The Worker's bindings. `limiter` decides what both rate limits answer and records the keys they saw. */
export const limiter = { answer: async () => ({ success: true }), keys: [] as string[] };
const limit = async ({ key }: { key: string }) => {
  limiter.keys.push(key);
  return limiter.answer();
};
export const env = {
  AUTH_LIMIT: { limit },
  BUCKET: {
    delete: async (key: string) => void files.delete(key),
    get: async (key: string) => {
      const file = files.get(key);
      return file && { body: file.stream(), httpEtag: '"etag"', size: file.size, writeHttpMetadata: () => {} };
    },
    put: async (key: string, file: Blob) => void files.set(key, file),
  },
  DATABASE: createDatabase(),
  UPLOAD_LIMIT: { limit },
  files,
};
mock.module("cloudflare:workers", () => ({ env }));

/** Clears every table, file, and recorded key, so each test starts alone. */
export function resetWorker() {
  for (const table of ["users", "assets"]) env.DATABASE.sqlite.run(`DELETE FROM ${table}`);
  files.clear();
  limiter.keys.length = 0;
  limiter.answer = async () => ({ success: true });
}

type Handler = (context: { params: Record<string, string>; request: Request }) => Promise<Response>;
type Options = { body?: BodyInit; cookie?: string; headers?: Record<string, string>; json?: unknown };

/** Calls a server route's handler, such as `call("POST", "auth/login", { json })`. */
export async function call(method: string, path: string, options: Options = {}, params: Record<string, string> = {}) {
  const { Route } = await import(`../src/routes/api/${path}`);
  const headers = new Headers(options.headers);
  if (options.cookie) headers.set("Cookie", options.cookie);
  if (options.json !== undefined) headers.set("Content-Type", "application/json");
  const body = options.json === undefined ? options.body : JSON.stringify(options.json);
  const request = new Request(`https://example.com/api/${path}`, { body, headers, method });
  return (Route.options.server.handlers as Record<string, Handler>)[method]({ params, request });
}

/** Registers an account and returns its session cookie and record. */
export async function signUp(username: string) {
  const json = { email: `${username}@example.com`, name: username, password: "password", username };
  const response = await call("POST", "auth/register", { json });
  const cookie = response.headers.get("Set-Cookie")?.split(";")[0] ?? "";
  return { cookie, user: (await response.json()) as { email: string; id: string } };
}
