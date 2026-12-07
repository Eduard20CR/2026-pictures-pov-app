# Prod runbook

How to set up, deploy and roll back prod. Prod has only an `app` stack; its database is a Neon project ([ADR 0004](adr/0004-database-neon-credentials-ssm.md)). Deploys go through **Release prod** ([ADR 0020](adr/0020-ci-deploys.md)).

Run everything from the repository root after `aws login`, with `export TF_VAR_alert_email=<email>` (the prod alerts address) for the `app` stack.

## First-time setup

| Order | Step |
|---|---|
| 1 | [Bootstrap](#1-bootstrap): state bucket and GitHub roles |
| 2 | [Neon `app` role](#2-database-role-neon) |
| 3 | [Database credentials in SSM](#3-database-credentials-ssm) |
| 4 | [Artifacts bucket, then dev's zips](#4-artifacts-bucket-and-lambda-code) |
| 5 | [Full apply](#5-full-apply) |
| 6 | [GitHub Environments, variables, secrets](#6-github-environments) |
| 7 | [First release](#deploy) |
| 8 | [First administrator](#7-first-administrator) |
| 9 | [End-to-end check](#8-end-to-end-check) |
| 10 | [Alerts](#alerts): confirm the email and test |

### 1. Bootstrap

On a fresh account, follow [Bootstrap: Steps](../infra/bootstrap/README.md#steps) for the state bucket. Then, always, `terraform -chdir=infra/bootstrap apply` for the prod GitHub OIDC roles. Their environments are filled in step 6; nothing deploys before then.

### 2. Database role (Neon)

In the Neon SQL editor, **not** the console's Roles page (it grants `neon_superuser`):

```sql
CREATE ROLE app LOGIN PASSWORD '<strong-password>';
```

Its grants (row reads and writes only) come from changelog `016` on the first release.

### 3. Database credentials (SSM)

Names follow [ADR 0004](adr/0004-database-neon-credentials-ssm.md). The URL is the Neon **pooler** host with the `jdbc:` prefix and only `sslmode=require` (drop `channel_binding`, a `psql` option).

```bash
aws ssm put-parameter --type SecureString --name /pictures-pov/prod/db/spring.datasource.url      --value 'jdbc:postgresql://<pooler-host>/<db>?sslmode=require'
aws ssm put-parameter --type SecureString --name /pictures-pov/prod/db/spring.datasource.username --value app
aws ssm put-parameter --type SecureString --name /pictures-pov/prod/db/spring.datasource.password --value '<strong-password>'
```

Add `--overwrite` to change an existing value.

### 4. Artifacts bucket and Lambda code

The Lambdas read their code from this bucket, so it must exist and hold the zips before the full apply. Copy the zips the dev deploys already built; nothing is built here, so dev must be deployed first.

```bash
terraform -chdir=infra/environments/prod/app init
terraform -chdir=infra/environments/prod/app apply -target=module.s3_artifacts_bucket

DEV=$(terraform -chdir=infra/environments/dev/app output -raw artifacts_bucket)
PROD=$(terraform -chdir=infra/environments/prod/app output -raw artifacts_bucket)
for app in api image-processor upload-cleanup zip-export; do
  aws s3 cp "s3://$DEV/$app/latest.zip" "s3://$PROD/$app/latest.zip"
done
```

### 5. Full apply

```bash
terraform -chdir=infra/environments/prod/app apply
```

On a fresh account, delete `infra/environments/prod/app/imports.tf` first: it imports Lambda log groups that do not exist yet.

If `web_distribution_id` differs from `prod_web_distribution_id` in `infra/bootstrap/variables.tf`, update the variable and run `terraform -chdir=infra/bootstrap apply`: the prod web role names the distribution.

### 6. GitHub Environments

Create `prod` (no reviewer, `main` only) and `prod-approval` (one reviewer, `main` only) as in [Bootstrap: GitHub Environments](../infra/bootstrap/README.md#github-environments). Names are unprefixed; the full list per workflow is in [ADR 0020](adr/0020-ci-deploys.md#decision).

```bash
OUT="terraform -chdir=infra/environments/prod/app output -raw"
ROLE() { terraform -chdir=infra/bootstrap output -json github_actions_prod_role_arns | jq -r ".$1"; }
SET="gh variable set --env prod"

for app in infra api web image_processor upload_cleanup zip_export; do
  $SET "AWS_GHA_ROLE_ARN_$(echo $app | tr a-z A-Z)" --body "$(ROLE $app)"
done
$SET API_ARTIFACTS_BUCKET          --body "$($OUT artifacts_bucket)"
$SET API_FUNCTION_NAME             --body "$($OUT api_function_name)"
$SET API_URL                       --body "$($OUT api_endpoint)"
$SET IMAGE_PROCESSOR_FUNCTION_NAME --body pictures-pov-prod-image-processor
$SET UPLOAD_CLEANUP_FUNCTION_NAME  --body pictures-pov-prod-upload-cleanup
$SET ZIP_EXPORT_FUNCTION_NAME      --body "$($OUT zip_export_function_name)"
$SET WEB_BUCKET                    --body "$($OUT web_bucket_name)"
$SET WEB_DISTRIBUTION_ID           --body "$($OUT web_distribution_id)"
$SET COGNITO_AUTHORITY             --body "https://cognito-idp.us-east-1.amazonaws.com/$($OUT cognito_user_pool_id)"
$SET COGNITO_CLIENT_ID             --body "$($OUT cognito_client_id)"
$SET COGNITO_DOMAIN                --body "https://$($OUT cognito_login_domain)"
$SET ALERT_EMAIL                   --body "$TF_VAR_alert_email"

# Prompts for each value: DB_URL is JDBC on the direct host (not -pooler); user and password are the Neon owner's.
for s in DB_URL DB_USERNAME DB_PASSWORD; do gh secret set $s --env prod; done
```

### 7. First administrator

After the first release:

```bash
./scripts/create-first-admin.sh "$(terraform -chdir=infra/environments/prod/app output -raw cognito_user_pool_id)" <email>
```

Cognito emails a temporary password. Sign in at `terraform -chdir=infra/environments/prod/app output -raw web_url`.

### 8. End-to-end check

| Step | Expected |
|---|---|
| As the admin, create an event with an organizer email you own | Event Open; OWNER invitation sent |
| Sign up with that email and accept the invitation | Event in the organizer's list |
| Scan the event's QR on a phone and upload a photo | Photo with thumbnail in the review |
| Request the ZIP and download it | ZIP holds the photo |
| Delete the test event as the admin | Gone for organizers and guests |

## Deploy

1. GitHub → Actions → **Release prod** → Run workflow from `main`; leave `sha` empty for the tip of `main`.
2. Read the Terraform plan in the run summary.
3. Approve the `prod-approval` deployment once.
4. Infra apply and migrations run on their own, then the API and the three photo Lambdas side by side; the web follows the API's liveness check.

## Roll back

| What | How |
|---|---|
| API, fastest | Point the `live` alias to the previous version (below). Terraform ignores the alias version; the next release moves it forward. |
| Everything else, or the API too | Run **Release prod** with the `sha` of the last good commit on `main`. Its infrastructure is re-applied too. |
| Database | Migrations only go forward and do nothing on a rollback; a changelog that broke the old API needs a new forward changelog. |

```bash
FN=$(terraform -chdir=infra/environments/prod/app output -raw api_function_name)
aws lambda list-versions-by-function --function-name $FN --query 'Versions[-3:].[Version,LastModified]' --output table
aws lambda get-alias --function-name $FN --name live --query FunctionVersion
aws lambda update-alias --function-name $FN --name live --function-version <previous-version>
```

## Logs

Each Lambda logs to `/aws/lambda/<function-name>` for 30 days (RNF-OPE-04), as JSON lines. Every API response carries `X-Request-Id`; a ZIP export logs the same id as `correlationId`. To trace one request, run in CloudWatch → Logs Insights over the `pictures-pov-prod-*` groups:

```
fields @timestamp, @log, @message
| filter @message like "<X-Request-Id>"
| sort @timestamp asc
```

The first release after #90 imports the existing log groups (`imports.tf`) and sets their retention; older logs are deleted then. A plan that fails with "Cannot import non-existent remote object" means that Lambda never ran: invoke it once or remove its `import` block.

## Alerts

The API alarm `pictures-pov-prod-api-error-rate` emails `ALERT_EMAIL` through the SNS topic `pictures-pov-prod-alerts` when more than 5 % of requests return 5xx for 5 consecutive minutes, and again when it recovers (RNF-OPE-05). 4xx responses do not count.

| When | Step |
|---|---|
| Before merging a change that adds SNS or alarms | `terraform -chdir=infra/bootstrap apply`: the infra roles need `sns:*` and the alarm actions on `pictures-pov-<env>-*` |
| Before the first deploy | `ALERT_EMAIL` in the GitHub Environment: prod in [step 6](#6-github-environments); dev with `gh variable set ALERT_EMAIL --env dev --body <email>` |
| After the first deploy | Open the "AWS Notification - Subscription Confirmation" email and confirm; until then nothing is delivered |
| Test | `aws cloudwatch set-alarm-state --alarm-name pictures-pov-<env>-api-error-rate --state-value ALARM --state-reason test`: expect an ALARM email, then an OK email at the next evaluation |
| Change the address | Update `ALERT_EMAIL`, deploy, confirm the new subscription |

## Cost

Dev and prod share one AWS account and its budgets, set by hand in AWS Budgets (#89, #234): 25 USD/month with emails at 40 %, 80 % and 100 %, plus a zero-spend and a 1 USD budget. Prod adds no budget of its own (RNF-COS-01). The alarm's 2 metrics per environment fit CloudWatch's 10 free; SNS email is free up to 1,000 a month.
