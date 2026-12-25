# 0003. Deploy With Alchemy

- Status: Accepted
- Date: 2026-12-20
- Supersedes: The `cf` CLI in [0001](0001-vinext-and-mui-stack.md). Vinext and MUI stay.

## Context

Anywhere Fitness deployed with the beta `cf` CLI from `cloudflare.config.ts` and applied D1 migrations through a wrapper script before each upload. Space Tekong, Denizen, Pennywise, and Initiate, the user's other Cloudflare apps, deploy with Alchemy. The user asked on December 20, 2026 to align Anywhere Fitness with them, keep its data where it is, and keep Vinext and MUI. Since [0002](0002-maplibre-and-openfreemap.md), the app has no secrets.

## Decision

[`alchemy.run.ts`](../../alchemy.run.ts) declares every resource with Alchemy 2.0.0-beta.88, the version the other apps pin:

- **Worker**: `Website.Vinext` builds the app from [`src/server.ts`](../../src/server.ts) with its own Cloudflare Vite plugin, so `vite.config.ts` registers only `vinext()`. It adds `nodejs_compat` and the `VINEXT_KV_CACHE` namespace for Vinext's data cache. The Worker is new, `anywherefitness-app` in production and `anywherefitness-app-<stage>` elsewhere, like Space Tekong's `tekong-app`.
- **Data**: `D1.Database` bound as `DATABASE` with the migrations in `migrations/`, and `R2.Bucket` bound as `BUCKET`. The bucket declares Cloudflare's default rule that aborts incomplete multipart uploads after seven days, since Alchemy replaces a bucket's rules with the declared list.
- **Stages**: The `production` stage adopts the `anywherefitness` D1 database (`71228599-7b5f-459b-a912-c23207896d65`) and the `anywherefitness` bucket, keeping their data, and is served on `anywherefitness.dennise.me`. Other stages append their name, create their own database and bucket, and use `workers.dev`.
- **State**: Deployed state lives in the `anywherefitness-state` Worker, encrypted with `ALCHEMY_PASSWORD`; `alchemy dev` keeps its state on the machine.
- **Secrets**: There is no Infisical project, provider, or OIDC login, which deviates from the conventions. The app has no secrets, so the stack reads only the process environment, which holds the Cloudflare credentials and `ALCHEMY_PASSWORD`.

The workflow keeps the GitHub `Production` environment and its push trigger on `main`, and deploys only after the Quality Gate passes.

### Migrations

The `cf` CLI recorded applied migrations in wrangler's `d1_migrations` table by file name: `0000_fancy_viper.sql` and `0001_sticky_scourge.sql`, in production as in local state. Alchemy keeps its history in `__alchemy_migrations`. On the first deploy it finds no such table, copies each `d1_migrations` row into it after matching the row to a local file, and applies nothing else. `d1_migrations` stays as it is, frozen.

That match needs `migrations/` to stay a flat directory of SQL files. Alchemy refuses a directory holding drizzle-kit's pre-v1 journal (`meta/_journal.json`), so the journal and snapshots moved to `drizzle/meta`. `drizzle.config.ts` generates into `drizzle/`, and `bun run db:generate` runs [`scripts/generate.ts`](../../scripts/generate.ts), which moves each new SQL file into `migrations/`. A rehearsal against a copy of the `cf` CLI's local database confirmed that the first deploy writes only the new table and its two rows, and the second writes nothing.

### Production Cutover

The `anywherefitness` Worker that the `cf` CLI deployed is never adopted. Adopting a live Worker uploads a placeholder that answers every request with a 503 until the real upload finishes, as Space Tekong found, and renaming a Worker already in state replaces it, deleting the old one. Production instead cut over on December 20, 2026:

1. `anywherefitness-app` was deployed from a workstation on its `workers.dev` URL only, against the adopted production database and bucket, and checked there. The first deploy copied the two `d1_migrations` rows into `__alchemy_migrations` and applied nothing.
2. `anywherefitness.dennise.me` moved to `anywherefitness-app` with the Workers domains API and `override_existing_origin`, since Alchemy refuses a hostname attached to another Worker, with no failed requests.
3. The user asked for the `anywherefitness` Worker to be deleted the same day.

### Alternatives Considered

- **Keep the `cf` CLI.** It works, but Anywhere Fitness would be the only app on it, and D1 and R2 would need separate provisioning.
- **Adopt the `anywherefitness` Worker in place.** It serves a 503 placeholder during the deploy.
- **Upgrade to Drizzle v1 and its folder layout, as Pennywise did.** Its directory names do not match the `d1_migrations` rows, so the first deploy would fail until those rows were rewritten by hand. Pennywise could regenerate because it moved to a new database.
- **Add Infisical for future secrets.** It adds a project, a machine identity, and an OIDC login for no secret today.

## Consequences

- One file describes the infrastructure, and a stage is one command away for testing.
- Losing `ALCHEMY_PASSWORD` loses access to the stack's deployed state.
- Adding a secret means choosing a source first: Infisical, as in the other apps, or GitHub repository secrets passed through the process environment.
- Once `__alchemy_migrations` holds the history, the migrations can move to Drizzle v1's folder layout with `drizzle-kit up`: Alchemy carries an applied row over to a renamed file whose contents are unchanged.
- The stack's adopt policy would take over any live Worker that shares the App's name, so the App keeps a name no other Worker uses.
- Rolling back means redeploying `94f060b` with the `cf` CLI, which recreates the `anywherefitness` Worker against the same database and bucket, and moving the domain back. That commit still reads the Mapbox token, so it would also need one.
- On December 25, 2026, the production Worker was renamed in place from `anywherefitness-app` to `anywherefitness`, because the app's main resources share its plain name. Cloudflare kept the Worker's ID, domains, and data. Mentions of `anywherefitness-app` in earlier text use the old name.

### References

- [Deployment](../guides/deployment.md).
- [Local Development](../guides/development.md).
- [Alchemy Deployment Workflow](../../.github/workflows/deploy.yml).
