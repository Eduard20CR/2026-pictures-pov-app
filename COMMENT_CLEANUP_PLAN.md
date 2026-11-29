# Comment cleanup plan

Branch `refactor/remove-comments` from `origin/main` (`cf4e1ac`). Pure refactor: no behaviour, API or dependency changes. Resume from the checklist.

## Stack

| Module | Stack | Verify (same as CI) |
|---|---|---|
| `apps/api` | Spring Boot 4.1.1, Java 21, Maven | `scripts/api-test.sh` (`./mvnw -B verify` against Postgres in Docker); then `scripts/openapi-export.sh` must leave `openapi.yaml` unchanged |
| `apps/web` | React, Vite, TS | `npm run lint && npm test && npm run build` |
| `apps/image-processor`, `apps/upload-cleanup`, `apps/zip-export` | Node Lambdas, TS | `npm run typecheck && npm test && npm run build` |
| `infra/` | Terraform | `terraform fmt -check -recursive`; per stack `terraform init -backend=false && terraform validate` |
| `scripts/` | Bash | `bash -n` per script |

## Inventory

Comment lines (`//`, `/* */`, `*`, `#`, `<!-- -->`) in tracked source files.

| Module | Files | Comment lines | Notes |
|---|---|---|---|
| `apps/api` main | ~75 | 88 | 65 Javadoc blocks, mostly "why" + requirement IDs |
| `apps/api` test | ~55 | 513 | 457 are AAA comments (mandatory, CLAUDE.md) → ~56 to review |
| `apps/web` | 90 | 114 | 21 AAA; `@vitest-environment` directives |
| `apps/image-processor` | 15 | 47 | |
| `apps/upload-cleanup` | 7 | 24 | |
| `apps/zip-export` | 7 | 42 | |
| `infra/` | 52 | 53 | |
| `scripts/` | 6 | 45 | Step headers in scripts |
| `.github/workflows` | 19 | 0 | Skipped |

No `TODO`/`FIXME`/`HACK`, no commented-out code found by grep. Comments are already mostly "why"; expected removals are modest.

## Excluded

Generated `apps/web/src/api/`, `openapi.yaml`, `db/` (migrations), lockfiles, `mvnw`/`.mvn/`, `node_modules`, builds, `docs/`, `.claude/`, `docs/c4_model.excalidraw`.

## Repo-specific rules

- Keep AAA comments in tests (CLAUDE.md).
- Keep references to `RF-`/`RN-`/`P-`/`RNF-` IDs, ADRs and issues: they carry the business "why".
- Keep tool directives (`@vitest-environment`, `eslint-disable`, `@SuppressWarnings`, `shellcheck`).
- No renames that change contracts: Java DTO/record names and fields (springdoc schema names), endpoint paths, Lambda `handler` exports, env var names, Terraform resource/variable/output names (state addresses), script arguments.
- Infra and scripts: comment edits only.
- Javadoc: springdoc does not read it (no therapi); keep it where it adds meaning for the IDE, remove it where it repeats the name.

## Checklist

One subagent per module; verify, review diff, commit `refactor(<module>): ...`, tick here.

- [x] `apps/api` main
- [x] `apps/api` test
- [x] `apps/web`
- [x] `apps/image-processor` (no changes)
- [x] `apps/upload-cleanup` (no changes)
- [x] `apps/zip-export`
- [x] `infra/`
- [x] `scripts/`
- [x] Final report + PR

## Results

| Module | Removed | Kept | Main refactors | Commit |
|---|---|---|---|---|
| `apps/api` main | 3 | ~85 | `ERROR_MESSAGE_COLUMN_LENGTH` in `ZipExportService` | `eada91a` |
| `apps/api` test | 5 (3 relabelled to AAA) | ~50 + all AAA | `GlobalExceptionHandlerTest` uses AAA labels | `87c7f99` |
| `apps/web` | 7 | ~113 | `PDF_EVENT_NAME_AREA_MM` in `eventQrCode.ts` | `c201940` |
| `apps/image-processor` | 0 | ~45 | — | — |
| `apps/upload-cleanup` | 0 | 24 | — | — |
| `apps/zip-export` | 3 | ~46 | — | `52b39f4` |
| `infra/` | 25 | ~28 | — | `80243d9` |
| `scripts/` | 10 (4 shortened) | headers | — | `fcbeea4` |

## Pending TODOs

None: the codebase had no TODOs.

## Doubtful, left untouched

| Where | Why |
|---|---|
| `apps/upload-cleanup/src/images.ts` `LIMIT 100` | Moving it to a named constant needs a SQL parameter; no test runs the query against Postgres. Reverted. |
| `// Actor N:` / `// Script:` in Lambda tests | Partly restate mock setup, but a convention shared by the three Lambdas. |
| Lambda tests have no AAA comments | CLAUDE.md requires AAA for API tests only; adding them is out of scope. |
| `apps/api` `application.properties` `#DB`/`#AWS`/`#Security` | Section headers; `#DB` also holds the Cognito properties. |
| `CognitoSettingsTest.java:10` `// API-17` | Not a known ID format (RF/RN/RNF/#issue). |
| `apps/web` "Private page: RequireAuth guarantees..." (3 pages) | Half restates the routes, but tells the reader the page is protected. |
| `apps/web` gateway-error fallback comment ×4 | Valid why; removing the repetition needs a shared helper. |
| `infra/environments/dev/data/.terraform` | Local provider symlink breaks `init` in place; validated with a scratch `TF_DATA_DIR`. |
