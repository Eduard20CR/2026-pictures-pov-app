#!/usr/bin/env bash
# Runs the API tests locally against a throwaway Postgres in Docker (mirrors .github/workflows/api-build-test.yaml).
set -euo pipefail

CONTAINER=pov-db
REPO_ROOT="$(cd "$(dirname "$0")/.." && pwd)"

# Stop the container even if tests fail.
trap 'docker stop "$CONTAINER" >/dev/null' EXIT

if docker ps -a --format '{{.Names}}' | grep -qx "$CONTAINER"; then
  docker start "$CONTAINER" >/dev/null
else
  docker run -d --name "$CONTAINER" -p 5432:5432 \
    -e POSTGRES_DB=picturepov -e POSTGRES_USER=app -e POSTGRES_PASSWORD=app \
    postgres:17-alpine >/dev/null
fi

until docker exec "$CONTAINER" pg_isready -U app >/dev/null 2>&1; do sleep 1; done

# Same variables as the workflow's env.
export SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/picturepov
export SPRING_DATASOURCE_USERNAME=app
export SPRING_DATASOURCE_PASSWORD=app

cd "$REPO_ROOT/apps/api"
./mvnw -B verify