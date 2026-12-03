# 0026. Neon for the prod database at launch

- **Status:** Accepted
- **Date:** 2026-12-03

## Context

Prod needs a database now, within the idle cost limit (RNF-COS-01). Aurora ([0004](0004-database-aurora-serverless-v2.md), [0014](0014-public-aurora-lambda-outside-vpc.md)) adds a public IPv4 and storage cost, a slow resume and a hardening list to build. Dev already runs on Neon ([0015](0015-dev-database-neon-credentials-ssm.md)).

## Options

| Option | Pro | Con |
|---|---|---|
| Aurora Serverless v2, as planned | Data stays in AWS; IAM, KMS and backups in one place | Fixed cost; slow resume; controls of 0014 still to build; a `data` stack to write |
| Neon Free plan, as in dev | 0 USD; same provider as dev; TLS and pooler built in; already created | Third-party provider outside the AWS budget; Free plan limits |

## Decision

**Neon in prod at launch; Aurora stays a future option.** It costs nothing, matches dev, and needs no new infrastructure.

| Environment | Database | Credentials |
|---|---|---|
| dev | Neon | `/pictures-pov/dev/db/` in SSM |
| prod | Neon (project created by hand) | `/pictures-pov/prod/db/` in SSM |

- Supersedes 0004 and 0014; replaces the prod row of 0015's table.
- Two roles: the Neon owner runs only Liquibase; an `app` role, created with SQL (`CREATE ROLE app LOGIN PASSWORD ...`), not from the console's Roles page, which grants `neon_superuser`. Its grants come from a Liquibase changelog.
- [0019](0019-terraform-state-split-app-data.md)'s `data` stack does not apply to prod: prod has only `infra/environments/prod/app/`. The data that lives in AWS (photos bucket, user pool) is protected inside that stack by `prevent_destroy` and deletion protection.

## Consequences

- ✅ No database cost; one provider and one setup for dev and prod.
- ✅ Dev now tests the prod engine, which removes 0015's "only tested in prod" risk.
- ⚠️ Free plan limits (storage, compute hours, restore window) must be checked against RNF-DIS-03 and expected load; moving to a paid plan or Aurora is a new ADR.
- ⚠️ Neon suspends when idle: the first request after a pause is slower.
- ⚠️ Database credentials and backups live outside AWS.
