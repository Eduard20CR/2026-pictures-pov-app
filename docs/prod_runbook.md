# Prod runbook

How to create prod from scratch, by hand from a laptop. Prod has only an `app` stack; its database is a Neon project ([ADR 0026](adr/0026-prod-database-neon.md)).

Run everything from the repository root after `aws login`.

## 1. Database role (Neon)

In the Neon SQL editor, **not** the console's Roles page (it grants `neon_superuser`):

```sql
CREATE ROLE app LOGIN PASSWORD '<strong-password>';
```

## 2. Database credentials (SSM)

Names follow [ADR 0015](adr/0015-dev-database-neon-credentials-ssm.md). The URL is the Neon **pooler** host with the `jdbc:` prefix and only `sslmode=require` (drop `channel_binding`, a `psql` option).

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
