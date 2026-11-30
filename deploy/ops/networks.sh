#!/usr/bin/env bash
#
# Creates the two Docker networks that sigrak-ops shares with the app
# project of this server (one environment per server, D-497). Neither
# project owns them, so `docker compose down` on one never cuts the other
# off. deploy.sh runs this on every server, because deploy/compose.yaml
# names both networks; on the staging VPS, which has no sigrak-ops
# (D-508), they simply have no ops members.
#
#   sigrak-ops-ingest  app containers -> GlitchTip web (alias "glitchtip")
#   sigrak-ops-probe   Netdata, Uptime Kuma, PgHero -> nginx, postgres,
#                      pgbouncer, redis, redis-cache of production
#
# Both are internal (no route out): postgres and both Redis are on the
# probe network and must not reach the internet through it; every member
# that needs a way out has its own network for it (app roles: edge,
# postgres: egress, ops services: ops).
#
# Idempotent: an existing network is left as it is (an existing one that is
# not internal is reported with the steps to recreate it). Safe to run again.
# Fixed subnets so nginx can allow stub_status from the probe network
# only (deploy/ops/app-compose.snippet.yaml).
#
# Settings (environment, optional):
#   OPS_INGEST_SUBNET  172.31.252.0/24 (default)
#   OPS_PROBE_SUBNET   172.31.253.0/24 (default)
#   OPS_INGEST_NETWORK, OPS_PROBE_NETWORK  other names (local tests only)
set -euo pipefail

ingest_subnet="${OPS_INGEST_SUBNET:-172.31.252.0/24}"
probe_subnet="${OPS_PROBE_SUBNET:-172.31.253.0/24}"

ensure_network() {
  local name="$1" subnet="$2"
  local internal
  if internal="$(docker network inspect -f '{{.Internal}}' "$name" 2>/dev/null)"; then
    if [[ "$internal" == true ]]; then
      echo "[ok] network ${name} exists"
    else
      echo "[!!] network ${name} exists but is not internal (it gives its members a route out)"
      echo "NEXT: stop the containers on it (docker network inspect ${name}), docker network rm ${name}, run this again, then start the stacks again"
      status=1
    fi
    return 0
  fi
  docker network create --driver bridge --internal --subnet "$subnet" \
    --label org.arumistudios.app=sigrak "$name" >/dev/null
  echo "[ok] network ${name} created (${subnet}, internal)"
}

if ! command -v docker >/dev/null 2>&1; then
  echo "[!!] docker not found"
  echo "NEXT: run deploy/server/base/setup.sh first"
  exit 1
fi

status=0
ensure_network "${OPS_INGEST_NETWORK:-sigrak-ops-ingest}" "$ingest_subnet"
ensure_network "${OPS_PROBE_NETWORK:-sigrak-ops-probe}" "$probe_subnet"
exit "$status"
