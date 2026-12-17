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
# Members are checked on every run and only reported, never disconnected. A member
# passes only when its com.docker.compose.project label and its name agree:
#   sigrak-ops-ingest, sigrak-ops-probe: only containers of the compose projects
#     sigrak-production, sigrak-staging or sigrak-ops, named <project>-*;
#   sigrak-ops_upstream: only glitchtip-web and glitchtip-ingest (compose project
#     sigrak-ops, those two services, named sigrak-ops-*);
#   (the plain run prints "[!!] ..." lines for both but keeps its exit code, so a deploy
#     or restore is never stopped by them, which show them as warnings; with --apps they
#     make the exit code 1);
#   each <app>-ops-ingest (with --apps): only glitchtip-ingest (project sigrak-ops,
#     service glitchtip-ingest, named sigrak-ops-glitchtip-ingest-*) and the app's own
#     containers (project <app>, named <app>-*; so <app>-two's containers are not
#     <app>'s).
# Labels can be set by whoever starts a container, so this catches mistakes and makes
# a stray container visible; it is no access control.
#
# Settings (environment, optional):
#   OPS_INGEST_SUBNET  172.31.252.0/24 (default)
#   OPS_PROBE_SUBNET   172.31.253.0/24 (default)
#   OPS_INGEST_NETWORK, OPS_PROBE_NETWORK, OPS_UPSTREAM_NETWORK  other names (local tests only)
#   OPS_SIGRAK_PROJECTS  SIGRAK's compose projects, space separated, the ops project last
#                      (local tests only; default: sigrak-production sigrak-staging sigrak-ops)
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

# members <network>: one line per container on it: name, compose project, compose service
# (labels com.docker.compose.project and .service; "-" when missing).
members() {
  local ids
  ids="$(docker network inspect -f '{{range $id, $c := .Containers}}{{$id}} {{end}}' "$1" 2>/dev/null)" || return 0
  [[ -n "${ids// /}" ]] || return 0
  # shellcheck disable=SC2086 # one argument per container id
  docker inspect -f '{{.Name}} {{index .Config.Labels "com.docker.compose.project"}} {{index .Config.Labels "com.docker.compose.service"}}' \
    $ids 2>/dev/null | awk '{ sub(/^\//, "", $1); print $1, ($2 == "" ? "-" : $2), ($3 == "" ? "-" : $3) }'
}

# check_members <network> <who may join, for the message> <compose project>...: prints one
# "[!!]" line and a NEXT per member whose compose project label is none of the projects or
# whose name does not start with "<its project>-"; returns 1 when it printed any. Never
# disconnects anything.
check_members() {
  local net="$1" who="$2" member project service allowed found=0
  shift 2
  while read -r member project service; do
    [[ -n "$member" ]] || continue
    for allowed in "$@"; do
      [[ "$project" == "$allowed" && "$member" == "$allowed"-* ]] && continue 2
    done
    echo "[!!] container ${member} (compose project ${project}) is on ${net}, where only ${who} belong"
    echo "NEXT: docker network disconnect ${net} ${member}, and find what connected it (its compose file)"
    found=1
  done < <(members "$net")
  return "$found"
}

# check_upstream <network> <ops project>: like check_members, for the network between
# glitchtip-ingest and GlitchTip web: only those two services of the ops project.
check_upstream() {
  local net="$1" ops="$2" member project service found=0
  while read -r member project service; do
    [[ -n "$member" ]] || continue
    [[ "$project" == "$ops" && "$member" == "$ops"-* &&
      ("$service" == glitchtip-web || "$service" == glitchtip-ingest) ]] && continue
    echo "[!!] container ${member} (compose project ${project}, service ${service}) is on ${net}, where only glitchtip-web and glitchtip-ingest (compose project ${ops}) belong"
    echo "NEXT: docker network disconnect ${net} ${member}, and find what connected it (its compose file)"
    found=1
  done < <(members "$net")
  return "$found"
}

status=0
ingest_name="${OPS_INGEST_NETWORK:-sigrak-ops-ingest}"
probe_name="${OPS_PROBE_NETWORK:-sigrak-ops-probe}"
upstream_name="${OPS_UPSTREAM_NETWORK:-sigrak-ops_upstream}"
read -r -a sigrak_projects <<<"${OPS_SIGRAK_PROJECTS:-sigrak-production sigrak-staging sigrak-ops}"
ops_project="${sigrak_projects[${#sigrak_projects[@]} - 1]}"
ensure_network "$ingest_name" "$ingest_subnet"
ensure_network "$probe_name" "$probe_subnet"

# Another app never joins SIGRAK's networks (D-671). Reported in the plain run too, without
# changing its exit code (deploy.sh and restore-from-backup.sh go on); --apps fails on it.
sigrak_members=0
project_list="${sigrak_projects[*]}"
for net in "$ingest_name" "$probe_name"; do
  check_members "$net" "SIGRAK's containers (compose projects ${project_list// /, })" "${sigrak_projects[@]}" ||
    sigrak_members=1
done
# sigrak-ops_upstream belongs to sigrak-ops (compose.yaml); absent where sigrak-ops never ran.
if docker network inspect "$upstream_name" >/dev/null 2>&1; then
  check_upstream "$upstream_name" "$ops_project" || sigrak_members=1
fi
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

# check_app_members <app>: members of <app>-ops-ingest other than glitchtip-ingest (compose
# project sigrak-ops, the last of OPS_SIGRAK_PROJECTS; service glitchtip-ingest) and the
# app's own containers (compose project <app>, named <app>-*). The project label tells
# <app> from a longer name such as <app>-two.
check_app_members() {
  local app="$1" net="$1-ops-ingest" member project service found=0
  while read -r member project service; do
    [[ -n "$member" ]] || continue
    [[ "$project" == "$ops_project" && "$service" == glitchtip-ingest && "$member" == "$ops_project"-glitchtip-ingest-* ]] && continue
    [[ "$project" == "$app" && "$member" == "$app"-* ]] && continue
    echo "[!!] container ${member} (compose project ${project}) is on ${net}, where only ${app}-* (compose project ${app}) and ${ops_project}-glitchtip-ingest-* (compose project ${ops_project}) belong"
    echo "NEXT: docker network disconnect ${net} ${member}, and find what connected it (its compose file)"
    found=1
  done < <(members "$net")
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
