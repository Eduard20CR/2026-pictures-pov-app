# Architecture Decision Records (ADR)

Key architecture decisions, one per file, in a short [MADR](https://adr.github.io/madr/) format.

## Index

| ADR | Decision |
|---|---|
| [0001](0001-backend-spring-boot-on-lambda.md) | Spring Boot backend on Lambda (zip, SnapStart, Web Adapter) |
| [0002](0002-npm-without-workspaces.md) | npm without workspaces |
| [0003](0003-frontend-react.md) | React frontend |
| [0004](0004-database-neon-credentials-ssm.md) | PostgreSQL on Neon, credentials in SSM |
| [0005](0005-compute-aws-lambda.md) | Backend compute on AWS Lambda |
| [0006](0006-authentication-cognito-email-sign-up.md) | Cognito with self sign-up, email and password only |
| [0007](0007-infrastructure-as-code-terraform.md) | Infrastructure as code with Terraform |
| [0008](0008-background-zip-generation.md) | Background ZIP generation |
| [0009](0009-backend-build-tool-maven.md) | Maven as the backend build tool |
| [0010](0010-database-migrations-liquibase.md) | Database migrations with Liquibase in CI/CD |
| [0011](0011-aws-account-terraform-state.md) | One AWS account, Terraform state in S3 |
| [0016](0016-rest-api-conventions.md) | REST API conventions |
| [0017](0017-api-same-origin-cloudfront.md) | API served under /api on the CloudFront origin |
| [0020](0020-ci-deploys.md) | CI deploys: one role per workflow, GitHub Environments, Release prod |
| [0021](0021-rejected-upload-returns-quota.md) | Rejected or abandoned uploads return their quota |
| [0022](0022-thumbnails-sharp-heic-wasm.md) | Thumbnails with sharp, HEIC through libheif in WASM |
| [0023](0023-zip-daily-limit-and-retention.md) | ZIP daily limit without reuse, one ZIP kept per event |
| [0024](0024-deleted-event-state.md) | Deleted is an event state and replaces Archived |
| [0025](0025-camera-only-uploads.md) | Guests upload only photos taken with the camera |

Merged numbers (old text in git history): 0012, 0019, 0027 → 0011; 0013 → 0001; 0014, 0015, 0026 → 0004; 0018 → 0006; 0028, 0029 → 0020.

## Rules

- File name: `NNNN-title-with-hyphens.md`. Numbers are never reused.
- Status: Proposed, Accepted or Rejected. The index lists only current decisions.
- A decision that evolves is updated in place, with a dated entry in its **Changes** line. A reversed decision is rewritten the same way; the old text stays in git history.
- The reasoning lives only in the ADR; other docs link to it.
- Keep it short: a few sentences per section.

## Template

```markdown
# NNNN. Decision title

- **Status:** Accepted
- **Date:** YYYY-MM-DD
- **Changes:** YYYY-MM-DD what changed (only once it changes)

## Context

The problem, in two or three sentences.

## Options

| Option | Pro | Con |
|---|---|---|
| A | … | … |
| B | … | … |

## Decision

**Option chosen**, and why in one or two sentences.

## Consequences

- ✅ …
- ⚠️ …
```
