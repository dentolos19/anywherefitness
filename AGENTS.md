# Agent Instructions

Anywhere Fitness is a health and fitness community app with a social feed, advertisements, and workout tracking. It was built for Code Overflow 2023 and runs as a Cloudflare Worker with D1 and R2.

## Commands

- `just setup`: Install dependencies.
- `just install`: Install dependencies from the frozen lockfile.
- `just start`: Run the app with a local D1 database and R2 bucket through `alchemy dev` on port 3000.
- `just generate`: Generate a migration from the schema with drizzle-kit and move it into `migrations/`. Pass `--name <change>`.
- `just check`: Lint, format, and type check with Bun.
- `just test`: Run the Bun tests in `tests/`.
- `just secure`: Scan for leaked secrets, vulnerable dependencies, unsafe workflows, and risky code. See [Security Checks](docs/guides/security-checks.md).
- `just plan`: Preview what `just deploy` would create, adopt, or change.
- `just drift`: Check the production stage for drift without repairing it.
- `just deploy`: Create or update every resource, apply migrations, and deploy with Alchemy. Set `environment=<name>` to deploy another stage.
- `just destroy`: Delete every resource of a stage. Refuses to run without an explicit `environment`.

## Stack

TanStack Start on Cloudflare Workers with D1 and R2, deployed with Alchemy, with React 19, MUI, Drizzle ORM, MapLibre GL with OpenFreeMap tiles, and Bun.

## Rules

- Keep MUI instead of migrating to shadcn/ui. See [0005](docs/decisions/0005-tanstack-start.md).
- Import from `src/` with the `#/` alias, such as `#/lib/database`.
- Declare Worker bindings in [`alchemy.run.ts`](alchemy.run.ts). The app has no secrets and no Infisical project; record where a new secret lives in a decision before adding one. See [0003](docs/decisions/0003-alchemy.md).
- Define the database schema in [`src/lib/database/schema.ts`](src/lib/database/schema.ts) and generate migrations into `migrations/` with `just generate`. Keep `migrations/` a flat directory of SQL files, with drizzle-kit's journal in `drizzle/meta`, and stay on Drizzle 0.45. See [Local Development](docs/guides/development.md#database).

## Documentation

- [Product Specifications](PRODUCT.md)
- [Design System](DESIGN.md)
- [Documentation Guidelines](docs/README.md)
- [Local Development](docs/guides/development.md)
- [Deployment](docs/guides/deployment.md)
- [Security Checks](docs/guides/security-checks.md)
