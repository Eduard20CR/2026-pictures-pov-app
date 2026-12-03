# 0011. One AWS account, Terraform state in S3

- **Status:** Accepted
- **Date:** 2026-10-13
- **Changes:** 2026-12-03 one `app` stack per environment, no `data` stack. Merged former 0012, 0019, 0027; one account budget, not one per environment (#403).

## Context

dev and prod must be isolated (RNF-OPE-02), and Terraform ([0007](0007-infrastructure-as-code-terraform.md)) needs remote state shared by the pipeline, with versioning, encryption and locking.

## Options

| Option | Pro | Con |
|---|---|---|
| Separate AWS accounts | Strongest isolation | Bootstrap, OIDC and roles duplicated |
| Single AWS account | One account to run and secure | Isolation depends on IAM, names and tags; shared quotas |
| HCP Terraform for state | Managed; run history | Outside AWS; separate credentials |
| S3 for state | Same IAM and OIDC; cents per month | Bootstrap's first run is manual |

## Decision

**A single AWS account, with all state in one versioned, encrypted S3 bucket** (native locking `use_lockfile`, no DynamoDB, nothing committed).

| Rule | How |
|---|---|
| Naming | `<project>-<environment>-<component>`, e.g. `pictures-pov-dev-api` |
| Tags | `Project`, `Environment`, `ManagedBy` via `default_tags`; one account-wide budget for both environments (#234) |
| IAM | One CI role per workflow per environment ([0020](0020-ci-deploys.md)) |
| State | `bootstrap/terraform.tfstate` for `infra/bootstrap/`; `<env>/app/terraform.tfstate` for `infra/environments/<env>/app/` |

`infra/bootstrap/` creates the bucket and the account-level resources (OIDC provider, CI roles); steps in its [README](../../infra/bootstrap/README.md).

## Consequences

- ✅ One account, one authentication; every state versioned and recoverable; one `apply` per environment.
- ⚠️ A too-broad IAM policy lets dev touch prod: review role scopes. Quotas are shared.
- ⚠️ Deleting the state bucket loses every state: `prevent_destroy` and strict IAM. If it is recreated, repeat the bootstrap's first run.
- ⚠️ Data in AWS (photos bucket, user pool) is protected in the app stack by `prevent_destroy` and deletion protection; a database in AWS would bring back a `data` stack.
