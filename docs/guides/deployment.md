# Deployment

[Alchemy](https://alchemy.run) deploys every Cloudflare resource from [`alchemy.run.ts`](../../alchemy.run.ts): the `anywherefitness-app` Worker on `anywherefitness.dennise.me`, built from the TanStack Start app by `Website.Vite`, the D1 database, and the R2 bucket. It builds the app, applies the migrations in `migrations/` to D1, and creates or updates everything in one step. See [ADR 0003](../decisions/0003-alchemy.md).

| Command                           | Action                                                               |
| --------------------------------- | -------------------------------------------------------------------- |
| `just plan`                       | Preview the changes `just deploy` would make, with the same options. |
| `just drift`                      | Check the `production` stage for drift, without repairing it.        |
| `just deploy`                     | Deploy the `production` stage.                                       |
| `just environment=staging deploy` | Deploy a separate `staging` stage.                                   |
| `just environment=<name> destroy` | Delete every resource of a stage. Without `environment`, it refuses. |

## Stages

`environment` selects the stage. An empty environment or `production` deploys the `production` stage; any other name deploys its own stage. `workerName` in `alchemy.run.ts` is the only hard-coded name, and every resource name derives from it.

| Resource    | Production                   | Other Stages, Such as `staging` |
| ----------- | ---------------------------- | ------------------------------- |
| Worker      | `anywherefitness-app`        | `anywherefitness-app-staging`   |
| D1 Database | `anywherefitness`            | `anywherefitness-staging`       |
| R2 Bucket   | `anywherefitness`            | `anywherefitness-staging`       |
| Domain      | `anywherefitness.dennise.me` | The stage's `workers.dev` URL   |

The `production` stage adopts the database and bucket deployed before Alchemy under these names, keeping their data. The App is a new Worker, `anywherefitness-app`, which replaces the `anywherefitness` Worker that the `cf` CLI deployed; never give it the name of a live Worker, since Alchemy would conflict with it.

Deployed stages keep their state in Cloudflare, in the `anywherefitness-state` Worker, so CI and every machine with the Cloudflare credentials share it. State is encrypted with `ALCHEMY_PASSWORD`; keep it in a password manager, since losing it loses access to the state. The deployment token needs access to Workers Scripts, Workers KV, D1, R2, and the `dennise.me` zone's Workers routes and custom domains.

## Credentials

The app has no secrets, so the stack reads only the process environment. Supply `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN`, and `ALCHEMY_PASSWORD` there, or in a `.env` that `just` loads. Before adding a secret, record where it lives in a decision, add it to the Worker's `env` in `alchemy.run.ts`, and list it in `.env.template`.

## Automatic Deployment

A push to `main` runs the [Alchemy Deployment workflow](../../.github/workflows/deploy.yml) after the [Quality Gate](../../.github/workflows/test.yml) passes. It uses the GitHub `Production` environment, sets the deployment credentials from repository secrets, and runs `just deploy --yes`, since a push to `main` approves the plan printed in the log. A manual run deploys the selected branch. A second push queues behind a running deploy instead of cancelling it.

## Drift

The [Alchemy Drift Check workflow](../../.github/workflows/drift.yml) runs `just drift` every Saturday at 00:00 UTC, and on demand. It compares the `production` stage's state with Cloudflare and never repairs: exit code 2 means drift, which fails the job and emails the owner. Review it with `just drift`, then fix it with `just deploy` or `bun x alchemy drift --stage production --repair`.

## Protection

On the `production` stage, the D1 database, R2 bucket, and Worker use `RemovalPolicy.protect`, so a plan that would replace or delete them fails before anything is applied. To do it on purpose, deploy without `protect` first. See [ADR 0004](../decisions/0004-harden-alchemy-stack.md).

The stack still declares the unused `AppIsrCache` KV namespace without `protect`. Once a deploy has released it, delete that line from `alchemy.run.ts` and deploy again to delete the namespace. See [ADR 0005](../decisions/0005-tanstack-start.md#kv-namespace).

## Rate Limits

Login and register share the `AUTH_LIMIT` binding: 10 attempts per minute per client IP, checked before the password hash, answered with 429. Production uses namespace `1300` and other stages `1301`.

Posts and account changes, which can store a 50 MB file each, share the `UPLOAD_LIMIT` binding: 20 per minute per user. Production uses namespace `1302` and other stages `1303`. A limiter that fails lets the request continue and logs `rate_limit_failed`.

## Data

- Migrations run on every deploy, before the new Worker version serves traffic, so keep each migration compatible with the running version.
- Alchemy records applied migrations in `__alchemy_migrations`. The `d1_migrations` table holds the history written by the `cf` CLI; Alchemy copies it once on the first deploy and never writes to it again. See [ADR 0003](../decisions/0003-alchemy.md#migrations).
- Before a risky migration, export the stage's database from the D1 dashboard, and use D1 Time Travel to restore it to an earlier point when a release corrupts data.
- R2 objects are not versioned. Destroying a stage deletes its database and bucket.
