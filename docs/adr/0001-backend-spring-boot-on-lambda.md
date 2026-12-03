# 0001. Spring Boot backend on Lambda (zip, SnapStart, Web Adapter)

- **Status:** Accepted
- **Date:** 2026-10-08
- **Changes:** 2026-10-16 zip + SnapStart + Lambda Web Adapter, Spring Boot 4.1.1; 2026-12-03 merged former 0013. Build tool: Maven ([0009](0009-backend-build-tool-maven.md)).

## Context

The backend was planned with NestJS. We want a framework with more value in the job market, while keeping idle cost ≤ 25 USD/month (RNF-COS-01), latency targets (RNF-REN-04) and an OpenAPI contract generated from code (RNF-OPE-06).

## Options

| Option | Pro | Con |
|---|---|---|
| NestJS on Lambda | Same language as the frontend | Lower job market demand |
| Spring Boot, container image + Lambda Web Adapter | Simple build | No SnapStart: cold start of about 9 s (measured) |
| Spring Boot, zip + SnapStart + Lambda Web Adapter | Cold start of about 1 s; plain Spring Boot app | Zip goes through S3; versions and an alias to manage |
| Spring Boot on Fargate/ECS | No cold starts | Fixed idle cost: breaks RNF-COS-01 |
| GraalVM native image | Fast startup | Complex, slow build; reflection config |

## Decision

**Spring Boot 4.1.1 + Java 21 as a zip (`run.sh` + jar) on the `java21` runtime, with SnapStart and the [Lambda Web Adapter](https://github.com/aws/aws-lambda-web-adapter/tree/main/examples/springboot-zip) layer**, behind API Gateway HTTP API, with springdoc-openapi. A test showed a 1.05 s restore against 4.1 s without SnapStart.

## Consequences

- ✅ High-demand stack, zero idle cost, OpenAPI from code; runs the same locally and on Lambda.
- ⚠️ The snapshot is cloned: PostgreSQL connections open after the restore, never during the captured init.
- ⚠️ SnapStart only applies to published versions: API Gateway calls the `live` alias; each deploy publishes a version and moves the alias.
- ⚠️ 1–2 GB of memory; CI handles two toolchains (Java, Node.js) and uploads the zip to an S3 artifacts bucket.
