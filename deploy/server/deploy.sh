#!/usr/bin/env bash
#
# Deploys one image tag of SIGRAK to one environment on this server (D-415,
# docs/server/compose-and-processes.md "Deploy").
#
#   sudo deploy.sh <production|staging> <tag>       deploy that image
#   sudo deploy.sh <production|staging> --rollback  go back to the previous tag
#
# <tag> is the 12-character commit the image was built from
# (ghcr.io/arumiforge/sigrak:<tag>). Steps:
#   1. Takes deploy/ from that commit of the checkout in /opt/apps/sigrak/src into
#      /opt/apps/sigrak/<env>/releases/<tag>/, so the compose file, nginx and
#      database config always match the image, and copies it to the fixed folder
#      /opt/apps/sigrak/<env>/deploy that Compose reads (put back if the deploy fails).
#   2. Pulls the image (if not here yet).
#   3. Backup hook: deploy/server/backup-pre-deploy.sh <env> from that release
#      (backup task R3-05) or $DEPLOY_BACKUP_COMMAND. Production refuses to go on
#      without one unless --no-backup is given.
#   4. Makes the networks shared with sigrak-ops (deploy/ops/networks.sh, when
#      present; containers it reports on them are shown as a warning and do not stop
#      the deploy, D-671), starts PostgreSQL, PgBouncer and both Redis (PostgreSQL and PgBouncer are
#      restarted only when their config files changed), then makes sure the
#      database roles exist with the passwords from stack.env.
#   5. `migrate` (as the owner, straight to PostgreSQL), then the `curriculum`
#      role: region import, curriculum import and publish (safe to repeat, D-482,
#      D-492). Migrations must work with the
#      previous release too (add first, remove one release later): old web
#      replicas keep serving while they run. Migrations are never rolled back;
#      restore the backup instead.
#   6. Rolls web and exam one replica at a time: start one new replica, wait for
#      its healthcheck, let nginx find it (DNS, 5 s), stop one old replica
#      (SIGTERM, requests in flight finish). /healthz keeps answering.
#   7. `up -d --wait` for everything else (workers, scheduler, nginx; nginx is
#      restarted only when its files changed), then waits for /healthz through
#      nginx on 127.0.0.1:APP_PORT.
#   8. Writes APP_TAG to stack.env, keeps the old tag in previous-tag (one-command
#      rollback), removes images and releases older than the previous one.
#
# A rollback skips the backup, migrations and curriculum steps.
#
# Settings (environment, all optional):
#   SIGRAK_ROOT            /opt/apps/sigrak (default)
#   SIGRAK_SRC             <SIGRAK_ROOT>/src (git checkout of the repository)
#   DEPLOY_BACKUP_COMMAND  backup command when the release has no backup hook
#                          (also read from stack.env)
#   DEPLOY_WAIT_TIMEOUT    seconds to wait for a healthy service (default 300)
#   DEPLOY_PROJECT         Compose project name (default sigrak-<env>; local tests only)
#   DEPLOY_COMPOSE_EXTRA   more compose files, space separated, added after the
#                          release's (local tests only, e.g. a test S3 CA)
#
# Day-to-day commands for the same environment (after a deploy):
#   e=/opt/apps/sigrak/production   # readable by root only, hence sudo
#   dc() { sudo docker compose -p sigrak-production -f "$e/deploy/compose.yaml" --env-file "$e/stack.env" "$@"; }
#   (staging: -p sigrak-staging, and -f "$e/deploy/compose.staging.yaml" after compose.yaml)
set -euo pipefail

usage() {
  echo "usage: $0 <production|staging> <tag>|--rollback [--no-backup]" >&2
  exit 2
}

ok() { echo "[ok] $*"; }
info() { echo "[--] $*"; }
fail() {
  echo "[!!] $*" >&2
  exit 1
}

# --- Arguments --------------------------------------------------------------
[[ $# -ge 2 ]] || usage
env_name=$1
target=$2
shift 2
skip_backup=0
for arg in "$@"; do
  case "$arg" in
    --no-backup) skip_backup=1 ;;
    *) usage ;;
  esac
