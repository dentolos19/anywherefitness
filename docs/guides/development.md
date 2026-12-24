# Local Development

`just start` runs the Worker, D1, and R2 on this machine and creates nothing in Cloudflare. It needs no credentials. Delete `.alchemy/` to start again with an empty database and bucket.

`src/routeTree.gen.ts` is written by the running server. `bun x tsr generate` writes it without one.

## Database

- After changing [`schema.ts`](../../src/lib/database/schema.ts), run `bun x drizzle-kit generate --name <change>`. The migration applies on the next `just start` or deployment. Never edit one that has been deployed.
- Declare a unique column as a named `uniqueIndex`, not with `.unique()`, which would rebuild the table. See [0008](../decisions/0008-drizzle-v1.md).
- Tests run against an in-memory SQLite database with every migration applied.
