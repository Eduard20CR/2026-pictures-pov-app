# Bootstrap

Creates the S3 bucket that stores the Terraform state of all the infrastructure. Decision: [ADR 0011](../../docs/adr/0011-aws-account-terraform-state.md).

## What it creates

| Resource | Setting |
| --- | --- |
| S3 bucket `<project>-tfstate-<region>-<account-id>` | `prevent_destroy` |
| Versioning | Enabled: previous states can be recovered |
| Encryption | SSE (AES256) |
| Public access block | All four settings on |

Locking uses the S3 native lock file (`use_lockfile`); no DynamoDB table.

## Why it is run manually the first time

The `s3` backend needs the bucket to exist before `terraform init`. The bucket does not exist yet, so the first run must keep the state locally. Once the bucket exists, the bootstrap state is moved into it.

## Steps

Prerequisites: Terraform ≥ 1.14 and AWS credentials for the target account.

### 1. First run, with local state

Comment out the `backend "s3"` block in `main.tf`, then:

```sh
cd infra/bootstrap
terraform init
terraform plan
terraform apply
```

Note the `state_bucket_name` output.

### 2. Move the bootstrap state to S3

Uncomment the `backend "s3"` block and set `bucket` to the output of step 1:

```hcl
backend "s3" {
  bucket       = "<state_bucket_name>"
  key          = "bootstrap/terraform.tfstate"
  region       = "us-east-1"
  encrypt      = true
  use_lockfile = true
}
```

Migrate the state and answer `yes` when asked to copy it:

```sh
terraform init -migrate-state
```

Delete the local `terraform.tfstate` and `terraform.tfstate.backup` only after checking that `bootstrap/terraform.tfstate` exists in the bucket. Never commit them.

### 3. Use the same bucket in every other configuration

Each environment has one `app` configuration (`infra/environments/<environment>/app/`, [ADR 0011](../../docs/adr/0011-aws-account-terraform-state.md)), with the same backend and its own `key`:

| Configuration | `key` |
| --- | --- |
| Bootstrap | `bootstrap/terraform.tfstate` |
| `<environment>` app | `<environment>/app/terraform.tfstate` |

Then run, from the configuration folder:

```sh
terraform init
terraform plan
terraform apply
```

## GitHub Environments

The bootstrap also creates the GitHub OIDC roles, one per deploy workflow per environment ([ADR 0020](../../docs/adr/0020-ci-deploys.md)). Each trusts only jobs in its own GitHub Environment, which holds that environment's deploy settings. Set them with `gh`, from the repository root (`R=Eduard20CR/2026-pictures-pov-app`):

| Step | Command |
| --- | --- |
| Create `dev` | `gh api -X PUT repos/$R/environments/dev` |
| Create `prod`: `main` only, no reviewer | `echo '{"deployment_branch_policy":{"protected_branches":false,"custom_branch_policies":true}}' \| gh api -X PUT repos/$R/environments/prod --input -` then `gh api -X POST repos/$R/environments/prod/deployment-branch-policies -f name=main -f type=branch` |
| Create `prod-approval`: one reviewer, no settings ([ADR 0020](../../docs/adr/0020-ci-deploys.md)) | Same as `prod`, with `"reviewers":[{"type":"User","id":<github-user-id>}]` in the JSON and `prod-approval` in both paths |
| Variable | `gh variable set <NAME> --env <env> --body <value>` |
| Secret (prompts for the value) | `gh secret set <NAME> --env <env>` |

| Kind | Name | Value from |
| --- | --- | --- |
| Variable | `AWS_GHA_ROLE_ARN_API`, `_WEB`, `_IMAGE_PROCESSOR`, `_UPLOAD_CLEANUP`, `_ZIP_EXPORT`, `_INFRA` | `terraform output github_actions_<env>_role_arns` here |
| Variable | `API_ARTIFACTS_BUCKET`, `API_FUNCTION_NAME`, `API_URL`, `IMAGE_PROCESSOR_FUNCTION_NAME`, `UPLOAD_CLEANUP_FUNCTION_NAME`, `ZIP_EXPORT_FUNCTION_NAME`, `WEB_BUCKET`, `WEB_DISTRIBUTION_ID`, `COGNITO_AUTHORITY`, `COGNITO_CLIENT_ID`, `COGNITO_DOMAIN` | `terraform output` in `infra/environments/<env>/app`; `API_URL` = `api_endpoint`, `COGNITO_DOMAIN` = `https://<cognito_login_domain>`, `COGNITO_AUTHORITY` = `https://cognito-idp.<region>.amazonaws.com/<cognito_user_pool_id>`; function names not output follow `<project>-<env>-<component>` |
| Variable | `ALERT_EMAIL` | The address that receives the environment's alerts ([prod runbook: Alerts](../../docs/prod_runbook.md#alerts)) |
| Secret | `DB_URL` (JDBC), `DB_USERNAME`, `DB_PASSWORD` | The environment's Neon migration role (in prod, the Neon owner; the API uses `app`) |

Order: fill the environment **before** applying a trust policy that requires it, or its deploys cannot assume their roles. No deploy variable or secret stays at repository level (`gh variable list` and `gh secret list` show none).

## Later changes

From step 2 onwards the bootstrap behaves like any other configuration: `terraform init`, `plan` and `apply`, with the state in S3.

## Precautions

- Never destroy the bucket while any configuration still uses it: all states would be lost.
- If the bucket is ever recreated, repeat steps 1 and 2.
