# 0008. Drizzle v1

- Status: Accepted
- Date: 2026-12-24

## Context

Anywhere Fitness stayed on Drizzle 0.45 with a flat `migrations/` directory, because the history copied from the `cf` CLI was keyed by file name. [Decision 0003](0003-alchemy.md) noted that the layout could change once Alchemy held that history, which it now does. The other apps already use Drizzle's v1 release candidate and its layout. The user asked on December 24, 2026 to upgrade the projects that did not.

## Decision

Use the same v1 release candidate as the other apps, since v1 has no stable release yet. `drizzle-kit up` moved every migration into its own `migrations/<timestamp>_<name>/` folder with its snapshot, and `bun x drizzle-kit generate` writes new ones there directly. This replaces the flat directory in [decision 0003](0003-alchemy.md#migrations) and the Drizzle version in [decision 0005](0005-tanstack-start.md#drizzle); the rest of both stands.

The SQL is unchanged. Alchemy records a hash of each applied file and carries the record over to a renamed file with the same hash, so production applies nothing again.

Unique columns are declared as named `uniqueIndex`es. Drizzle v1 turns a column's `.unique()` into a constraint inside the table, and its first generated migration dropped and rebuilt `users` and `profiles` to add them. Dropping `users` would delete every row that refers to it, because D1 always enforces foreign keys. The named indexes match the ones the database already has.

## Consequences

- The scripts and steps that kept drizzle-kit's files apart from the SQL are gone.
- The version is a release candidate. Move to the stable release together with the other apps.
- Read every generated migration, and never deploy one that drops a table other rows refer to.
