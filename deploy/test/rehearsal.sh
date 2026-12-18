#!/usr/bin/env bash
# ok() and bad() always succeed, so "check && ok || bad" is a safe if-then-else.
# shellcheck disable=SC2015
#
# Local integration and failover rehearsal of the whole server stack (R3-09).
# Not for servers. Brings the stack up on local Docker the way a server runs it,
# with stand-ins for what only exists outside: MinIO for the S3 stores (backups,
# both file disks), a folder per "server" for /opt/apps, Host headers for the
# hostnames, and k6 sending CF-Connecting-IP as cloudflared would.
#
# One environment per server (D-497): each "server" here runs production only, as
# sigrak-1 (and sigrak-2 after a failover) does; sigrak-ops on server A watches that
# production and nothing else (D-508). Staging has its own VPS with the same
# deploy/compose.yaml plus compose.staging.yaml; the budget step checks its file.
#
#   bash deploy/test/rehearsal.sh <step>...      steps run in the order given
#
#   budget    no containers: the memory limits of production + sigrak-ops + CrowdSec
#             stay within BUDGET_MIB (default 21504 = 21 GiB, of the 24 GB of
#             sigrak-1, D-496/D-508), every reservation is below its limit (production
#             and staging), and the ops configs name no staging target
#   up        MinIO, ops networks, sigrak-ops, server A: deploy.sh with the real
#             image, backup-setup.sh, full backup, CrowdSec on the nginx log; the
#             running containers carry the limits and reservations of compose.yaml
#   seed      demo seed, R1 load data (spikes/k6/seed_r1_load.ts), exam cards
#   k6        smoke through nginx: R1 pages (tenant check) and the shared-IP lab
#             (spikes/k6/shared_ip.js); then CrowdSec must have banned nobody
#   ops       Netdata and Uptime Kuma reach their targets over the internal probe
#             network; postgres and Redis have no route out
#   check     check-app against server A's layout
#   failover  writer on server A, then server A is lost (containers killed, volumes
#             and disk removed); server B is rebuilt from the off-site backups with
#             deploy/server/restore-from-backup.sh; RTO and RPO measured (D-405),
#             k6 smoke and check-app on server B
#   drill     server C restores the off-site backups with --drill while server B runs:
#             the copy answers, writes nothing to the repositories, and is removed
#   down      removes every container, volume and network of this test
#
#   bash deploy/test/rehearsal.sh budget up seed k6 ops check failover drill down
#
# Settings: NAME (prefix of every Docker name, default r3-09), WORK (state folder,
# default ${TMPDIR:-/tmp}/<NAME>-rehearsal), IMAGE (a local build of the root
# Dockerfile, default <NAME>-sigrak:base; tagged with the checkout's 12-character
# commit), PG_IMAGE (postgres + pgBackRest image to tag as <NAME>-postgres:18-pgbackrest
# when it is missing, else deploy.sh builds it), CROWDSEC_API_PORT (default 18680).
# Needs: docker, git, k6, psql, openssl, curl, jq, node + pnpm (seed), a Redis on
# REDIS_PORT (default 16590) for the seed scripts. Docker names <NAME>-*; host ports
# 18901 (nginx), 18902 (drill copy), 18910 (MinIO), 18932 (PostgreSQL, test only),
# 18992-18997 (ops), CROWDSEC_API_PORT (CrowdSec API in a cloud session).
set -euo pipefail

repo=$(cd "$(dirname "$(readlink -f "$0")")/../.." && pwd)
NAME=${NAME:-r3-09}
WORK=${WORK:-${TMPDIR:-/tmp}/$NAME-rehearsal}
IMAGE=${IMAGE:-$NAME-sigrak:base}
CROWDSEC_API_PORT=${CROWDSEC_API_PORT:-18680}
BUDGET_MIB=${BUDGET_MIB:-21504}
PG_IMAGE=${PG_IMAGE:-}
REDIS_PORT=${REDIS_PORT:-16590}
mkdir -p "$WORK"
WORK=$(cd "$WORK" && pwd)

A=$WORK/server-a/apps # /opt/apps of the production VPS
B=$WORK/server-b/apps # /opt/apps of the standby VPS
PREFIX_A=$NAME
PREFIX_B=$NAME-sb
PREFIX_DR=$NAME-dr
OPS_PROJECT=$NAME-ops
APP_PORT=18901
PG_PORT=18932
DOMAIN=sigrak.test
S3_NET=$NAME-s3
APP_IMAGE=$NAME-sigrak
POSTGRES_IMAGE=$NAME-postgres:18-pgbackrest
minio_image=pgsty/minio:RELEASE.2026-08-04T00-00-00Z@sha256:b6bfe7239bfc83fb90d31612d9704d86039dd714f7904b3f1ad68f211e602372
mc_image=pgsty/mc:RELEASE.2026-11-12T00-00-00Z@sha256:b532278b7a3747dbab6fe45eebb40a653efa704e6758e24e9d9ec54fc96c1800
export OPS_INGEST_NETWORK=$NAME-ops-ingest OPS_PROBE_NETWORK=$NAME-ops-probe
export OPS_INGEST_SUBNET=172.31.242.0/24 OPS_PROBE_SUBNET=172.31.243.0/24
# networks.sh's member checks: the rehearsal's compose projects instead of SIGRAK's (ops last).
export OPS_UPSTREAM_NETWORK=${OPS_PROJECT}_upstream
export OPS_SIGRAK_PROJECTS="$PREFIX_A-production $PREFIX_B-production $PREFIX_DR-production $OPS_PROJECT"
results=$WORK/results.txt
touch "$results"

pass=0
fail=0
ok() {
  printf '  [ok] %s\n' "$*"
  pass=$((pass + 1))
}
bad() {
  printf '  [!!] %s\n' "$*"
  fail=$((fail + 1))
}
log() { printf '\n== %s\n' "$*"; }
result() { printf '%s %s\n' "$(date -u +%H:%M:%S)" "$*" | tee -a "$results"; }
now() { date +%s.%N; }
since() { printf '%.1f' "$(echo "$(now) - $1" | bc)"; }
secret() { openssl rand -hex 32; }
value() { sed -n "s/^$2=//p" "$1" | tail -n 1; } # value <stack.env> KEY

