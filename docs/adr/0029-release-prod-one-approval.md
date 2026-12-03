# 0029. Release prod: one workflow, one approval

- **Status:** Accepted
- **Date:** 2026-12-03

## Context

Prod is created by hand ([runbook](../prod_runbook.md)). Releases need infra, migrations and the API in a fixed order, a human check first, and a way back (RNF-OPE-03). With the reviewer on `prod` ([0028](0028-deploy-settings-github-environments.md)), every prod job would ask for its own approval.

## Options

| Option | Pro | Con |
|---|---|---|
| One prod workflow per app, each approved | Like dev | One approval per app; no order between them |
| One `release-prod` workflow calling one reusable workflow per step | One approval; fixed order; each step keeps its own role ([0020](0020-ci-role-per-workflow.md)) | Reviewer moves to a separate environment |

## Decision

**`release-prod`, run by hand from `main`, calls reusable workflows: plan → approval → infra → migrations → API and photo Lambdas.** Only the approval job uses the environment `prod-approval` (one required reviewer); every other job uses `prod` (no reviewer, `main` only, prod settings). This replaces 0028's `prod` reviewer rule.

| Step | Workflow | Prod role |
|---|---|---|
| Plan (into the run summary), then apply | `infra-deploy-prod.yaml` | `<project>-prod-gha-infra` |
| Liquibase, `--context-filter=prod`, as the Neon owner | `db-migrate-prod.yaml` | None |
| Build, publish to `live`, liveness check | `api-deploy-prod.yaml` | `<project>-prod-gha-api` |
| Build, upload, update the function (beside the API) | `<app>-deploy-prod.yaml` for `image-processor`, `upload-cleanup`, `zip-export` | `<project>-prod-gha-<app>` |

- Each prod role trusts only `environment:prod` and its own reusable workflow on `main` (`job_workflow_ref`).
- Input `sha` (default: tip of `main`) must be on `main`. Rollback = run with an earlier `sha`; migrations only go forward, so they do nothing then.
- The API connects as `app`, which only reads and writes rows; its grants are the `prod`-context changelog `016`.

## Consequences

- ✅ One approval per release, after seeing the plan; a failed step stops the later ones.
- ⚠️ Apply re-plans after approval: a change made between plan and apply is applied unseen.
- ⚠️ The plan job holds the prod infra role before approval; only `main` can start it.
- ⚠️ A rollback re-applies that commit's infrastructure too.
- ⚠️ The web joins the release later (#402).
