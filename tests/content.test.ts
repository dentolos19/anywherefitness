import { beforeEach, expect, test } from "bun:test";

import { call, env, limiter, resetWorker, signUp } from "./worker";

beforeEach(resetWorker);

const createForm = (fields: Record<string, File | string>) => {
  const form = new FormData();
  for (const [name, value] of Object.entries(fields)) form.set(name, value);
  return form;
};
const image = () => new File(["<svg onload='alert(1)'/>"], "cover.svg", { type: "image/svg+xml" });

test("post and advertisement responses exclude author email", async () => {
  const { cookie, user } = await signUp("casey");
  const responses = [
    await call("POST", "posts/index", { body: createForm({ message: "Hello" }), cookie }),
    await call("GET", "posts/index", { cookie }),
    await call("POST", "advertisements/index", { cookie, json: { description: "Description", title: "Title" } }),
    await call("GET", "advertisements/index", { cookie }),
  ];
  for (const response of responses) {
    expect(response.ok).toBe(true);
    const text = await response.text();
    expect(text).toContain(user.id);
    expect(text).not.toContain(user.email);
  }
});

test("uploaded files cannot execute as same-origin documents", async () => {
  const { cookie } = await signUp("casey");
  const post = await call("POST", "posts/index", { body: createForm({ cover: image(), message: "Hello" }), cookie });
  const { cover } = (await post.json()) as { cover: string };
  const response = await call("GET", "files/$", { cookie }, { _splat: cover });
  expect(response.status).toBe(200);
  expect(response.headers.get("Content-Type")).toBe("image/svg+xml");
  expect(response.headers.get("Content-Security-Policy")).toBe("sandbox");
  expect(response.headers.get("X-Content-Type-Options")).toBe("nosniff");
  expect((await call("GET", "files/$", {}, { _splat: cover })).status).toBe(401);
});

test("only the author can delete a post or advertisement, and a post takes its cover with it", async () => {
  const author = await signUp("casey");
  const other = await signUp("robin");
  const post = await call("POST", "posts/index", {
    body: createForm({ cover: image(), message: "Hello" }),
    cookie: author.cookie,
  });
  const advertisement = await call("POST", "advertisements/index", {
    cookie: author.cookie,
    json: { description: "Description", title: "Title" },
  });
  const records = [
    ["posts/$id", (await post.json()) as { id: string }],
    ["advertisements/$id", (await advertisement.json()) as { id: string }],
  ] as const;
  for (const [path, { id }] of records) {
    expect((await call("DELETE", path, {}, { id })).status).toBe(401);
    expect((await call("DELETE", path, { cookie: other.cookie }, { id })).status).toBe(404);
  }
  expect(env.files.size).toBe(1);
  for (const [path, { id }] of records)
    expect((await call("DELETE", path, { cookie: author.cookie }, { id })).status).toBe(204);
  expect(env.files.size).toBe(0);
});

test("malformed, oversized, and unlimited writes are rejected", async () => {
  const { cookie, user } = await signUp("casey");
  const long = "a".repeat(5001);
  const statuses = [
    await call("POST", "posts/index", { body: "not a form", cookie }),
    await call("PATCH", "users/me", { body: "not a form", cookie }),
    await call("POST", "advertisements/index", { body: "null", cookie }),
    await call("POST", "posts/index", { body: createForm({ message: long }), cookie }),
    await call("POST", "advertisements/index", { cookie, json: { description: long, title: "Title" } }),
    await call("PATCH", "users/me", { body: createForm({ name: long }), cookie }),
  ].map((response) => response.status);
  expect(statuses).toEqual([400, 400, 400, 400, 400, 400]);

  const headers = { "Content-Length": String(60 * 1024 * 1024) };
  expect((await call("POST", "posts/index", { body: "", cookie, headers })).status).toBe(413);

  limiter.keys.length = 0;
  limiter.answer = async () => ({ success: false });
  expect((await call("POST", "posts/index", { body: createForm({ message: "Hello" }), cookie })).status).toBe(429);
  expect((await call("PATCH", "users/me", { body: createForm({ name: "Casey" }), cookie })).status).toBe(429);
  expect(limiter.keys).toEqual([user.id, user.id]);
});

test("a profile accepts only goals and workouts the app can show", async () => {
  const { cookie, user } = await signUp("casey");
  const { id } = env.DATABASE.sqlite.query("SELECT id FROM profiles WHERE user_id = ?").get(user.id) as { id: string };
  const update = async (changes: unknown) =>
    (await call("PATCH", "profile", { cookie, json: { ...(changes as object), id } })).status;

  for (const changes of [
    { goals: "text" },
    { goals: [null] },
    { goals: [{ title: 1 }] },
    { goals: Array(501).fill({ title: "Run" }) },
    { settings: [] },
    { workouts: [{ name: "Squat", notes: {} }] },
  ])
    expect(await update(changes)).toBe(400);
  expect(await update({ goals: [{ description: "x".repeat(300_000), title: "Run" }] })).toBe(413);
  expect(await update({ goals: [{ title: "Run" }], workouts: [{ name: "Squat", reps: null, sets: 3 }] })).toBe(200);

  const other = await signUp("robin");
  expect((await call("PATCH", "profile", { cookie: other.cookie, json: { goals: [], id } })).status).toBe(404);
});