done

case "$env_name" in
  production | staging) ;;
  *) usage ;;
esac

root=${SIGRAK_ROOT:-/opt/apps/sigrak}
src=${SIGRAK_SRC:-$root/src}
env_dir=$root/$env_name
stack_env=$env_dir/stack.env
project=${DEPLOY_PROJECT:-sigrak-$env_name}
wait_timeout=${DEPLOY_WAIT_TIMEOUT:-300}

for tool in docker git jq curl flock tar; do
  command -v "$tool" >/dev/null || fail "$tool is not installed"
done
[[ -f $stack_env ]] || fail "$stack_env not found. NEXT: sudo bash $src/deploy/server/sigrak-setup.sh, or copy deploy/stack.env.example and fill it"
if [[ $(stat -c %a "$stack_env") != 600 ]]; then
  info "$stack_env should be mode 600. NEXT: sudo chmod 600 $stack_env"
fi

# Reads one KEY=value from stack.env (the last one wins, as in Compose).
stack_value() {
  sed -n "s/^$1=//p" "$stack_env" | tail -n 1
}

[[ $(stack_value APP_ENV) == "$env_name" ]] || fail "APP_ENV in $stack_env is not $env_name"
image=$(stack_value APP_IMAGE)
image=${image:-ghcr.io/arumiforge/sigrak}
current_tag=$(stack_value APP_TAG)
backup_command=${DEPLOY_BACKUP_COMMAND:-$(stack_value DEPLOY_BACKUP_COMMAND)}

rollback=0
if [[ $target == --rollback ]]; then
  rollback=1
  [[ -s $env_dir/previous-tag ]] || fail "no previous tag in $env_dir/previous-tag"
  tag=$(<"$env_dir/previous-tag")
else
  tag=$target
fi
[[ $tag =~ ^[0-9a-f]{12}$ ]] || fail "tag must be the 12-character commit, got '$tag'"

# One deploy per environment at a time.
exec 9>"$env_dir/.deploy.lock"
flock -n 9 || fail "another deploy of $env_name is running"

started=$(date +%s)
echo "Deploy $project: ${current_tag:-none} -> $tag$([[ $rollback == 1 ]] && echo ' (rollback)')"

on_exit() {
  local status=$?
  [[ $status == 0 ]] && return
  echo "[!!] deploy of $tag stopped (exit $status); stack.env still names ${current_tag:-no tag}." >&2
  # deploy/ holds the config that matches stack.env again.
  if [[ ${deploy_dir_changed:-0} == 1 && -n ${old_release:-} && -d $old_release ]]; then
    sync_deploy_dir "$old_release"
  fi
  if [[ -n $current_tag ]]; then
    echo "NEXT: check \`dc ps\` and \`dc logs --tail=200 <service>\`; to return fully: sudo $0 $env_name $current_tag   (dc: docs/server/compose-and-processes.md)" >&2
  fi
}
trap on_exit EXIT

# --- 1. Config from the same commit as the image ------------------------------
release=$env_dir/releases/$tag
if [[ ! -f $release/compose.yaml ]]; then
  [[ -d $src/.git ]] || fail "$src is not a git checkout"
  if ! git -C "$src" cat-file -e "$tag^{commit}" 2>/dev/null; then
    git -C "$src" fetch --quiet origin
  fi
  git -C "$src" cat-file -e "$tag^{commit}" 2>/dev/null || fail "commit $tag not found in $src"
  tmp_release=$(mktemp -d "$env_dir/releases.tmp.XXXXXX")
  git -C "$src" archive "$tag" deploy | tar -x -C "$tmp_release" --strip-components=1
  chmod 755 "$tmp_release"
  mkdir -p "$env_dir/releases"
  rm -rf "$release"
  mv "$tmp_release" "$release"
fi
ok "config of $tag in $release"

