# 0005. TanStack Start

- Status: Accepted
- Date: 2026-12-23

## Context

[0001](0001-vinext-and-mui-stack.md) kept the Next.js App Router code running on Vinext. Every other app now uses TanStack Start on `Website.Vite`, so this one needed its own configuration, patches, and knowledge. The app is small, has no server actions, and uses Next.js only for routing, metadata, fonts, and route handlers.

## Decision

Move to TanStack Start and keep everything a visitor or the database can see: page and API URLs, status codes, the session cookie, metadata, and the look. MUI stays, since replacing it would change every component.

- **Routes**: Pages are file routes in `src/routes/`, and route handlers became server routes in `src/routes/api/`. There are no server functions.
- **Server Entry**: [`src/server.ts`](../../src/server.ts) keeps three behaviors Vinext supplied: a 308 for a trailing slash, 405 for a write to a page, and `Cache-Control: private, no-store` by default.
- **Styles**: Emotion writes into an `mui` CSS layer above Tailwind's, as the MUI App Router cache provider did. Roboto comes from `@fontsource-variable/roboto` instead of `next/font`.
- **Assets**: Hashed build files go to `/_build/`, which `public/_headers` caches for a year. `public/assets/` keeps its URLs and default caching.
- **Worker**: `Website.Vinext` and `Website.Vite` build the same `Worker("App")`, so the logical ID and name stay and the deploy updates the Worker in place.

### KV Namespace

`Website.Vinext` also created a KV namespace, `AppIsrCache`, for its page cache. Production's state protects it, so a plan that drops it fails before anything is applied. The stack declares it without `protect` and binds it to nothing. The first deploy releases it, and removing the declaration afterwards deletes it. It holds only cache entries.

### Drizzle

Drizzle stays on 0.45. Drizzle 1.0 writes one folder per migration, and Alchemy reads a migrations directory as either flat files or folders. A local test with both applied migrations and one new folder failed with `RewrittenMigrationHistoryError`, because Alchemy then ignores the flat files. Moving the applied files into folders would rename them. A flat file named `<timestamp>_<name>.sql` was applied after them, so a later upgrade can flatten Drizzle 1.0's output in `scripts/generate.ts`.

## Consequences

- `src/routeTree.gen.ts` is generated and ignored; `just install` writes it.
- Old `/_next/static/` URLs stop working once the new Worker is live. Only pages already open use them.
- The release needs a second deploy to delete the KV namespace.
