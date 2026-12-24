import { beforeEach, expect, test } from "bun:test";

import { call, env, limiter, resetWorker, signUp } from "./helpers/worker";

beforeEach(resetWorker);

const createForm = (fields: Record<string, File | string>) => {
  const form = new FormData();
  for (const [name, value] of Object.entries(fields)) form.set(name, value);
  return form;
};
const photo = await Bun.file("tests/fixtures/photo.jpg").bytes();
const image = () => new File([photo], "cover.jpg", { type: "image/jpeg" });
const svg = "<svg onload='alert(1)'/>";

/** Stores a file the way the app did before it checked and cleaned uploads. */
async function storeOldFile(id: string, data: BlobPart, type: string) {
  await env.BUCKET.put(id, data);
  env.DATABASE.sqlite.run(
    "INSERT INTO assets (created_at, updated_at, hash, id, name, size, type) VALUES ('', '', '', ?, '', 0, ?)",
    [id, type],
  );
}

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
  await storeOldFile("old", svg, "image/svg+xml");
  const response = await call("GET", "files/$", { cookie }, { _splat: "old" });
  expect(response.status).toBe(200);
  expect(response.headers.get("Content-Type")).toBe("image/svg+xml");
  // `sandbox` without `allow-scripts` or `allow-same-origin` keeps scripts off and the site's origin out of reach.
  const policy = response.headers.get("Content-Security-Policy")?.split("; ");
  expect(policy).toContain("sandbox");
  expect(policy).toContain("default-src 'none'");
  expect(response.headers.get("Content-Disposition")).toBe("attachment");
  expect(await response.text()).toBe(svg);
  expect(response.headers.get("X-Content-Type-Options")).toBe("nosniff");
  expect((await call("GET", "files/$", {}, { _splat: "old" })).status).toBe(401);
  expect((await call("GET", "files/$", { cookie }, { _splat: "missing" })).status).toBe(404);
});

test("a file stored before uploads were checked keeps its image type and never becomes a page", async () => {
  const { cookie } = await signUp("casey");
  const cases = [
    ["image/avif", "image/avif", "inline"],
    ["image/heic", "image/heic", "inline"],
    ["IMAGE/SVG+XML; charset=utf-8", "image/svg+xml", "attachment"],
    ["text/html", "application/octet-stream", "attachment"],
    ["application/xhtml+xml", "application/octet-stream", "attachment"],
    ["", "application/octet-stream", "attachment"],
  ];
  for (const [index, [stored, type, disposition]] of cases.entries()) {
    await storeOldFile(String(index), svg, stored);
    const { headers } = await call("GET", "files/$", { cookie }, { _splat: String(index) });
    expect(headers.get("Content-Type")).toBe(type);
    expect(headers.get("Content-Disposition")).toBe(disposition);
    expect(headers.get("Content-Security-Policy")).toContain("sandbox");
  }
});

test("nobody receives the location or camera details inside someone's photo", async () => {
  const { cookie } = await signUp("casey");
  const reader = await signUp("robin");
  const download = async (id: string) => {
    const response = await call("GET", "files/$", { cookie: reader.cookie }, { _splat: id });
    expect(response.headers.get("Content-Type")).toBe("image/jpeg");
    const bytes = Buffer.from(await response.arrayBuffer());
    expect(response.headers.get("Content-Length")).toBe(String(bytes.length));
    return bytes.toString("latin1");
  };
  expect(Buffer.from(photo).toString("latin1")).toContain("PhoneMaker");

  const post = await call("POST", "posts/index", { body: createForm({ cover: image(), message: "Hello" }), cookie });
  const { cover } = (await post.json()) as { cover: string };
  const stored = await env.files.get(cover)?.data.text();
  expect(stored).not.toContain("PhoneMaker");
  expect(await download(cover)).not.toContain("PhoneMaker");

  const update = await call("PATCH", "users/me", { body: createForm({ avatar: image() }), cookie });
  expect(await download(((await update.json()) as { avatar: string }).avatar)).not.toContain("PhoneMaker");

  await storeOldFile("old", photo, "image/jpeg");
  expect(await download("old")).not.toContain("PhoneMaker");
});