tag=$(git -C "$repo" rev-parse --short=12 HEAD)
extra=$WORK/compose.test.yaml

mc() {
  docker run --rm --network "$S3_NET" -v "$WORK/ca.crt:/ca.crt:ro" \
    -e MC_HOST_m="https://$(cat "$WORK/minio.user"):$(cat "$WORK/minio.pass")@minio:9000" \
    --entrypoint sh "$mc_image" -c 'mkdir -p /root/.mc/certs/CAs && cp /ca.crt /root/.mc/certs/CAs/ && mc "$@"' mc "$@"
}

# dc <apps root> <project prefix>: Compose of that server's production environment.
dc_for() {
  local apps=$1 prefix=$2
  shift 2
  APP_TAG=$(value "$apps/sigrak/production/stack.env" APP_TAG) \
    docker compose -p "$prefix-production" -f "$apps/sigrak/production/deploy/compose.yaml" \
    -f "$extra" --env-file "$apps/sigrak/production/stack.env" "$@"
}
dc_a() { dc_for "$A" "$PREFIX_A" "$@"; }
dc_b() { dc_for "$B" "$PREFIX_B" "$@"; }

# --- MinIO (TLS: pgBackRest talks HTTPS only) -----------------------------------------
start_minio() {
  docker network inspect "$S3_NET" >/dev/null 2>&1 || docker network create "$S3_NET" >/dev/null
  if [[ ! -f $WORK/ca.crt ]]; then
    mkdir -p "$WORK/certs/CAs"
    openssl req -x509 -newkey rsa:2048 -nodes -days 3 -subj /CN=minio \
      -addext "subjectAltName=DNS:minio,DNS:localhost" \
      -keyout "$WORK/certs/private.key" -out "$WORK/certs/public.crt" 2>/dev/null
    chmod 0644 "$WORK/certs/private.key"
    cp "$WORK/certs/public.crt" "$WORK/ca.crt"
    echo r309admin >"$WORK/minio.user"
    openssl rand -hex 16 >"$WORK/minio.pass"
  fi
  if [[ -z $(docker ps -q --filter "name=^$NAME-minio$") ]]; then
    docker rm -f "$NAME-minio" >/dev/null 2>&1 || true
    docker run -d --name "$NAME-minio" --network "$S3_NET" --network-alias minio \
      -p 127.0.0.1:18910:9000 -e MINIO_ROOT_USER="$(cat "$WORK/minio.user")" \
      -e MINIO_ROOT_PASSWORD="$(cat "$WORK/minio.pass")" -v "$WORK/certs:/certs:ro" \
      -v "$NAME-minio-data:/data" "$minio_image" server /data --certs-dir /certs >/dev/null
  fi
  until mc ready m >/dev/null 2>&1; do sleep 1; done
  # Off-site backup bucket with Object Lock as planned for IDCloudHost (D-430); the
  # two file disks (D-484): personal data and public files.
  mc ls m/sigrak-backup >/dev/null 2>&1 || {
    mc mb --with-lock m/sigrak-backup >/dev/null
    mc retention set --default GOVERNANCE 1d m/sigrak-backup >/dev/null
  }
  mc mb --ignore-existing m/sigrak-pribadi m/sigrak-umum >/dev/null
  ok "MinIO with TLS: buckets sigrak-backup (Object Lock), sigrak-pribadi, sigrak-umum"
}

# --- Test-only compose additions: the MinIO CA and the S3 network, and a published
#     PostgreSQL port for the seed scripts and the RPO writer. ----------------------------
write_extra() {
  cat >"$extra" <<YAML
# Local test only (deploy/test/rehearsal.sh): what a server gets from the internet.
x-test-app: &test-app
  environment:
    NODE_EXTRA_CA_CERTS: /etc/sigrak-test/ca.crt
  volumes:
    - $WORK/ca.crt:/etc/sigrak-test/ca.crt:ro
  networks:
    s3: {}
services:
  web: *test-app
  exam: *test-app
  worker-ai: *test-app
  worker-exports: *test-app
  worker-default: *test-app
  scheduler: *test-app
  migrate: *test-app
  postgres:
    environment:
      PGBACKREST_REPO2_STORAGE_CA_FILE: /etc/sigrak-test/ca.crt
    volumes:
      - $WORK/ca.crt:/etc/sigrak-test/ca.crt:ro
    networks:
      s3: {}
    ports:
      - 127.0.0.1:$PG_PORT:5432
networks:
  s3:
    name: $S3_NET
    external: true
YAML
  # Server C (drill copy) runs beside server B: no published PostgreSQL port.
  sed '/^    ports:$/,/PG_PORT\|:5432$/d' "$extra" >"$WORK/compose.drill.yaml"
}

# --- One server's /opt/apps layout (what sigrak-setup.sh makes) -------------------------
make_layout() {
  local apps=$1
  install -d "$apps/sigrak/production/flags" "$apps/sigrak/crowdsec/whitelists"
  install -d -o 101 -g 101 -m 0750 "$apps/sigrak/production/logs/nginx"
  [[ -d $apps/sigrak/src/.git ]] || git clone --quiet "$repo" "$apps/sigrak/src"
  git -C "$apps/sigrak/src" fetch --quiet origin
  git -C "$apps/sigrak/src" checkout --quiet --detach "$tag"
  ln -sfn "$apps/sigrak/src/deploy/server/check-app" "$apps/sigrak/check-app"
  printf '%s %s %s\n18997 sigrak-ops-glitchtip glitchtip.%s\n' "$APP_PORT" sigrak-production "app.$DOMAIN" "$DOMAIN" >"$apps/PORTS"
  [[ -f $apps/sigrak/crowdsec/whitelists/sigrak-sekolah.yaml ]] ||
    printf 'name: sigrak/sekolah-whitelist\ndescription: "none"\nwhitelist:\n  reason: "test"\n  ip:\n    - "127.0.0.1"\n  cidr: []\n' \
      >"$apps/sigrak/crowdsec/whitelists/sigrak-sekolah.yaml"
}

