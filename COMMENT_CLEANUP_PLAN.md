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

- [ ] `apps/api` main
- [ ] `apps/api` test
- [ ] `apps/web`
- [ ] `apps/image-processor`
- [ ] `apps/upload-cleanup`
- [ ] `apps/zip-export`
- [ ] `infra/`
- [ ] `scripts/`
- [ ] Final report + PR

## Results

| Module | Removed | Kept | Main refactors | Commit |
|---|---|---|---|---|

## Pending TODOs

None so far.

## Doubtful, left untouched

None so far.
