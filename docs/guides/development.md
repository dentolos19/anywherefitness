# Local Development

This guide covers what goes beyond the [README Setup](../../README.md#setup): the local stage, the database, and checks. Product behavior is in [`PRODUCT.md`](../../PRODUCT.md).

## Local Stage

- `just start` runs `alchemy dev` from [`alchemy.run.ts`](../../alchemy.run.ts) on port 3000. The Worker, D1, and R2 run on this machine, and the stage's state stays in `.alchemy/`. Nothing is created in Cloudflare, and no credentials are needed.
- The local stage is named after the user, such as `dev_dennise`. Pending migrations are applied when it starts.
- Delete `.alchemy/` to start again with an empty database and bucket.

## Database

- Define tables in [`src/lib/database/schema.ts`](../../src/lib/database/schema.ts), then run `just generate --name <change>`. drizzle-kit keeps its journal and snapshots in `drizzle/meta`, and [`scripts/generate.ts`](../../scripts/generate.ts) moves the new SQL file into `migrations/`, which Alchemy applies on the next `just start` or `just deploy`. Never edit or rename a migration that has been deployed. See [ADR 0003](../decisions/0003-alchemy.md#migrations).
- [`src/lib/database/index.ts`](../../src/lib/database/index.ts) returns a Drizzle client for `env.DATABASE` and the `env.BUCKET` bucket that stores uploads.

## Bindings

Bindings are declared on the Worker's `env` in `alchemy.run.ts` and read with `import { env } from "cloudflare:workers"`. [`src/worker-env.ts`](../../src/worker-env.ts) types `env` from the stack, so there is no generated types file.

## Checks

- `just check` runs lint fixes, formatting, and type checks with Bun. It can rewrite files.
- `just test` runs the suites in `tests/*.test.ts`, which call the API routes against an in-memory SQLite database with the real migrations, so they need no services. [`tests/helpers/worker.ts`](../../tests/helpers/worker.ts) holds the bindings.
- `just secure` runs the [security checks](security-checks.md).
- The [Quality Gate](../../.github/workflows/test.yml) runs `just check` and `just test` on pull requests and before every deployment.
