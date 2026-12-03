# Prod runbook

How to create prod from scratch, by hand from a laptop. Prod has only an `app` stack; its database is a Neon project ([ADR 0004](adr/0004-database-neon-credentials-ssm.md)).

Run everything from the repository root after `aws login`.

## 1. Database role (Neon)

In the Neon SQL editor, **not** the console's Roles page (it grants `neon_superuser`):

```sql
CREATE ROLE app LOGIN PASSWORD '<strong-password>';
```

Its grants (row reads and writes only) come from changelog `016` on the first release (section 8).

## 2. Database credentials (SSM)

Names follow [ADR 0004](adr/0004-database-neon-credentials-ssm.md). The URL is the Neon **pooler** host with the `jdbc:` prefix and only `sslmode=require` (drop `channel_binding`, a `psql` option).

```bash
aws ssm put-parameter --type SecureString --name /pictures-pov/prod/db/spring.datasource.url      --value 'jdbc:postgresql://<pooler-host>/<db>?sslmode=require'
aws ssm put-parameter --type SecureString --name /pictures-pov/prod/db/spring.datasource.username --value app
aws ssm put-parameter --type SecureString --name /pictures-pov/prod/db/spring.datasource.password --value '<strong-password>'
```

Add `--overwrite` to change an existing value.

## 3. Artifacts bucket first

The Lambdas read their code from this bucket, so it must exist and hold the zips before the full apply.

```bash
terraform -chdir=infra/environments/prod/app init
terraform -chdir=infra/environments/prod/app apply -target=module.s3_artifacts_bucket
```

## 4. Lambda code

Copy the zips the dev deploy workflows already built; nothing is built here.

```bash
DEV=$(terraform -chdir=infra/environments/dev/app output -raw artifacts_bucket)
PROD=$(terraform -chdir=infra/environments/prod/app output -raw artifacts_bucket)
for app in api image-processor upload-cleanup zip-export; do
  aws s3 cp "s3://$DEV/$app/latest.zip" "s3://$PROD/$app/latest.zip"
done
```

## 5. Full apply

```bash
terraform -chdir=infra/environments/prod/app apply
```

## 6. Web

First setup only; later releases deploy the web (section 8).

Build with the prod Cognito values (they override `apps/web/.env`, which keeps dev's values) and upload:

```bash
OUT="terraform -chdir=infra/environments/prod/app output -raw"
POOL=$($OUT cognito_user_pool_id)
CLIENT=$($OUT cognito_client_id)
DOMAIN=$($OUT cognito_login_domain)
BUCKET=$($OUT web_bucket_name)
DIST=$($OUT web_distribution_id)

(cd apps/web && npm ci && \
  VITE_COGNITO_AUTHORITY="https://cognito-idp.us-east-1.amazonaws.com/$POOL" \
  VITE_COGNITO_CLIENT_ID="$CLIENT" \
  VITE_COGNITO_DOMAIN="https://$DOMAIN" \
  npm run build)
aws s3 sync apps/web/dist/ "s3://$BUCKET" --delete
aws cloudfront create-invalidation --distribution-id "$DIST" --paths "/*"
```

## 7. First administrator

```bash
./scripts/create-first-admin.sh "$(terraform -chdir=infra/environments/prod/app output -raw cognito_user_pool_id)" <email>
```

Cognito emails a temporary password. Open the web URL and sign in:

```bash
terraform -chdir=infra/environments/prod/app output -raw web_url
```

## 8. Releases

Every deploy after the first setup goes through the **Release prod** workflow ([ADR 0020](adr/0020-ci-deploys.md)). It covers infra, migrations, the API, the photo Lambdas and the web.

### Once, before the first release

| Step | How |
|---|---|
| Prod GitHub roles | `terraform -chdir=infra/bootstrap apply`; if prod was recreated, first set `prod_web_distribution_id` in `infra/bootstrap/variables.tf` to section 5's `web_distribution_id` |
| GitHub Environments `prod` (no reviewer, `main` only) and `prod-approval` (one reviewer, `main` only) | [Bootstrap: GitHub Environments](../infra/bootstrap/README.md#github-environments) |
| `prod` variables: `AWS_GHA_ROLE_ARN_INFRA`, `_API`, `_WEB`, `_IMAGE_PROCESSOR`, `_UPLOAD_CLEANUP`, `_ZIP_EXPORT`, `API_ARTIFACTS_BUCKET`, `API_FUNCTION_NAME`, `API_URL`, `IMAGE_PROCESSOR_FUNCTION_NAME`, `UPLOAD_CLEANUP_FUNCTION_NAME`, `ZIP_EXPORT_FUNCTION_NAME`, `WEB_BUCKET`, `WEB_DISTRIBUTION_ID`, `COGNITO_AUTHORITY`, `COGNITO_CLIENT_ID`, `COGNITO_DOMAIN` | `gh variable set <NAME> --env prod --body <value>`; values from section 5's `terraform output` (`api_endpoint`, `artifacts_bucket`, `api_function_name`, `zip_export_function_name`, `web_bucket_name`, `web_distribution_id`; the other two functions follow `<project>-prod-<app>`; web and Cognito values below) and `terraform -chdir=infra/bootstrap output github_actions_prod_role_arns` |
| `prod` secrets: `DB_URL` (JDBC, direct host, not `-pooler`), `DB_USERNAME`, `DB_PASSWORD` | `gh secret set <NAME> --env prod`; the Neon **owner**, not `app` |

Web variables, after `terraform -chdir=infra/bootstrap apply`:

```bash
OUT="terraform -chdir=infra/environments/prod/app output -raw"
SET="gh variable set --env prod"
$SET AWS_GHA_ROLE_ARN_WEB --body "$(terraform -chdir=infra/bootstrap output -json github_actions_prod_role_arns | jq -r .web)"
$SET WEB_BUCKET           --body "$($OUT web_bucket_name)"
$SET WEB_DISTRIBUTION_ID  --body "$($OUT web_distribution_id)"
$SET COGNITO_AUTHORITY    --body "https://cognito-idp.us-east-1.amazonaws.com/$($OUT cognito_user_pool_id)"
$SET COGNITO_CLIENT_ID    --body "$($OUT cognito_client_id)"
$SET COGNITO_DOMAIN       --body "https://$($OUT cognito_login_domain)"
```

### Release

1. GitHub → Actions → **Release prod** → Run workflow from `main`; leave `sha` empty for the tip of `main`.
2. Read the Terraform plan in the run summary.
3. Approve the `prod-approval` deployment once.
4. Infra apply and migrations run on their own, then the API and the three photo Lambdas side by side; the web follows the API's liveness check.

### Roll back

Run **Release prod** with the `sha` of the last good commit on `main`. Migrations only go forward, so they do nothing; a changelog that broke the old API needs a new forward changelog.
