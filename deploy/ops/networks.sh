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
# Other apps on this server (D-671), only with --apps, which the owner runs by
# hand (deploy.sh and restore-from-backup.sh run the script without it, so the
# app list never stops a SIGRAK deploy or restore):
#
#   sudo bash /opt/apps/sigrak/src/deploy/ops/networks.sh --apps
#
# makes, after the two above, one internal network <app>-ops-ingest per app in
# OPS_APPS (line in /opt/apps/sigrak/ops/stack.env, names separated by spaces or
# commas; quotes, an "export " prefix and a trailing "# comment" are allowed).
# Only that app's containers and glitchtip-ingest (the event-intake proxy of
# sigrak-ops) join it: glitchtip-ingest through the server-side override
# /opt/apps/sigrak/ops/compose.apps.yaml (template
# deploy/ops/compose.apps.example.yaml), the app through its own compose file.
# Another app never joins sigrak-ops-ingest or sigrak-ops-probe, and SIGRAK's
# containers never join an <app>-ops-ingest. Each gets the first
# free /24 of OPS_APPS_SUBNETS (172.31.230.0/24 to 172.31.239.0/24), so Docker
# never hands it a whole /16 that could cover SIGRAK's fixed subnets
# (172.31.250-253). App names: lowercase letters, digits and "-", starting with
# a letter or digit, at most 40 characters; "sigrak" and "sigrak-..." are
# SIGRAK's own and refused. A network of an app no longer listed is reported,
# never removed.
#
# Members are checked on every run and only reported, never disconnected:
#   sigrak-ops-ingest, sigrak-ops-probe, sigrak-ops_upstream: only containers
#     named sigrak-production-*, sigrak-staging-* or sigrak-ops-* (the plain run
#     prints "[!!] ..." lines but keeps its exit code, so a deploy or restore is
#     never stopped by them; with --apps they make the exit code 1);
#   each <app>-ops-ingest (with --apps): only sigrak-ops-glitchtip-ingest-* and
#     <app>-* (not the containers of a longer listed name, e.g. <app>-two-*).
#
# Settings (environment, optional):
#   OPS_INGEST_SUBNET  172.31.252.0/24 (default)
#   OPS_PROBE_SUBNET   172.31.253.0/24 (default)
#   OPS_INGEST_NETWORK, OPS_PROBE_NETWORK, OPS_UPSTREAM_NETWORK  other names (local tests only)
#   OPS_APPS           the app list (wins over the stack.env line)
#   OPS_STACK_ENV      /opt/apps/sigrak/ops/stack.env (default)
#   OPS_APPS_OVERRIDE  /opt/apps/sigrak/ops/compose.apps.yaml (default)
#   OPS_APPS_SUBNETS   candidate /24 subnets for app networks, space separated
set -euo pipefail

with_apps=0
case "${1:-}" in
  '') ;;
  --apps) with_apps=1 ;;
  *)
    echo "usage: $0 [--apps]"
    exit 2
    ;;
esac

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

# check_members <network> <who may join, for the message> <name pattern>...: prints one
# "[!!]" line and a NEXT per member whose container name matches none of the patterns;
# returns 1 when it printed any. Never disconnects anything.
check_members() {
  local net="$1" who="$2" member pattern found=0
  shift 2
  for member in $(docker network inspect -f '{{range .Containers}}{{.Name}} {{end}}' "$net" 2>/dev/null); do
    for pattern in "$@"; do
      # shellcheck disable=SC2053 # the pattern is a glob on purpose
      [[ "$member" == $pattern ]] && continue 2
    done
    echo "[!!] container ${member} is on ${net}, where only ${who} belong"
    echo "NEXT: docker network disconnect ${net} ${member}, and find what connected it (its compose file)"
    found=1
  done
  return "$found"
}

status=0
ingest_name="${OPS_INGEST_NETWORK:-sigrak-ops-ingest}"
probe_name="${OPS_PROBE_NETWORK:-sigrak-ops-probe}"
upstream_name="${OPS_UPSTREAM_NETWORK:-sigrak-ops_upstream}"
ensure_network "$ingest_name" "$ingest_subnet"
ensure_network "$probe_name" "$probe_subnet"

# Another app never joins SIGRAK's networks (D-671). Reported in the plain run too, without
# changing its exit code (deploy.sh and restore-from-backup.sh go on); --apps fails on it.
sigrak_members=0
for net in "$ingest_name" "$probe_name" "$upstream_name"; do
  # sigrak-ops_upstream belongs to sigrak-ops (compose.yaml); absent where sigrak-ops never ran.
  docker network inspect "$net" >/dev/null 2>&1 || continue
  check_members "$net" "SIGRAK's containers (sigrak-production-*, sigrak-staging-*, sigrak-ops-*)" \
    'sigrak-production-*' 'sigrak-staging-*' 'sigrak-ops-*' || sigrak_members=1
done
((with_apps)) || exit "$status"
((sigrak_members == 0)) || status=1

# --- Other apps (D-671) -------------------------------------------------------------------
stack_env="${OPS_STACK_ENV:-/opt/apps/sigrak/ops/stack.env}"
override="${OPS_APPS_OVERRIDE:-/opt/apps/sigrak/ops/compose.apps.yaml}"
app_subnets="${OPS_APPS_SUBNETS:-$(for n in $(seq 230 239); do printf '172.31.%s.0/24 ' "$n"; done)}"