# Compose always reads the config from the fixed folder <env>/deploy, a copy of
# the release made in place: the bind mounts of postgres, pgbouncer and nginx
# keep the same source path, so those containers are only recreated when their
# files changed, and a running container never sees its config folder vanish
# (a link to a release folder would, once old releases are removed).
old_release=
if [[ -n $current_tag && -f $env_dir/releases/$current_tag/compose.yaml ]]; then
  old_release=$env_dir/releases/$current_tag
fi
sync_deploy_dir() {
  local from=$1 to=$env_dir/deploy file
  # A link from an earlier layout is replaced by a real folder.
  [[ -L $to ]] && rm -f "$to"
  mkdir -p "$to"
  chmod 755 "$to"
  # cp writes into existing files (same inode), so single-file mounts see it too.
  cp -R "$from/." "$to/"
  (cd "$to" && find . -type f) | while read -r file; do
    [[ -e $from/$file ]] || rm -f "$to/$file"
  done
}

# True when a mounted config folder differs between the running and the new release.
config_changed() {
  [[ -n $old_release && -d $old_release ]] || return 1
  local dir
  for dir in "$@"; do
    diff -rq "$old_release/$dir" "$release/$dir" >/dev/null 2>&1 || return 0
  done
  return 1
}

compose_files=(-f "$env_dir/deploy/compose.yaml")
if [[ $env_name == staging ]]; then
  compose_files+=(-f "$env_dir/deploy/compose.staging.yaml")
fi
extra_files=()
for file in ${DEPLOY_COMPOSE_EXTRA:-}; do
  extra_files+=(-f "$file")
done
compose_files+=("${extra_files[@]}")

# The new tag wins over stack.env's APP_TAG until the deploy succeeds.
export APP_TAG=$tag
dc() {
  docker compose -p "$project" "${compose_files[@]}" --env-file "$stack_env" "$@"
}
release_files=(-f "$release/compose.yaml")
[[ $env_name == staging ]] && release_files+=(-f "$release/compose.staging.yaml")
release_files+=("${extra_files[@]}")
docker compose -p "$project" "${release_files[@]}" --env-file "$stack_env" config --quiet ||
  fail "compose config of $tag is not valid with $stack_env"
deploy_dir_changed=1
sync_deploy_dir "$release"
# Folder of nginx's flag files (maintenance switch, R3-04): nginx runs as its own
# user and must be able to read it.
flags_dir=$(stack_value NGINX_FLAGS_DIR)
if [[ -n $flags_dir ]]; then
  mkdir -p "$flags_dir"
  chmod 755 "$flags_dir"
fi
# nginx's JSON access log for CrowdSec (R3-06): written by the nginx user (uid 101).
log_dir=$(stack_value NGINX_LOG_DIR)
if [[ -n $log_dir && ! -d $log_dir ]]; then
  mkdir -p "$log_dir"
  chmod 750 "$log_dir"
  chown 101:101 "$log_dir"
fi

# --- 2. Image ---------------------------------------------------------------------
if ! docker image inspect "$image:$tag" >/dev/null 2>&1; then
  docker pull --quiet "$image:$tag" >/dev/null || fail "cannot pull $image:$tag. NEXT: sudo docker login ghcr.io on this server"
fi
ok "image $image:$tag"

postgres_running() {
  [[ -n $(dc ps --status running --quiet postgres 2>/dev/null) ]]
}

# --- 3. Backup ----------------------------------------------------------------------
if [[ $rollback == 1 ]]; then
  info "rollback: no backup, migrations or curriculum steps"
elif ! postgres_running; then
  info "no running database yet (first deploy): nothing to back up"
elif [[ $skip_backup == 1 ]]; then
  info "backup skipped (--no-backup)"
elif [[ -x $release/server/backup-pre-deploy.sh ]]; then
  "$release/server/backup-pre-deploy.sh" "$env_name"
  ok "backup before deploy"
elif [[ -n $backup_command ]]; then
  bash -c "$backup_command"
  ok "backup before deploy ($backup_command)"