write_stack_env() {
  local apps=$1
  local env=$apps/sigrak/production/stack.env
  [[ -f $env ]] && return 0
  local monitor nofile
  monitor=$(secret)
  # nginx's open-file limit may not exceed this machine's hard limit.
  nofile=$(ulimit -Hn)
  [[ $nofile == unlimited || $nofile -gt 65536 ]] && nofile=65536
  echo "$monitor" >"$WORK/monitor.pass"
  umask 077
  cat >"$env" <<EOF
APP_ENV=production
APP_IMAGE=$APP_IMAGE
APP_TAG=
APP_PORT=$APP_PORT
EDGE_SUBNET=172.31.250.0/24
EDGE_GATEWAY=172.31.250.1
NGINX_ADDRESS=172.31.250.10
NGINX_FLAGS_DIR=$apps/sigrak/production/flags
NGINX_LOG_DIR=$apps/sigrak/production/logs/nginx
NGINX_NOFILE=$nofile
APP_DOMAIN=$DOMAIN
APP_KEY=$(secret)
LOG_LEVEL=info
POSTGRES_PASSWORD=$(secret)
DB_USER=sigrak
DB_PASSWORD=$(secret)
DB_DATABASE=sigrak
DB_APP_USER=sigrak_app_user
DB_APP_PASSWORD=$(secret)
MONITOR_DB_PASSWORD=$monitor
POSTGRES_IMAGE=$POSTGRES_IMAGE
REDIS_PASSWORD=$(secret)
REDIS_CACHE_PASSWORD=$(secret)
AI_PROVIDER=fake
MAIL_MAILER=json
STORAGE_PRIVATE_S3_ENDPOINT=https://minio:9000
STORAGE_PRIVATE_S3_REGION=us-east-1
STORAGE_PRIVATE_S3_BUCKET=sigrak-pribadi
STORAGE_PRIVATE_S3_ACCESS_KEY_ID=$(cat "$WORK/minio.user")
STORAGE_PRIVATE_S3_SECRET_ACCESS_KEY=$(cat "$WORK/minio.pass")
STORAGE_PUBLIC_S3_ENDPOINT=https://minio:9000
STORAGE_PUBLIC_S3_REGION=us-east-1
STORAGE_PUBLIC_S3_BUCKET=sigrak-umum
STORAGE_PUBLIC_S3_ACCESS_KEY_ID=$(cat "$WORK/minio.user")
STORAGE_PUBLIC_S3_SECRET_ACCESS_KEY=$(cat "$WORK/minio.pass")
OPS_INGEST_NETWORK=$OPS_INGEST_NETWORK
OPS_PROBE_NETWORK=$OPS_PROBE_NETWORK
OPS_INGEST_SUBNET=$OPS_INGEST_SUBNET
OPS_PROBE_SUBNET=$OPS_PROBE_SUBNET
BACKUP_DIR=$apps/sigrak/production/backups
BACKUP_S3_ENDPOINT=minio
BACKUP_S3_PORT=9000
BACKUP_S3_REGION=us-east-1
BACKUP_S3_BUCKET=sigrak-backup
BACKUP_S3_PREFIX=sigrak-production
BACKUP_S3_URI_STYLE=path
BACKUP_S3_KEY=$(cat "$WORK/minio.user")
BACKUP_S3_KEY_SECRET=$(cat "$WORK/minio.pass")
BACKUP_S3_CA_FILE=$WORK/ca.crt
BACKUP_PG_CIPHER_PASS=$(secret)
BACKUP_RESTIC_PASSWORD=$(secret)
BACKUP_RESTIC_HOST_PATHS=0
BACKUP_RESTIC_VOLUMES=
EOF
  umask 022
  # The password manager's copy, the only thing that survives the loss of server A.
  install -d -m 0700 "$WORK/password-manager"
  cp "$env" "$WORK/password-manager/stack.env"
}

# Environment for the backup and deploy scripts against one server.
server_env() { # apps prefix
  export SIGRAK_ROOT=$1/sigrak SIGRAK_SRC=$1/sigrak/src BACKUP_PROJECT=$2-production
  export DEPLOY_PROJECT=$2-production DEPLOY_COMPOSE_EXTRA=$extra BACKUP_DOCKER_NETWORK=$S3_NET
}

healthz_ok() { curl -fsS --max-time 5 -H "Host: app.$DOMAIN" "http://127.0.0.1:$APP_PORT/healthz"; }

