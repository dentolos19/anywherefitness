# 0004. Harden the Alchemy Stack

- Status: Accepted
- Date: 2026-12-21

## Context

[0003](0003-alchemy.md) moved Anywhere Fitness to Alchemy and set a stack-wide adopt policy for the cutover. An audit the next day found the policy no longer needed, production data unprotected against a bad plan, deploys cancellable mid-apply, no drift detection, and unthrottled login and register routes that run a 100,000-iteration PBKDF2 hash.

## Decision

- **Adopt Policy**: Removed. The state already owns the database and bucket, so a plan treats them as owned. A resource that exists but is not in state now fails instead of being taken over.
- **Removal Policy**: `RemovalPolicy.protect` on the `production` stage's D1 database, R2 bucket, and Worker, which also covers the Vinext cache KV namespace and any Durable Object data. A plan that would replace or delete them fails. Other stages stay destroyable. The policy is not a prop, so the plan shows no change.
- **Deploy Concurrency**: `cancel-in-progress: false`, so a second push queues behind a running deploy instead of killing it mid-apply.
- **Drift Check**: [`drift.yml`](../../.github/workflows/drift.yml) runs `just drift` weekly and on demand. It never repairs; drift exits with code 2 and fails the job.
- **Rate Limit**: An `AUTH_LIMIT` `RateLimit` binding allows 10 attempts per minute per `cf-connecting-ip` on login and register, checked before the hash and answered with 429. Namespace `1300` is production and `1301` is every other stage.
- **Observability**: `enabled: true` on the Worker.

## Consequences

- Replacing or deleting a production resource takes two deploys: drop `protect` first, then make the change.
- Rate limit counters are per Cloudflare location, so the limit is approximate, and clients without `cf-connecting-ip` share the `unknown` key.
- Drift is reported by a failed scheduled run; repairing it is a manual decision.