if [[ -n "${OPS_APPS+set}" ]]; then
  apps="$OPS_APPS"
elif [[ -r "$stack_env" ]]; then
  # The last OPS_APPS line, as docker compose reads env files: an "export " prefix and
  # leading spaces allowed. App names never hold "#", so everything after one is a comment.
  apps="$(sed -En 's/^[[:space:]]*(export[[:space:]]+)?OPS_APPS[[:space:]]*=//p' "$stack_env" | tail -n 1)"
else
  echo "[!!] ${stack_env} not readable, so no app list"
  echo "NEXT: run this with sudo, or add an OPS_APPS= line to that file (deploy/ops/stack.env.example)"
  exit 1
fi
apps="${apps%%#*}"
read -r -a apps <<<"${apps//[\"\',]/ }"

# ensure_app_network <app>: <app>-ops-ingest, internal, on the first free candidate subnet.
ensure_app_network() {
  local app="$1" name="$1-ops-ingest" internal subnet err=''
  if internal="$(docker network inspect -f '{{.Internal}}' "$name" 2>/dev/null)"; then
    if [[ "$internal" == true ]]; then
      echo "[ok] network ${name} exists"
    else
      echo "[!!] network ${name} exists but is not internal (it gives its members a route out)"
      echo "NEXT: stop the containers on it (docker network inspect ${name}), docker network rm ${name}, run this again"
      status=1
    fi
    return 0
  fi
  for subnet in $app_subnets; do
    # A taken or overlapping subnet fails; try the next one.
    if err="$(docker network create --driver bridge --internal --subnet "$subnet" \
      --label "org.arumistudios.app=${app}" --label org.arumistudios.network=ops-ingest \
      "$name" 2>&1 >/dev/null)"; then
      echo "[ok] network ${name} created (${subnet}, internal)"
      return 0
    fi
  done
  echo "[!!] network ${name} not created: no free subnet in OPS_APPS_SUBNETS (${err})"
  status=1
}

# check_app_members <app>: members of <app>-ops-ingest other than glitchtip-ingest and the
# app's own containers (<app>-*, but not those of a longer listed name such as <app>-two-*).
check_app_members() {
  local app="$1" net="$1-ops-ingest" member other found=0
  for member in $(docker network inspect -f '{{range .Containers}}{{.Name}} {{end}}' "$net" 2>/dev/null); do
    [[ "$member" == sigrak-ops-glitchtip-ingest-* ]] && continue
    if [[ "$member" == "$app"-* ]]; then
      local longer=''
      for other in "${listed_apps[@]}"; do
        if [[ "$other" != "$app" && "$other" == "$app"-* && "$member" == "$other"-* ]]; then
          longer="$other"
          break
        fi
      done
      [[ -z "$longer" ]] && continue
    fi
    echo "[!!] container ${member} is on ${net}, where only ${app}-* and sigrak-ops-glitchtip-ingest-* belong"
    echo "NEXT: docker network disconnect ${net} ${member}, and find what connected it (its compose file)"
    found=1
  done
  return "$found"
}

declare -A seen=()
listed_apps=()
listed=0
for app in "${apps[@]}"; do
  if [[ ! "$app" =~ ^[a-z0-9][a-z0-9-]*$ ]] || ((${#app} > 40)); then
    echo "[!!] app name \"${app}\" refused: lowercase letters, digits and \"-\" only, at most 40 characters"
    status=1
    continue
  fi
  if [[ "$app" == sigrak || "$app" == sigrak-* || "${app}-ops-ingest" == "$ingest_name" ||
    "${app}-ops-ingest" == "$probe_name" ]]; then
    echo "[!!] app name \"${app}\" refused: SIGRAK's own name (its networks are made above)"
    status=1
    continue
  fi
  if [[ -n "${seen[$app]:-}" ]]; then continue; fi
  seen[$app]=1
  listed_apps+=("$app")
  listed=$((listed + 1))
  ensure_app_network "$app"
  if [[ ! -f "$override" ]] ||
    ! grep -Eq "^[[:space:]]*name:[[:space:]]*['\"]?${app}-ops-ingest['\"]?[[:space:]]*(#.*)?$" "$override"; then
    echo "NEXT: add ${app}-ops-ingest to ${override} (deploy/ops/compose.apps.example.yaml), then start sigrak-ops with it"
  fi
done
((listed > 0)) || echo "[ok] no other apps listed (OPS_APPS)"

# Members of each app network, checked once the whole list is known (longer names).
for app in "${listed_apps[@]}"; do
  check_app_members "$app" || status=1
done

# Networks of apps no longer listed: reported, never removed (the app may still run), and
# their members checked too.
while read -r name; do
  [[ -n "$name" ]] || continue
  if [[ -z "${seen[${name%-ops-ingest}]:-}" ]]; then
    echo "[--] network ${name} belongs to an app no longer in OPS_APPS"
    echo "NEXT: when that app is gone, drop it from ${override}, start sigrak-ops again, then docker network rm ${name}"
    check_app_members "${name%-ops-ingest}" || status=1
  fi
done < <(docker network ls --filter label=org.arumistudios.network=ops-ingest --format '{{.Name}}')
exit "$status"