elif [[ $env_name == production ]]; then
  fail "no backup hook (deploy/server/backup-pre-deploy.sh or DEPLOY_BACKUP_COMMAND). NEXT: set one up, or rerun with --no-backup after a manual backup"
else
  info "no backup hook on staging; going on"
fi

# --- 4. Data services and roles --------------------------------------------------------
# The networks shared with sigrak-ops (R3-07) must exist before any service starts.
if [[ -x $release/ops/networks.sh ]]; then
  for key in OPS_INGEST_NETWORK OPS_PROBE_NETWORK OPS_INGEST_SUBNET OPS_PROBE_SUBNET; do
    value=$(stack_value "$key")
    if [[ -n $value ]]; then export "$key=$value"; fi
  done
  networks_out=$("$release/ops/networks.sh" 2>&1) || {
    echo "$networks_out" >&2
    fail "the networks shared with sigrak-ops are not right (lines above)"
  }
  # A container that does not belong on those networks is reported without failing the
  # script (D-671), so the deploy goes on; its lines are shown as a warning.
  if grep -qE '^(\[!!\]|NEXT:)' <<<"$networks_out"; then
    echo "[!!] warning: ops/networks.sh found a problem; the deploy goes on (D-671):" >&2
    grep -E '^(\[!!\]|NEXT:)' <<<"$networks_out" | sed 's/^/    /' >&2
  fi
fi
# PostgreSQL runs a local image: the pinned pgvector image plus pgBackRest
# (deploy/backup/postgres, R3-05), built here when missing or when its files changed.
pg_image=$(stack_value POSTGRES_IMAGE)
pg_image=${pg_image:-sigrak-postgres:18-pgbackrest}
# A new image recreates postgres in the next step (a short database outage).
if ! docker image inspect "$pg_image" >/dev/null 2>&1 || config_changed backup/postgres; then
  dc build --quiet postgres
  ok "image $pg_image built"
fi
dc up -d --wait --wait-timeout "$wait_timeout" postgres pgbouncer redis redis-cache
# A changed PostgreSQL or PgBouncer config needs a restart: a short database
# outage (/healthz answers 503 for a few seconds), so only when it changed.
if config_changed postgres/conf postgres/conf.d; then
  info "postgres config changed: restarting postgres"
  dc up -d --wait --wait-timeout "$wait_timeout" --no-deps --force-recreate postgres
fi
if config_changed pgbouncer; then
  info "pgbouncer config changed: restarting pgbouncer"
  dc up -d --wait --wait-timeout "$wait_timeout" --no-deps --force-recreate pgbouncer
fi
# </dev/null everywhere compose runs something here: under sudo-rs, compose keeps the
# terminal's stdin open and waits on it after the command ends when the output goes
# to a pipe (deploy.sh … | tee), so the deploy would hang.
dc exec -T postgres /docker-entrypoint-initdb.d/10-sigrak-roles.sh </dev/null >/dev/null
ok "postgres, pgbouncer, redis, redis-cache healthy; roles in place"

# --- 5. Migrations and curriculum --------------------------------------------------------
if [[ $rollback == 0 ]]; then
  dc run --rm -T migrate </dev/null
  ok "migrations"
  dc run --rm -T migrate curriculum </dev/null
  ok "region import, curriculum import and publish"
fi

# --- 6. Rolling update of the HTTP roles ---------------------------------------------------
replicas_of() {
  dc config --format json | jq -r --arg s "$1" '.services[$s].deploy.replicas // 1'
}

containers_of() {
  docker ps --quiet \
    --filter "label=com.docker.compose.project=$project" \
    --filter "label=com.docker.compose.service=$1" \
    --filter "label=com.docker.compose.oneoff=False"
}

grace_of() {
  local seconds
  seconds=$(dc config --format json | jq -r --arg s "$1" '.services[$s].stop_grace_period // "30s"')
  seconds=${seconds%s}
  [[ $seconds =~ ^[0-9]+$ ]] || seconds=30
  echo "$seconds"
}

