# Deployment

A push to `main` deploys production once the [Quality Gate](../../.github/workflows/test.yml) passes. [Alchemy](https://alchemy.run) then builds the app, applies the migrations, and updates every resource declared in [`alchemy.run.ts`](../../alchemy.run.ts). Preview a deployment with `just plan`.

A second push waits for the running deployment, since stopping one halfway can leave it partly applied. A manual run of the workflow deploys the branch it is started from.

## Stages

`just environment=staging deploy` creates a separate copy of the app on a `workers.dev` URL, and `just environment=staging destroy` deletes it with its data. The stack adopts nothing, so a deployment fails when a resource name is already taken.

Production's database, bucket, and Worker are protected: a plan that would replace or delete them fails before anything changes. To do it on purpose, deploy without `protect` first.

## Credentials

- Set `ALCHEMY_PASSWORD`, `CLOUDFLARE_ACCOUNT_ID`, and `CLOUDFLARE_API_TOKEN` in the shell, in `.env` for production, or in `.env.<name>` for another stage. The token needs access to Workers Scripts, Workers KV, D1, R2, and the zone's Workers routes and custom domains.
- `ALCHEMY_PASSWORD` encrypts the secrets in the deployment state. Losing it loses them. The state is in the `denizen-state` Worker, which every project shares; see [0007](../decisions/0007-shared-state-store.md).
- The app has no secrets. Before adding one, follow the consequences in [0003](../decisions/0003-alchemy.md#consequences).

## Drift

The [Alchemy Drift workflow](../../.github/workflows/drift.yml) fails, and GitHub emails the owner, when a resource was changed outside Alchemy (exit code 2) or could not be checked (3). Read the printed plan, then undo the change by hand or run `just deploy --detect-drift`, since a plain `just deploy` does not notice it. Passing `--yes` or `--repair` to `just drift` changes production.

## Data

Migrations run before the new version serves traffic, so each one must work with the version already running. Export the database from the D1 dashboard before a risky migration. D1 Time Travel can restore an earlier point. R2 keeps no earlier versions, so a deleted upload cannot be restored.
