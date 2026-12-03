# 0004. PostgreSQL on Neon, credentials in SSM

- **Status:** Accepted
- **Date:** 2026-10-09
- **Changes:** 2026-10-19 dev on Neon, credentials in SSM; 2026-12-03 prod on Neon too, Aurora dropped. Merged former 0014, 0015, 0026.

## Context

Events, uploads and moderation data are relational, and we want to learn SQL. The database must keep idle cost ≤ 25 USD/month (RNF-COS-01). The same jar runs locally, in dev and in prod, with no credentials in code, Git or Terraform.

## Options

| Option | Pro | Con |
|---|---|---|
| RDS PostgreSQL | Well known | Billed even idle |
| Aurora Serverless v2 | Data in AWS; pauses at 0 ACU | Public IPv4 + storage cost; slow resume; needs a NAT or a hardened public endpoint |
| Neon Free plan | 0 USD; scales to zero; TLS and pooler built in | Third-party provider; Free plan limits |
| Credentials in Lambda env vars from Terraform | Simple | Visible in the console and the state |
| Credentials in SSM SecureString, read by the app | Not in code, Git, state or console | Small startup code |

## Decision

**PostgreSQL on Neon in every cloud environment; URL, user and password in SSM Parameter Store, read at startup with the AWS SDK.**

| Environment | Database | Credentials |
|---|---|---|
| Local | Docker PostgreSQL | `application.properties` defaults |
| dev, prod | Neon (pooler host, `sslmode=require`) | `/pictures-pov/<env>/db/spring.datasource.{url,username,password}` |

- Parameters are created by hand (key `aws/ssm`). Terraform only sets `SSM_DB_PATH` and grants read access to that path.
- `SsmDbSettings` runs before Spring: with `SSM_DB_PATH` it loads the values as system properties; otherwise local defaults apply. The photo Lambdas read the same path; locally they use `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`.
- Two roles: the Neon owner runs only Liquibase; `app` (created with SQL, not the console, which grants `neon_superuser`) reads and writes rows; its grants come from a changelog.

## Consequences

- ✅ No database cost; one provider and setup for dev and prod; no secrets in Git, state or console.
- ⚠️ Values are read during the SnapStart init: a credential change needs a new published version.
- ⚠️ Neon suspends when idle: the first request after a pause is slower.
- ⚠️ Free plan limits must be checked against RNF-DIS-03; credentials and backups live outside AWS.