# --- Memory budget (RS-39, D-508) ---------------------------------------------------------
# memory_rows <compose args...>: "service replicas limit reservation" in MiB, one service per
# line, from `docker compose config` (one-off services without a restart policy left out).
memory_rows() {
  docker compose "$@" config --format json | jq -r '
    def mib: if . == null then 0 else ((. | tonumber) / 1048576 | floor) end;
    .services | to_entries[]
    | select((.value.restart // "") != "no")
    | [.key, (.value.deploy.replicas // 1),
       (.value.deploy.resources.limits.memory | mib),
       (.value.deploy.resources.reservations.memory | mib)] | @tsv'
}

# Placeholder environment files: every variable of the example set, so config resolves.
budget_env() { # example file, output file, sed expressions...
  local from=$1 to=$2
  shift 2
  grep -E '^[A-Z0-9_]+=' "$from" | sed -E -e 's/=$/=x/' "$@" >"$to"
}

budget_check() { # label, total limit to stay under (MiB, 0 = none), rows file
  local label=$1 max=$2 rows=$3 total reserved
  total=$(awk -F'\t' '{s += $2 * $3} END {print s + 0}' "$rows")
  reserved=$(awk -F'\t' '{s += $2 * $4} END {print s + 0}' "$rows")
  awk -F'\t' '$3 == 0 {print "  [!!] " $1 ": no memory limit"}' "$rows"
  awk -F'\t' '$3 == 0 {n++} END {exit n > 0}' "$rows" && ok "$label: every service has a memory limit" || bad "$label: a service without a memory limit"
  awk -F'\t' '$4 >= $3 && $3 > 0 {n++; print "  [!!] " $1 ": reservation " $4 " MiB >= limit " $3 " MiB"} END {exit n > 0}' "$rows" &&
    ok "$label: every reservation is below its limit" || bad "$label: a reservation is not below its limit"
  result "$label: limits $total MiB ($(awk -v t="$total" 'BEGIN {printf "%.2f", t / 1024}') GiB), reservations $reserved MiB"
  if ((max > 0)); then
    ((total <= max)) && ok "$label: $total MiB <= $max MiB" || bad "$label: $total MiB > $max MiB"
  fi
}

step_budget() {
  log "budget: memory limits and reservations from the compose files"
  local d=$WORK/budget
  mkdir -p "$d"
  budget_env "$repo/deploy/stack.env.example" "$d/production.env" -e 's/^APP_TAG=x$/APP_TAG=budget/'
  budget_env "$repo/deploy/stack.env.example" "$d/staging.env" -e 's/^APP_TAG=x$/APP_TAG=budget/' -e 's/^APP_ENV=.*/APP_ENV=staging/'
  budget_env "$repo/deploy/ops/stack.env.example" "$d/ops.env"
  budget_env "$repo/deploy/crowdsec/stack.env.example" "$d/crowdsec.env"
  memory_rows -p budget-production -f "$repo/deploy/compose.yaml" --env-file "$d/production.env" >"$d/production.tsv"
  memory_rows -p budget-staging -f "$repo/deploy/compose.yaml" -f "$repo/deploy/compose.staging.yaml" \
    --env-file "$d/staging.env" >"$d/staging.tsv"
  memory_rows -p budget-ops -f "$repo/deploy/ops/compose.yaml" --env-file "$d/ops.env" --profile backup >"$d/ops.tsv"
  SIGRAK_APPS_DIR=/opt/apps memory_rows -p budget-crowdsec -f "$repo/deploy/crowdsec/compose.yaml" \
    --env-file "$d/crowdsec.env" >"$d/crowdsec.tsv"
  cat "$d/production.tsv" "$d/ops.tsv" "$d/crowdsec.tsv" >"$d/sigrak-1.tsv"
  budget_check "production" 0 "$d/production.tsv"
  cat "$d/ops.tsv" "$d/crowdsec.tsv" >"$d/ops-crowdsec.tsv"
  budget_check "sigrak-ops + CrowdSec" 0 "$d/ops-crowdsec.tsv"
  budget_check "sigrak-1 (production + sigrak-ops + CrowdSec)" "$BUDGET_MIB" "$d/sigrak-1.tsv"
  budget_check "staging (own VPS)" 0 "$d/staging.tsv"
  # sigrak-ops on sigrak-1 watches production only (D-497, D-508).
  if grep -n staging "$repo/deploy/ops/netdata/go.d/"*.conf "$repo/deploy/ops/pghero/pghero.yml" \
    "$repo/deploy/ops/stack.env.example" | grep -v '^[^:]*:[0-9]*:#'; then
    bad "sigrak-ops configs still name a staging target (lines above)"
  else
    ok "sigrak-ops configs name production targets only"
  fi
}

# limits_applied <project> <env folder>: the running containers carry the limit and the
# reservation that `docker compose config` gives for their service.
limits_applied() {
  local project=$1 dir=$2 rows cid svc want_limit want_res got
  rows=$(APP_TAG=$(value "$dir/stack.env" APP_TAG) memory_rows -p "$project" -f "$dir/deploy/compose.yaml" \
    -f "$extra" --env-file "$dir/stack.env")
  local wrong=0 seen=0
  while IFS=$'\t' read -r svc _ want_limit want_res; do
    for cid in $(docker ps -q --filter "label=com.docker.compose.project=$project" --filter "label=com.docker.compose.service=$svc"); do
      seen=$((seen + 1))
      got=$(docker inspect -f '{{.HostConfig.Memory}} {{.HostConfig.MemoryReservation}}' "$cid")
      if [[ $got != "$((want_limit * 1048576)) $((want_res * 1048576))" ]]; then
        wrong=$((wrong + 1))
        printf '  [!!] %s: memory %s, expected %s MiB limit and %s MiB reservation\n' "$svc" "$got" "$want_limit" "$want_res"
      fi
    done
  done <<<"$rows"
  ((seen > 0 && wrong == 0)) && ok "$project: $seen running containers carry their memory limit and reservation" ||
    bad "$project: $wrong of $seen containers with other memory settings"
}

# --- Steps --------------------------------------------------------------------------------
step_up() {
  log "up: MinIO, networks, sigrak-ops, server A"
  start_minio
  if ! docker image inspect "$APP_IMAGE:$tag" >/dev/null 2>&1; then
    docker image inspect "$IMAGE" >/dev/null 2>&1 || {
      bad "image $IMAGE not found (build the root Dockerfile first)"
      return 1
    }
    docker tag "$IMAGE" "$APP_IMAGE:$tag"
  fi
  if [[ -n $PG_IMAGE ]] && ! docker image inspect "$POSTGRES_IMAGE" >/dev/null 2>&1; then
    docker tag "$PG_IMAGE" "$POSTGRES_IMAGE"
  fi
  write_extra
  bash "$repo/deploy/ops/networks.sh"
  for net in "$OPS_INGEST_NETWORK" "$OPS_PROBE_NETWORK"; do
    [[ $(docker network inspect -f '{{.Internal}}' "$net") == true ]] && ok "$net is internal" || bad "$net is not internal"
  done
  start_ops
  make_layout "$A"
  write_stack_env "$A"
  server_env "$A" "$PREFIX_A"
  local t0
  t0=$(now)
  bash "$A/sigrak/src/deploy/server/deploy.sh" production "$tag"
  result "server A: first deploy of $tag (empty volumes): $(since "$t0") s"
  healthz_ok >/dev/null && ok "/healthz through nginx" || bad "/healthz through nginx"
  limits_applied "$PREFIX_A-production" "$A/sigrak/production"
  t0=$(now)
  bash "$A/sigrak/src/deploy/server/backup-setup.sh" production --no-timers
  bash "$A/sigrak/src/deploy/server/backup-db.sh" production full
  result "server A: backup-setup.sh + first full backup: $(since "$t0") s"
  dc_a exec -T web node ace storage:check && ok "storage:check (both disks on MinIO)" || bad "storage:check"
  start_crowdsec
}

start_ops() {
  local env=$WORK/ops.env
  [[ -f $WORK/monitor.pass ]] || secret >"$WORK/monitor.pass"
  if [[ ! -f $env ]]; then
    umask 077
    cat >"$env" <<EOF
GLITCHTIP_PORT=18997
UPTIME_KUMA_PORT=18996
NETDATA_PORT=18995
PORTAINER_PORT=18994
PGHERO_PORT=18993
BACKREST_PORT=18992
OPS_SERVER_LABEL=$NAME
GLITCHTIP_HOSTNAME=glitchtip.$DOMAIN
GLITCHTIP_SECRET_KEY=$(secret)
GLITCHTIP_DB_PASSWORD=$(secret)
MONITOR_DB_PASSWORD=$(cat "$WORK/monitor.pass")
APP_DB_NAME=sigrak
PRODUCTION_DB_HOST=$PREFIX_A-production-postgres-1
OPS_INGEST_NETWORK=$OPS_INGEST_NETWORK
OPS_PROBE_NETWORK=$OPS_PROBE_NETWORK
EOF
    umask 022
  fi
  # This container has no shared mount propagation for / (R3-07 note): plain ro.
  cat >"$WORK/ops.override.yaml" <<'YAML'
services:
  netdata:
    volumes:
      - /:/host/root:ro
YAML
  docker compose -p "$OPS_PROJECT" -f "$repo/deploy/ops/compose.yaml" -f "$WORK/ops.override.yaml" \
    --env-file "$env" up -d --wait --wait-timeout 300 >/dev/null
  ok "sigrak-ops ($OPS_PROJECT) healthy: $(docker compose -p "$OPS_PROJECT" -f "$repo/deploy/ops/compose.yaml" --env-file "$env" ps --format '{{.Service}}' | sort | tr '\n' ' ')"
}

crowdsec() {
  local files=(-f "$repo/deploy/crowdsec/compose.yaml")
  [[ -f $WORK/crowdsec.override.yaml ]] && files+=(-f "$WORK/crowdsec.override.yaml")
  SIGRAK_APPS_DIR=$A docker compose -p "$PREFIX_A-crowdsec" "${files[@]}" "$@"
}

start_crowdsec() {
  # The hub is downloaded at start; in a cloud session only the host network reaches
  # the proxy (as in deploy/crowdsec/test/run.sh).
  if [[ -n ${HTTPS_PROXY:-${https_proxy:-}} ]]; then
    cat >"$WORK/crowdsec.local.yaml" <<YAML
api:
  server:
    listen_uri: 127.0.0.1:$CROWDSEC_API_PORT
  client:
    credentials_path: /etc/crowdsec/local_api_credentials.yaml
prometheus:
  enabled: false
YAML
    cat >"$WORK/crowdsec.override.yaml" <<YAML
services:
  crowdsec:
    network_mode: host
    environment:
      HTTPS_PROXY: "${HTTPS_PROXY:-${https_proxy:-}}"
      NO_PROXY: "127.0.0.1,localhost"
      SSL_CERT_FILE: /session-ca.crt
      LOCAL_API_URL: http://127.0.0.1:$CROWDSEC_API_PORT
    volumes:
      - ${SESSION_CA:-/root/.ccr/ca-bundle.crt}:/session-ca.crt:ro
      - $WORK/crowdsec.local.yaml:/etc/crowdsec/config.yaml.local:ro
YAML
  fi
  CROWDSEC_CONFIG_HASH="$NAME" crowdsec up -d --wait --wait-timeout 240 >/dev/null
  ok "CrowdSec reads $A/sigrak/production/logs/nginx"
}

step_seed() {
  log "seed: demo data, R1 load data, exam cards (from the checkout, straight to PostgreSQL)"
  local env=$A/sigrak/production/stack.env t0
  t0=$(now)
  (
    cd "$repo"
    export NODE_ENV=development TZ=UTC APP_KEY DB_HOST=127.0.0.1 DB_PORT=$PG_PORT REDIS_HOST=127.0.0.1 REDIS_PORT
    export REDIS_PASSWORD='' REDIS_CACHE_HOST='' DB_USER DB_PASSWORD DB_DATABASE DB_APP_USER DB_APP_PASSWORD
    APP_KEY=$(value "$env" APP_KEY)
    # As the superuser: seed_r1_load.ts sets the app login's attributes, which the
    # database owner (not a superuser on the server, R3-03) may not.
    DB_USER=postgres DB_PASSWORD=$(value "$env" POSTGRES_PASSWORD) DB_DATABASE=$(value "$env" DB_DATABASE)
    DB_APP_USER=$(value "$env" DB_APP_USER) DB_APP_PASSWORD=$(value "$env" DB_APP_PASSWORD)
    node ace db:seed --connection=owner
    node ace layers:import-catalog --activate
    node --import=@poppinss/ts-exec spikes/k6/seed_r1_load.ts "$WORK/load-users.json"
    node --import=@poppinss/ts-exec spikes/k6/seed_exam_cards.ts
  )
  # The stack's caches were filled before the seed.
  dc_a exec -T redis-cache sh -c 'redis-cli FLUSHALL' >/dev/null
  result "seed: $(since "$t0") s; $(dc_a exec -T postgres psql -U postgres -d sigrak -XAtc "SELECT count(*) FROM schools") schools, $(dc_a exec -T postgres psql -U postgres -d sigrak -XAtc "SELECT count(*) FROM users") users"
}

k6_run() { # name, k6 args...
  local name=$1
  shift
  if k6 run --quiet --summary-export "$WORK/k6-$name.json" "$@" >"$WORK/k6-$name.log" 2>&1; then
    ok "k6 $name: thresholds met"
  else
    bad "k6 $name: thresholds failed (see $WORK/k6-$name.log)"
  fi
  local reqs failed p95
  reqs=$(jq -r '.metrics.http_reqs.count' "$WORK/k6-$name.json")
  failed=$(jq -r '.metrics.http_req_failed.value' "$WORK/k6-$name.json")
  p95=$(jq -r '.metrics.http_req_duration["p(95)"]' "$WORK/k6-$name.json")
  result "k6 $name: $reqs requests, failed rate $failed, p95 $(printf '%.0f' "$p95") ms, checks $(jq -r '.metrics.checks.value' "$WORK/k6-$name.json")"
}

step_k6() {
  local server=${1:-A}
  log "k6 smoke through nginx (server $server, 127.0.0.1:$APP_PORT, CF-Connecting-IP)"
  local common=(-e "TARGET=http://127.0.0.1:$APP_PORT" -e "APP_HOST=app.$DOMAIN")
  k6_run "pages-$server" "${common[@]}" -e R1=1 -e "USERS_FILE=$WORK/load-users.json" \
    -e PAGE_VUS="${PAGE_VUS:-30}" -e OPERATOR_VUS="${OPERATOR_VUS:-5}" -e HOLD="${HOLD:-1m}" \
    -e LOGIN_RATE=1 -e LOGIN_DURATION=90s "$repo/spikes/k6/pages.js"
  k6_run "shared-ip-$server" "${common[@]}" -e SCHOOL_IP=203.0.113.10 "$repo/spikes/k6/shared_ip.js"
  local tenant
  tenant=$(jq -r '.metrics.tenant_own_school.value // "n/a"' "$WORK/k6-pages-$server.json")
  [[ $tenant == 1 ]] && ok "tenant_own_school = 100 %" || bad "tenant_own_school = $tenant"
  if [[ $server == A ]]; then
    local log_file=$A/sigrak/production/logs/nginx/access.json.log
    grep -q '"remote_addr":"203.0.113.10"' "$log_file" && ok "nginx JSON log has the lab's real IP" || bad "lab IP missing in $log_file"
    sleep 15 # CrowdSec reads the file every few seconds
    local decisions
    decisions=$(crowdsec exec -T crowdsec cscli decisions list -o raw 2>/dev/null | grep -c ',ban,' || true)
    [[ $decisions == 0 ]] && ok "CrowdSec: no bans after the smoke (shared IP not blocked)" || bad "CrowdSec banned $decisions IP(s)"
    result "CrowdSec decisions after the smoke: $decisions; nginx 429 answers: $(grep -c '"status":"429"' "$log_file" || true)"
    # Host config and the environment folder (deploys.log names the running tag).
    server_env "$A" "$PREFIX_A"
    bash "$A/sigrak/src/deploy/server/backup-files.sh" production >/dev/null && ok "backup-files.sh (restic)" || bad "backup-files.sh"
  fi
}

step_ops() {
  log "ops: probes over the internal probe network"
  local kuma netdata
  kuma=$(docker ps -q --filter "label=com.docker.compose.project=$OPS_PROJECT" --filter label=com.docker.compose.service=uptime-kuma)
  netdata=$(docker ps -q --filter "label=com.docker.compose.project=$OPS_PROJECT" --filter label=com.docker.compose.service=netdata)
  docker exec "$kuma" curl -fsS -o /dev/null --max-time 5 "http://$PREFIX_A-production-nginx-1:8081/nginx_status" &&
    ok "Uptime Kuma -> nginx stub_status (8081)" || bad "Uptime Kuma -> nginx stub_status"
  docker exec "$kuma" curl -fsS -o /dev/null --max-time 5 -H "Host: app.$DOMAIN" "http://$PREFIX_A-production-nginx-1:80/healthz" &&
    ok "Uptime Kuma -> nginx :80 /healthz" || bad "Uptime Kuma -> nginx :80 /healthz"
  local svc port
  for pair in pgbouncer:6432 postgres:5432 redis:6379 redis-cache:6379; do
    svc=${pair%:*}
    port=${pair#*:}
    docker exec "$kuma" bash -c "exec 3<>/dev/tcp/$PREFIX_A-production-$svc-1/$port" 2>/dev/null &&
      ok "Uptime Kuma -> $svc:$port (TCP)" || bad "Uptime Kuma -> $svc:$port"
  done
  docker exec "$netdata" curl -fsS -o /dev/null --max-time 5 "http://$PREFIX_A-production-nginx-1:8081/nginx_status" &&
    ok "Netdata -> nginx stub_status" || bad "Netdata -> nginx stub_status"
  dc_a exec -T web wget -q -O /dev/null -T 5 http://glitchtip:8000/_health/ &&
    ok "web -> GlitchTip (glitchtip:8000 over the internal ingest network)" || bad "web -> GlitchTip"
  # Any HTTP answer from Slack's webhook host proves the way out (no -f: the bare path is a 4xx).
  docker exec "$netdata" curl -sS -o /dev/null --max-time 10 https://hooks.slack.com/ >/dev/null 2>&1 ||
    docker exec "$netdata" sh -c 'awk "\$2 == \"00000000\"" /proc/net/route | grep -q .' &&
    ok "Netdata keeps a route out (ops network) for alerts" || bad "Netdata has no route out"
  local route
  for svc in postgres redis redis-cache pgbouncer; do
    route=$(dc_a exec -T "$svc" cat /proc/net/route | awk '$2 == "00000000" {print $1}' | tr '\n' ' ')
    case $svc in
      postgres) [[ -n $route ]] && ok "postgres has a default route (egress for pgBackRest)" || bad "postgres has no route out" ;;
      *) [[ -z $route ]] && ok "$svc has no default route" || bad "$svc has a default route via $route" ;;
    esac
  done
  # The test network gives postgres one more route here; the egress one must win.
  local pg_net
  pg_net=$(docker inspect -f '{{range $k, $v := .NetworkSettings.Networks}}{{$k}}={{$v.Gateway}} {{end}}' "$PREFIX_A-production-postgres-1")
  result "postgres networks: $pg_net"
}

step_check() {
  local apps=${1:-$A} prefix=${2:-$PREFIX_A}
  log "restore drill and check-app on $(basename "$(dirname "$apps")")"
  server_env "$apps" "$prefix"
  local t0 out
  t0=$(now)
  bash "$apps/sigrak/src/deploy/server/restore-drill.sh" production && ok "restore-drill.sh" || bad "restore-drill.sh"
  result "restore drill ($(basename "$(dirname "$apps")")): $(since "$t0") s; $(cat "$apps/sigrak/production/backups/state/restore-drill.json" 2>/dev/null)"
  out=$(APPS_ROOT=$apps SIGRAK_PROJECT_PREFIX=$prefix bash "$apps/sigrak/check-app" 2>&1) || true
  echo "$out"
  printf '%s\n' "$out" >"$WORK/check-app-$(basename "$(dirname "$apps")").txt"
  grep -q 'production: .* container(s) running and healthy' <<<"$out" && ok "check-app: containers healthy" || bad "check-app: containers"
  grep -q 'production: WAL archiving keeps up' <<<"$out" && ok "check-app: WAL archiving keeps up" || bad "check-app: WAL"
  grep -q 'production: no pending migrations' <<<"$out" && ok "check-app: no pending migrations" || bad "check-app: migrations"
  grep -q 'GlitchTip answers' <<<"$out" && ok "check-app: GlitchTip answers" || bad "check-app: GlitchTip"
  grep -q 'Restore drill: last one' <<<"$out" && ok "check-app: restore drill recorded" || bad "check-app: restore drill"
}

step_failover() {
  log "failover: writer, loss of server A, restore on server B"
  local env=$A/sigrak/production/stack.env pgpass writer_log=$WORK/writer.log
  pgpass=$(value "$env" POSTGRES_PASSWORD)
  PGPASSWORD=$pgpass psql -h 127.0.0.1 -p "$PG_PORT" -U postgres -d sigrak -XAtqc \
    "CREATE TABLE IF NOT EXISTS dr_probe (id bigserial PRIMARY KEY, at timestamptz NOT NULL DEFAULT clock_timestamp())"
  : >"$writer_log"
  # Each committed row is logged on the host the moment its INSERT returns.
  (
    while :; do
      PGPASSWORD=$pgpass psql -h 127.0.0.1 -p "$PG_PORT" -U postgres -d sigrak -XAtqc \
        "INSERT INTO dr_probe DEFAULT VALUES RETURNING id || ' ' || to_char(at AT TIME ZONE 'UTC', 'YYYY-MM-DD\"T\"HH24:MI:SS.MS')" \
        >>"$writer_log" 2>/dev/null || true
      sleep 0.2
    done
  ) &
  local writer=$!
  sleep "${WRITE_SECONDS:-150}"

  # --- Disaster: power and disk of server A are gone. -----------------------------------
  local lost_at last_committed
  docker ps -q --filter "label=com.docker.compose.project=$PREFIX_A-production" | xargs -r docker kill >/dev/null
  lost_at=$(now)
  kill "$writer" 2>/dev/null || true
  wait "$writer" 2>/dev/null || true
  last_committed=$(tail -n 1 "$writer_log")
  result "server A lost at $(date -u -d "@${lost_at%.*}" +%H:%M:%S) UTC; last committed probe row: $last_committed ($(wc -l <"$writer_log") rows written)"
  server_env "$A" "$PREFIX_A"
  dc_a down -v --remove-orphans >/dev/null 2>&1 || true
  crowdsec down -v >/dev/null 2>&1 || true
  rm -rf "$A"
  ok "server A: containers killed, volumes and /opt/apps removed (MinIO is all that is left)"

  # --- Server B: the standby, prepared as the guide says (setup, stack.env). ------------
  local t0 t_restore
  t0=$(now)
  make_layout "$B"
  install -m 0600 "$WORK/password-manager/stack.env" "$B/sigrak/production/stack.env"
  # Same secrets, this server's folders (on real servers both are /opt/apps).
  sed -i "s|$A|$B|g" "$B/sigrak/production/stack.env"
  # The tag that ran: deploys.log of server A from the off-site restic repository.
  local old_tag
  old_tag=$(docker run --rm --network "$S3_NET" -e RESTIC_PASSWORD="$(value "$B/sigrak/production/stack.env" BACKUP_RESTIC_PASSWORD)" \
    -e AWS_ACCESS_KEY_ID="$(cat "$WORK/minio.user")" -e AWS_SECRET_ACCESS_KEY="$(cat "$WORK/minio.pass")" \
    -v "$WORK/ca.crt:/ca.crt:ro" restic/restic:0.20.0 --cacert /ca.crt --no-cache --no-lock \
    -r s3:https://minio:9000/sigrak-backup/sigrak-production/restic \
    dump latest "/host$A/sigrak/production/deploys.log" 2>/dev/null | tail -n 1 | cut -d' ' -f2 || true)
  [[ $old_tag =~ ^[0-9a-f]{12}$ ]] && ok "tag from deploys.log in restic: $old_tag" || {
    bad "no tag from restic (got '$old_tag'); using $tag"
    old_tag=$tag
  }
  server_env "$B" "$PREFIX_B"
  t_restore=$(now)
  bash "$B/sigrak/src/deploy/server/restore-from-backup.sh" production "$old_tag" | tee "$WORK/restore.log"
  local restored_s ready_at
  restored_s=$(since "$t_restore")
  until healthz_ok >/dev/null 2>&1; do sleep 1; done
  ready_at=$(now)
  # A real page: one load teacher signs in through nginx.
  local cookies=$WORK/cookies.txt code
  rm -f "$cookies"
  code=$(curl -s -o /dev/null -w '%{http_code}' -c "$cookies" -H "Host: app.$DOMAIN" -H 'CF-Connecting-IP: 198.51.100.20' "http://127.0.0.1:$APP_PORT/masuk")
  [[ $code == 200 ]] && ok "server B: /masuk 200 through nginx" || bad "server B: /masuk $code"

  local newest lost_rows lost_s
  newest=$(dc_b exec -T postgres psql -U postgres -d sigrak -XAtc \
    "SELECT max(id) || ' ' || to_char(max(at) AT TIME ZONE 'UTC', 'YYYY-MM-DD\"T\"HH24:MI:SS.MS') FROM dr_probe")
  lost_rows=$((${last_committed%% *} - ${newest%% *}))
  lost_s=$(python3 -I -c "import datetime as d,sys
f=lambda s: d.datetime.strptime(s,'%Y-%m-%dT%H:%M:%S.%f')
print(round((f(sys.argv[1])-f(sys.argv[2])).total_seconds(),1))" "${last_committed#* }" "${newest#* }")
  result "RPO: newest restored row $newest; lost $lost_rows rows = $lost_s s of writes (target <= 300 s, D-405)"
  result "RTO (technical part): restore-from-backup.sh $restored_s s; server A lost -> /healthz on server B $(printf '%.1f' "$(echo "$ready_at - $lost_at" | bc)") s (includes $(printf '%.1f' "$(echo "$t_restore - $t0" | bc)") s of layout and stack.env)"
  grep -E '^\s+\[ok\].*\([0-9]+ s\)' "$WORK/restore.log" | sed 's/^ */  restore step: /' | tee -a "$results"
  (($(printf '%.0f' "$lost_s") <= 300)) && ok "RPO within 5 min" || bad "RPO above 5 min"

  # --- After the restore: backups again, smoke, check-app. ------------------------------
  t0=$(now)
  bash "$B/sigrak/src/deploy/server/backup-setup.sh" production --no-timers
  bash "$B/sigrak/src/deploy/server/backup-db.sh" production full
  result "server B: backup-setup.sh + full backup on the new timeline: $(since "$t0") s"
  PAGE_VUS=10 OPERATOR_VUS=2 HOLD=20s step_k6 B
  step_check "$B" "$PREFIX_B"
}

step_drill() {
  log "drill: server C restores while server B keeps running"
  local C=$WORK/server-c/apps env t0 before after code
  make_layout "$C"
  env=$C/sigrak/production/stack.env
  install -m 0600 "$B/sigrak/production/stack.env" "$env"
  # Same secrets; this machine's other folders, port and subnet (two servers in one Docker).
  sed -i -e "s|$B|$C|g" -e 's/^APP_PORT=.*/APP_PORT=18902/' -e 's/172\.31\.250\./172.31.251./g' \
    -e 's/^MAIL_MAILER=.*/MAIL_MAILER=json/' "$env"
  write_extra
  before=$(dc_b exec -T -u postgres postgres pgbackrest --stanza=sigrak --repo=2 info --output=json | jq -r '.[0].archive[-1].max')
  server_env "$C" "$PREFIX_DR"
  export DEPLOY_COMPOSE_EXTRA=$WORK/compose.drill.yaml
  t0=$(now)
  bash "$C/sigrak/src/deploy/server/restore-from-backup.sh" production "$(value "$env" APP_TAG)" --drill | tail -n 4
  result "drill on server C (restore-from-backup.sh --drill): $(since "$t0") s"
  code=$(curl -s -o /dev/null -w '%{http_code}' -H "Host: app.$DOMAIN" http://127.0.0.1:18902/healthz)
  [[ $code == 200 ]] && ok "drill copy answers /healthz on its own port" || bad "drill copy /healthz $code"
  local mode
  mode=$(docker exec -u postgres "$PREFIX_DR-production-postgres-1" psql -XAtc 'SHOW archive_mode')
  [[ $mode == off ]] && ok "drill copy: archive_mode=off" || bad "drill copy: archive_mode=$mode"
  # Server B keeps archiving on its timeline; the drill must add no timeline of its own.
  sleep 70 # longer than archive_timeout: a copy that archived would have pushed by now
  after=$(dc_b exec -T -u postgres postgres pgbackrest --stanza=sigrak --repo=2 info --output=json | jq -r '.[0].archive[-1].max')
  [[ ${after:0:8} == "${before:0:8}" ]] && ok "repo2: no new timeline from the drill (newest WAL $before -> $after)" ||
    bad "repo2 got another timeline during the drill ($before -> $after)"
  APP_TAG=$(value "$env" APP_TAG) docker compose -p "$PREFIX_DR-production" -f "$C/sigrak/production/deploy/compose.yaml" \
    -f "$WORK/compose.drill.yaml" --env-file "$env" down -v >/dev/null 2>&1
  rm -rf "$WORK/server-c"
  ok "drill copy removed"
}

step_down() {
  log "down: remove everything of this test"
  local p
  for p in "$PREFIX_A-production" "$PREFIX_B-production" "$PREFIX_DR-production" "$PREFIX_A-crowdsec" "$OPS_PROJECT"; do
    docker ps -aq --filter "label=com.docker.compose.project=$p" | xargs -r docker rm -f >/dev/null
    docker volume ls -q --filter "label=com.docker.compose.project=$p" | xargs -r docker volume rm >/dev/null
    docker network ls -q --filter "label=com.docker.compose.project=$p" | xargs -r docker network rm >/dev/null
  done
  docker rm -f "$NAME-minio" sigrak-drill-production >/dev/null 2>&1 || true
  docker volume rm -f "$NAME-minio-data" sigrak-drill-production sigrak-restic-cache >/dev/null 2>&1 || true
  for n in "$S3_NET" "$OPS_INGEST_NETWORK" "$OPS_PROBE_NETWORK"; do docker network rm "$n" >/dev/null 2>&1 || true; done
  docker image rm "$APP_IMAGE:$tag" >/dev/null 2>&1 || true
  rm -rf "$WORK/server-a" "$WORK/server-b" "$WORK/server-c"
  ok "containers, volumes and networks of $NAME-* removed (results stay in $WORK)"
}

[[ $# -gt 0 ]] || {
  sed -n '3,50p' "$0"
  exit 2
}
for step in "$@"; do
  case $step in
    budget | up | seed | k6 | ops | check | failover | drill | down) "step_$step" ;;
    *)
      echo "unknown step: $step" >&2
      exit 2
      ;;
  esac
done
echo
echo "passed: $pass, failed: $fail (results: $results)"
((fail == 0))
