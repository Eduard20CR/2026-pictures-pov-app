# Pictures POV App

Guests scan a QR code at an event and upload their photos from their phone, with no account. The organizer gets every photo in one gallery.

## How it works

1. An administrator creates the event for the organizer.
2. The organizer signs up, accepts the event and puts its QR code at the venue.
3. Guests scan it and upload photos. They never see them afterwards.
4. The organizer and their moderators review the photos and hide unwanted ones.
5. The organizer downloads every photo as a ZIP.

| Role | Can |
|---|---|
| Guest | Upload photos, no account |
| Organizer | Customize the event, invite moderators, review and download photos |
| Moderator | Review, hide and show photos |
| Administrator | Manage all events and users |

Not in the first version: videos, payments, comments or a native app. Full list: [functional requirements](docs/01_functional_requirements.md).

## Architecture

Serverless on AWS, ≤ 25 USD/month per idle environment. Photos go straight from the phone to S3, never through the API.

```mermaid
flowchart LR
    U[Browser] --> CF[CloudFront]
    CF --> WEB[(S3<br/>Frontend)]
    CF -->|/api| L[Lambda<br/>Spring Boot API]
    L --> DB[(PostgreSQL<br/>Neon)]
    U -->|Sign-in| COG[Cognito]
    U -->|Direct upload| S3[(S3<br/>Photos)]
    S3 --> IP[Lambda<br/>Thumbnails]
    L -->|SQS| Z[Lambda<br/>ZIP export]
    Z --> S3
```

| Part | Technology |
|---|---|
| Frontend | React + Vite + TypeScript |
| Backend | Spring Boot 4 + Java 21 on Lambda |
| Database | PostgreSQL (Neon) + Liquibase |
| Sign-in | Amazon Cognito |
| Infrastructure | Terraform + GitHub Actions |

Why each choice: [architecture decisions](docs/adr/README.md).

## Repository

```
apps/web               Frontend
apps/api               Backend
apps/image-processor   Thumbnails
apps/upload-cleanup    Frees abandoned uploads
apps/zip-export        Builds the ZIP
db/                    Database migrations
infra/                 Terraform
docs/                  Requirements, ADRs, runbook
```

## Getting started

Needs Java 21, Node 24, Docker and the Liquibase CLI.

```bash
# 1. Database
docker run -d --name pov-db -p 5432:5432 \
  -e POSTGRES_DB=picturepov -e POSTGRES_USER=app -e POSTGRES_PASSWORD=app postgres:17-alpine
./scripts/liquibase-db.sh update

# 2. API → http://localhost:8080/api
cd apps/api && ./mvnw spring-boot:run

# 3. Web → http://localhost:5173
cd apps/web && cp .env.example .env && npm ci && npm run dev
```

Fill `apps/web/.env` from `terraform output` in `infra/environments/dev/app`; set `PHOTOS_BUCKET` for the API to allow uploads. To process local uploads, see each Lambda's README (`npm run local`).

| Task | Command |
|---|---|
| API tests | `./scripts/api-test.sh` |
| Reset the database | `./scripts/reset-db.sh` |
| Web checks | `cd apps/web && npm run lint && npm test && npm run build` |
| Refresh the API contract | `./scripts/openapi-export.sh` |
| First admin of an environment | `./scripts/create-first-admin.sh <user-pool-id> <email>` |

## Documentation

- [Functional requirements](docs/01_functional_requirements.md) · [Non-functional requirements](docs/02_non_functional_requirements.md)
- [Glossary](GLOSSARY.md) · [ADRs](docs/adr/README.md)
- [Prod runbook](docs/prod_runbook.md): setup, deploy, rollback
