# Agent Instructions

Anywhere Fitness is a health and fitness community app with a social feed, advertisements, and workout tracking. It was built for Code Overflow 2023 and runs as a Cloudflare Worker with D1 and R2.

## Commands

- `just check`: Lint, format, and type check with Bun. It can rewrite files.
- `just test`: Run every test against an in-memory SQLite database. It needs no services.
- `bun test tests/<topic>.test.ts`: Run one test file.
- `just generate --name <change>`: Generate a migration from the schema and move it into `migrations/`.
- `just secure`: Scan for leaked secrets, vulnerable dependencies, unsafe workflows, and risky code. It needs Docker and uv.
- `just drift`: Report changes made outside Alchemy to the production resources. Never repairs.
- `just destroy`: Delete every resource of a stage. Refuses to run without an explicit `environment`.

## Rules

- Keep MUI instead of migrating to shadcn/ui. See [0005](docs/decisions/0005-tanstack-start.md).
- Declare Worker bindings in [`alchemy.run.ts`](alchemy.run.ts). The app has no secrets and no Infisical project; record where a new secret lives in a decision before adding one. See [0003](docs/decisions/0003-alchemy.md).
- Define the database schema in [`src/lib/database/schema.ts`](src/lib/database/schema.ts) and generate migrations into `migrations/` with `just generate`. Keep `migrations/` a flat directory of SQL files, with drizzle-kit's journal in `drizzle/meta`, and stay on Drizzle 0.45. See [Local Development](docs/guides/development.md#database).
- Pushing to `main` deploys production. See [Deployment](docs/guides/deployment.md#automatic-deployment).

## Documentation

- [Product Specifications](PRODUCT.md)
- [Design System](DESIGN.md)
- [Documentation Guidelines](docs/README.md)
- [Local Development](docs/guides/development.md)
- [Deployment](docs/guides/deployment.md)
- [Security Checks](docs/guides/security-checks.md)
