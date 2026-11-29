#!/usr/bin/env bash
# Exports the OpenAPI contract from the API and regenerates the frontend types in apps/web/src/api/.
# No database needed: the API opens no connection at startup.
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PORT="${PORT:-8081}"
OUT="$REPO_ROOT/apps/web/src/api/openapi.yaml"

cd "$REPO_ROOT/apps/api"
./mvnw -B -q package -DskipTests

java -jar target/api-0.0.1-SNAPSHOT.jar --spring.profiles.active=local --server.port="$PORT" >/dev/null &
API_PID=$!
trap 'kill "$API_PID" 2>/dev/null' EXIT

# Wait up to 60 s for the contract to be served.
for _ in $(seq 60); do
  curl -fsS "http://localhost:$PORT/api/v3/api-docs.yaml" -o /dev/null 2>/dev/null && break
  sleep 1
done

mkdir -p "$(dirname "$OUT")"
curl -fsS "http://localhost:$PORT/api/v3/api-docs.yaml" -o "$OUT"

echo "Saved $OUT"

cd "$REPO_ROOT/apps/web"
npm run api:types