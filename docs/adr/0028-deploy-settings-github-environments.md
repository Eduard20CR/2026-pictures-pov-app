# 0028. Deploy settings in one GitHub Environment per environment

- **Status:** Partially superseded by [0029](0029-release-prod-one-approval.md) (prod reviewer on `prod-approval`)
- **Date:** 2026-12-03

## Context

Deploy settings are repository variables and secrets with a `DEV_` prefix, and the OIDC roles trust any job on `main` ([0020](0020-ci-role-per-workflow.md)). Prod would need a second prefixed set, and nothing would stop a dev workflow from reading prod's secrets or a prod job from running without approval (RNF-OPE-02).

## Options

| Option | Pro | Con |
|---|---|---|
| Repository settings, one prefix per environment | Nothing to configure in GitHub | Every workflow sees every environment's secrets; no approval gate |
| One GitHub Environment per environment | Same names in every environment; secrets scoped to the job's environment; approval and branch rules | Environments to create and fill by hand |

## Decision

**One GitHub Environment per environment (`dev`, `prod`)** holding unprefixed variables and secrets. Every deploy job declares `environment: <env>`, and each OIDC role trusts only `repo:<owner>@<id>/<repo>@<id>:environment:<env>` plus its own workflow on `main`. No deploy setting stays at repository level. GitHub then scopes secrets to the job's environment and enforces approval, which repository settings cannot.

| Environment | Rules |
|---|---|
| `dev` | None |
| `prod` | One required reviewer; deploys only from `main` |

Variables and secrets keep the same unprefixed names in every environment: `AWS_GHA_ROLE_ARN_<WORKFLOW>`, `API_FUNCTION_NAME`, `DB_URL`, etc. The full list and how to set them: [`infra/bootstrap/README.md`](../../infra/bootstrap/README.md#github-environments).

This replaces 0020's "Repository variable" column and the `ref:refs/heads/main` subject.

## Consequences

- ✅ Same setting names in every environment; only an approved job from `main` reaches prod.
- ⚠️ Values are copied by hand from `terraform output`; a missing one fails the deploy.
- ⚠️ Fill an environment before applying the trust policy that requires it, or its deploys cannot assume their roles.