test("an upload must be an image the app can clean, whatever type it claims", async () => {
  const { cookie } = await signUp("casey");
  for (const file of [
    new File([svg], "a.svg", { type: "image/svg+xml" }),
    new File([svg], "a.jpg", { type: "image/jpeg" }),
  ]) {
    const post = await call("POST", "posts/index", { body: createForm({ cover: file, message: "Hello" }), cookie });
    expect(post.status).toBe(400);
    expect((await call("PATCH", "users/me", { body: createForm({ avatar: file }), cookie })).status).toBe(400);
  }
  expect(env.files.size).toBe(0);
});

test("older posts and advertisements load page by page, without gaps or repeats", async () => {
  const { cookie, user } = await signUp("casey");
  const ids = Array.from({ length: 45 }, (_, index) => String(index).padStart(3, "0"));
  for (const [index, id] of ids.entries()) {
    // Several records share a time, so only their IDs tell them apart.
    const created = `2026-01-01T00:00:0${Math.floor(index / 10)}.000Z`;
    env.DATABASE.sqlite.run("INSERT INTO posts (author_id, created_at, id, message) VALUES (?, ?, ?, 'Hi')", [
      user.id,
      created,
      id,
    ]);
    env.DATABASE.sqlite.run(
      "INSERT INTO advertisements (author_id, created_at, description, id, title) VALUES (?, ?, 'Hi', ?, 'Hi')",
      [user.id, created, id],
    );
  }

  for (const path of ["posts/index", "advertisements/index"]) {
    const seen: string[] = [];
    const sizes: number[] = [];
    let query = "";
    for (let more = true; more;) {
      const response = await call("GET", path, { cookie, query });
      const page = (await response.json()) as { items: { created: string; id: string }[]; more: boolean };
      seen.push(...page.items.map(({ id }) => id));
      sizes.push(page.items.length);
      const last = page.items[page.items.length - 1];
      query = `?before=${encodeURIComponent(`${last.created},${last.id}`)}`;
      more = page.more;
    }
    expect(sizes).toEqual([20, 20, 5]);
    expect(seen).toEqual([...ids].reverse());
  }
});

test("a profile can only be read by its owner", async () => {
  const casey = await signUp("casey");
  const robin = await signUp("robin");
  const query = `?userId=${casey.user.id}`;
  expect((await call("GET", "profile", { query })).status).toBe(401);
  expect((await call("GET", "profile", { cookie: robin.cookie, query })).status).toBe(403);
  expect((await call("GET", "profile", { cookie: casey.cookie, query })).status).toBe(200);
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
  const json = { description: "Description", title: "Title" };
  expect((await call("POST", "advertisements/index", { cookie, json })).status).toBe(429);
  expect(limiter.keys).toEqual([user.id, user.id, user.id]);
});

test("a profile accepts only goals and workouts the app can show", async () => {
  const { cookie, user } = await signUp("casey");
  const { id } = env.DATABASE.sqlite.query("SELECT id FROM profiles WHERE user_id = ?").get(user.id) as { id: string };
  const update = async (changes: unknown) =>
    (await call("PATCH", "profile", { cookie, json: { ...(changes as object), id } })).status;

  for (const changes of [
    {},
    { goals: "text" },
    { goals: [null] },
    { goals: [{ title: 1 }] },
    { goals: [{ completed: true, title: "Run" }] },
    { goals: Array(501).fill({ title: "Run" }) },
    { settings: [] },
    { workouts: [{ name: "Squat", notes: {} }] },
    { workouts: [{ name: "Squat", sets: -1 }] },
    { workouts: [{ name: "Squat", reps: 1.5 }] },
  ])
    expect(await update(changes)).toBe(400);
  expect(await update({ goals: [{ description: "x".repeat(300_000), title: "Run" }] })).toBe(413);
  expect(
    await update({
      goals: [{ completed: "2026-12-23", title: "Run" }],
      workouts: [{ name: "Squat", reps: null, sets: 3 }],
    }),
  ).toBe(200);

  const other = await signUp("robin");
  expect((await call("PATCH", "profile", { cookie: other.cookie, json: { goals: [], id } })).status).toBe(404);
});
