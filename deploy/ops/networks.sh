#!/usr/bin/env bash
#
# Creates the two Docker networks that sigrak-ops shares with the app
# projects (sigrak-production, sigrak-staging). Neither project owns
# them, so `docker compose down` on one never cuts the other off.
#
#   sigrak-ops-ingest  app containers -> GlitchTip web (alias "glitchtip")
#   sigrak-ops-probe   Netdata, Uptime Kuma, PgHero -> nginx, postgres,
#                      pgbouncer, redis, redis-cache of each environment
#
# Idempotent: an existing network is left as it is. Safe to run again.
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
  if docker network inspect "$name" >/dev/null 2>&1; then
    echo "[ok] network ${name} exists"
    return 0
  fi
  docker network create --driver bridge --subnet "$subnet" \
    --label org.arumistudios.app=sigrak "$name" >/dev/null
  echo "[ok] network ${name} created (${subnet})"
}

if ! command -v docker >/dev/null 2>&1; then
  echo "[!!] docker not found"
  echo "NEXT: run Fondasi setup.sh first"
  exit 1
fi

ensure_network "${OPS_INGEST_NETWORK:-sigrak-ops-ingest}" "$ingest_subnet"
ensure_network "${OPS_PROBE_NETWORK:-sigrak-ops-probe}" "$probe_subnet"
