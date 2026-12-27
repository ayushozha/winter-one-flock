#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
case "${1:-local}" in
  local) name=winterlabs-one-flock-test; layer=local.yaml;;
  stage) name=winterlabs-one-flock; layer=stage.yaml;;
  *) exit 2;;
esac
dc=(docker compose -p "$name" -f compose.yaml -f "$layer")
"${dc[@]}" config -q
"${dc[@]}" build sightings
"${dc[@]}" up -d --wait --wait-timeout 130 marsh
# Pass the generated credential once through a local pipe. Never log or persist it.
"${dc[@]}" exec -T marsh ./generate_admin_key.sh | "${dc[@]}" run --rm --no-deps -T --entrypoint sh sightings -ec '
  IFS= read -r CONVEX_SELF_HOSTED_ADMIN_KEY || test -n "$CONVEX_SELF_HOSTED_ADMIN_KEY"
  export CONVEX_SELF_HOSTED_ADMIN_KEY CONVEX_SELF_HOSTED_URL="$FLOCK_DB"
  export HOME=/tmp CONVEX_DISABLE_TELEMETRY=1
  node node_modules/convex/bin/main.js deploy --yes --typecheck disable --codegen disable
'
"${dc[@]}" up -d --wait --wait-timeout 145 sightings
"${dc[@]}" ps --format '{{.Service}} {{.Health}}'
