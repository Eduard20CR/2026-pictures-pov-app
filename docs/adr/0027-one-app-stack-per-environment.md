# 0027. One app stack per environment, no data stack

- **Status:** Accepted
- **Date:** 2026-12-03

## Context

[0019](0019-terraform-state-split-app-data.md) split each environment into `app` and `data` so that destroying the app stack could not destroy the database. Both environments now use Neon ([0015](0015-dev-database-neon-credentials-ssm.md), [0026](0026-prod-database-neon.md)): dev's `data` stack is empty and prod has none.

## Options

| Option | Pro | Con |
|---|---|---|
| Keep an empty `data` stack | Ready if a database moves into AWS | An empty configuration to init, validate and explain |
| One `app` stack per environment | One configuration per environment | A future AWS database needs a stack again |

## Decision

**One `app` stack per environment**, because no environment keeps a database in AWS. This replaces 0019's key table:

| Configuration | Folder | Key |
|---|---|---|
| Bootstrap | `infra/bootstrap/` | `bootstrap/terraform.tfstate` |
| `<env>` app | `infra/environments/<env>/app/` | `<env>/app/terraform.tfstate` |

## Consequences

- ✅ One `init`/`apply` per environment.
- ⚠️ The data that lives in AWS (photos bucket, user pool) is protected inside the app stack by `prevent_destroy` and deletion protection, not by a separate state.
- ⚠️ Moving a database into AWS (e.g. Aurora) brings back a `data` stack in a new ADR.
