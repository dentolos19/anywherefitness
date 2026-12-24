# Local Development

`just start` runs the Worker, D1, and R2 on this machine and creates nothing in Cloudflare. It needs no credentials. Delete `.alchemy/` to start again with an empty database and bucket.

`src/routeTree.gen.ts` is written by the running server. `bun x tsr generate` writes it without one.

## Database

- After changing [`schema.ts`](../../src/lib/database/schema.ts), run `just generate --name <change>`. The migration applies on the next `just start` or deployment. Never edit or rename one that has been deployed, because Alchemy tracks them by file name.
- Keep `migrations/` a flat directory of SQL files. Alchemy refuses one that holds drizzle-kit's journal, so the journal stays in `drizzle/meta`. The folder layout of Drizzle v1 does not match the applied migrations. See [0003](../decisions/0003-alchemy.md#migrations).
- Tests run against an in-memory SQLite database with every migration applied.
