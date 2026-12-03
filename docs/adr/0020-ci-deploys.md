# 0020. CI deploys: one role per workflow, GitHub Environments, Release prod

- **Status:** Accepted
- **Date:** 2026-11-18
- **Changes:** 2026-12-03 settings in GitHub Environments; prod through `release-prod` with one approval; photo Lambdas (#401) and web (#402) join the release. Merged former 0028, 0029.

## Context

One OIDC role per environment would carry every deploy's permissions. Prefixed repository settings let any workflow read prod's secrets. Prod releases need infra, migrations and apps in a fixed order, one human check, and a way back (RNF-OPE-02, RNF-OPE-03).

## Options

| Option | Pro | Con |
|---|---|---|
| One role per environment | Fewer roles | Every workflow gets the broadest permissions |
| One role per workflow per environment | Least privilege | More roles and variables |
| Repository settings, prefixed per environment | Nothing to set up | Every workflow sees every secret; no approval gate |
| One GitHub Environment per environment | Same names everywhere; secrets scoped; branch rules | Filled by hand |
| One approved prod workflow per app | Like dev | One approval per app; no order |
| One `release-prod` calling reusable workflows | One approval; fixed order; each step keeps its role | Reviewer in a separate environment |

## Decision

- **Roles:** one OIDC role per deploy workflow per environment, `<project>-<env>-gha-<app>`, in `infra/bootstrap/github_oidc_*.tf`. Each trusts only `environment:<env>` and its own workflow file on `main` (`job_workflow_ref`).
- **Settings:** GitHub Environments `dev` and `prod` hold unprefixed variables and secrets (`AWS_GHA_ROLE_ARN_<APP>`, `API_FUNCTION_NAME`, `DB_URL`…); none at repository level. List: [bootstrap README](../../infra/bootstrap/README.md#github-environments).
- **dev:** each app deploys on push to `main`.
- **prod:** `release-prod`, run by hand from `main` with an optional `sha`, calls reusable workflows in `prod` (no reviewer, `main` only). Only its approval job uses `prod-approval` (one reviewer).

| Prod step | Workflow |
|---|---|
| Plan into the run summary → approval → apply | `infra-deploy-prod.yaml` |
| Liquibase `--context-filter=prod`, as the Neon owner (no role) | `db-migrate-prod.yaml` |
| API: build, publish to `live`, liveness check | `api-deploy-prod.yaml` |
| Photo Lambdas, beside the API | `<app>-deploy-prod.yaml` |
| Web, after the API | `web-deploy-prod.yaml` |

## Consequences

- ✅ A compromised workflow reaches only its own resources; one approval per release, after seeing the plan.
- ✅ Rollback = run with an earlier `sha`; migrations only go forward, so they do nothing then.
- ⚠️ A new deploy workflow needs its own role and variable; values are copied by hand from `terraform output`. Fill an environment before applying a trust policy that requires it.
- ⚠️ Apply re-plans after approval; a rollback re-applies that commit's infrastructure too.
- ⚠️ If one prod step fails, later ones stop; a Lambda or the web failing beside the API leaves prod partly released until the next run.
- ⚠️ The prod web role names the distribution ID, a bootstrap variable; recreating prod means updating it and re-applying the bootstrap.