roll() {
  local service=$1 wanted old count added=0 container grace
  wanted=$(replicas_of "$service")
  grace=$(grace_of "$service")
  mapfile -t old < <(containers_of "$service")

  if [[ ${#old[@]} -eq 0 || $wanted -eq 0 ]]; then
    dc up -d --wait --wait-timeout "$wait_timeout" --no-deps "$service"
    ok "$service: $wanted replica(s)"
    return
  fi

  for container in "${old[@]}"; do
    if ((added < wanted)); then
      count=$(containers_of "$service" | wc -l)
      dc up -d --wait --wait-timeout "$wait_timeout" --no-deps --no-recreate \
        --scale "$service=$((count + 1))" "$service"
      added=$((added + 1))
      # nginx re-reads Docker's DNS every 5 s (resolver valid=5s, R3-04).
      sleep 6
    fi
    docker stop --time "$grace" "$container" >/dev/null
    docker rm "$container" >/dev/null
  done
  # Scale to the wanted count (adds replicas when it grew).
  dc up -d --wait --wait-timeout "$wait_timeout" --no-deps "$service"
  ok "$service: ${#old[@]} old replica(s) replaced, $wanted running"
}

roll web
roll exam

# --- 7. Everything else -------------------------------------------------------------------
dc up -d --wait --wait-timeout "$wait_timeout" --remove-orphans
# nginx renders its templates at start, so changed nginx files need a new
# container (open connections are cut; cloudflared reconnects at once).
if config_changed nginx; then
  info "nginx config changed: restarting nginx"
  dc up -d --wait --wait-timeout "$wait_timeout" --no-deps --force-recreate nginx
fi
ok "all services healthy"

# Check through nginx, the way cloudflared reaches the app (up to 60 s).
port=$(stack_value APP_PORT)
domain=$(stack_value APP_DOMAIN)
healthy=0
for _ in $(seq 1 30); do
  if curl -fsS --max-time 5 -H "Host: app.$domain" "http://127.0.0.1:$port/healthz" >/dev/null 2>&1; then
    healthy=1
    break
  fi
  sleep 2
done
[[ $healthy == 1 ]] || fail "/healthz through nginx (127.0.0.1:$port) did not answer within 60 s. NEXT: dc logs --tail=100 nginx web   (dc: docs/server/compose-and-processes.md)"
ok "app.$domain/healthz answers through nginx (127.0.0.1:$port)"

# --- 8. Record the release ------------------------------------------------------------------
tmp_env=$(mktemp "$env_dir/.stack.env.XXXXXX")
chmod 600 "$tmp_env"
grep -v '^APP_TAG=' "$stack_env" >"$tmp_env" || true
echo "APP_TAG=$tag" >>"$tmp_env"
mv "$tmp_env" "$stack_env"
if [[ -n $current_tag && $current_tag != "$tag" ]]; then
  echo "$current_tag" >"$env_dir/previous-tag"
fi
echo "$(date -Is) $tag$([[ $rollback == 1 ]] && echo ' rollback')" >>"$env_dir/deploys.log"
trap - EXIT

# Keep only the current and the previous release and image.
previous=$(cat "$env_dir/previous-tag" 2>/dev/null || true)
for dir in "$env_dir"/releases/*/; do
  name=$(basename "$dir")
  [[ $name == "$tag" || $name == "$previous" ]] || rm -rf "$dir"
done
docker image ls "$image" --format '{{.Tag}}' | while read -r old_tag; do
  [[ $old_tag == "$tag" || $old_tag == "$previous" || $old_tag == "<none>" ]] && continue
  # Staging and production share images on this server: keep any tag still in use.
  if [[ -z $(docker ps -a --quiet --filter "ancestor=$image:$old_tag") ]]; then
    docker image rm "$image:$old_tag" >/dev/null 2>&1 || true
  fi
done

echo "Deployed $tag to $project in $(($(date +%s) - started)) s. Rollback: $0 $env_name --rollback"
