# 0020. CI deploys: one role per workflow, GitHub Environments, Release prod

- **Status:** Accepted
- **Date:** 2026-11-18
- **Changes:** 2026-12-03 settings in GitHub Environments; prod through `release-prod` with one approval; photo Lambdas (#401) and web (#402) join the release; prod rebuilds from the `sha` (#27). Merged former 0028, 0029; prod roles and settings listed (#403); 2026-12-07 `ALERT_EMAIL` for the infra step (#91).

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

| Prod step | Workflow | Role | `prod` settings |
|---|---|---|---|
| Plan into the run summary → approval → apply | `infra-deploy-prod.yaml` | `<project>-prod-gha-infra` | `AWS_GHA_ROLE_ARN_INFRA`, `ALERT_EMAIL` |
| Liquibase `--context-filter=prod`, as the Neon owner | `db-migrate-prod.yaml` | none | secrets `DB_URL` (direct host), `DB_USERNAME`, `DB_PASSWORD` |
| API: build, publish to `live`, liveness check | `api-deploy-prod.yaml` | `<project>-prod-gha-api` | `AWS_GHA_ROLE_ARN_API`, `API_ARTIFACTS_BUCKET`, `API_FUNCTION_NAME`, `API_URL` |
| Photo Lambdas, beside the API | `<app>-deploy-prod.yaml` | `<project>-prod-gha-<app>` (`image-processor`, `upload-cleanup`, `zip-export`) | `AWS_GHA_ROLE_ARN_<APP>`, `<APP>_FUNCTION_NAME`, `API_ARTIFACTS_BUCKET` |
| Web, after the API | `web-deploy-prod.yaml` | `<project>-prod-gha-web` | `AWS_GHA_ROLE_ARN_WEB`, `WEB_BUCKET`, `WEB_DISTRIBUTION_ID`, `COGNITO_AUTHORITY`, `COGNITO_CLIENT_ID`, `COGNITO_DOMAIN` |

| GitHub Environment | Reviewers | Branches | Holds |
|---|---|---|---|
| `prod-approval` | One | `main` | Nothing; gates the release |
| `prod` | None | `main` | Every setting above |

## Consequences

- ✅ A compromised app workflow reaches only its own resources; one approval per release, after seeing the plan.
- ⚠️ Accepted risk: the dev infra role's Lambda, API Gateway, CloudFront, logs, Scheduler and Cognito actions apply to `*`, prod included.
- ✅ Rollback = run with an earlier `sha`; migrations only go forward, so they do nothing then.
- ⚠️ Prod rebuilds each app from the released `sha` instead of reusing dev's artifact: same code and lockfiles, but the web build embeds its environment's settings (#27).
- ⚠️ A new deploy workflow needs its own role and variable; values are copied by hand from `terraform output`. Fill an environment before applying a trust policy that requires it.
- ⚠️ Apply re-plans after approval; a rollback re-applies that commit's infrastructure too.
- ⚠️ If one prod step fails, later ones stop; a Lambda or the web failing beside the API leaves prod partly released until the next run.
- ⚠️ The prod web role names the distribution ID, a bootstrap variable; recreating prod means updating it and re-applying the bootstrap.
