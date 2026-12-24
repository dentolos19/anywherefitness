# Agent Instructions

Anywhere Fitness is a health and fitness community app with a social feed, advertisements, and workout tracking. It was built for Code Overflow 2023 and runs as a Cloudflare Worker with D1 and R2.

## Commands

- `just generate --name <change>`: Generates a migration. Do not call drizzle-kit directly, because Alchemy refuses its folder layout.
- `just check`: Lints, formats, and type checks. It can rewrite files.
- `just test`: Runs every test. It needs no services.
- `bun test tests/<topic>.test.ts`: Runs one test file.
- `just secure`: Runs the [security checks](docs/guides/security-checks.md). It needs Docker and uv.

## Rules

- Pushing to `main` deploys production.
- Keep MUI instead of migrating to shadcn/ui. See [0005](docs/decisions/0005-tanstack-start.md).
- Follow the migration rules in [Local Development](docs/guides/development.md#database) when changing the database, and stay on Drizzle 0.45.
- Rate limiter `namespaceId`s are shared by every Worker in the Cloudflare account. Anywhere Fitness uses the 1300s.

## Documentation

- [Product Specifications](PRODUCT.md)
- [Design System](DESIGN.md)
- [Documentation Guidelines](docs/README.md)
- [Local Development](docs/guides/development.md)
- [Deployment](docs/guides/deployment.md)
- [Security Checks](docs/guides/security-checks.md)
