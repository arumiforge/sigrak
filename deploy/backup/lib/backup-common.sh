#!/usr/bin/env bash
# Shared helpers for deploy/server/backup-*.sh and restore-drill.sh (R3-05).
# Sourced, never run. Reads values from /opt/apps/sigrak/<env>/stack.env without
# sourcing it (the file may hold values a shell would expand).
#
# Settings (environment, all optional; local tests only unless noted):
#   SIGRAK_ROOT           /opt/apps/sigrak
#   BACKUP_PROJECT        Compose project of the environment (default sigrak-<env>)
#   BACKUP_DOCKER_NETWORK Docker network for the helper containers (default: bridge)
# shellcheck shell=bash disable=SC2034 # variables are read by the scripts that source this file

# Pinned helper images (bump with Renovate, D-412/D-428).
RESTIC_IMAGE=${RESTIC_IMAGE:-restic/restic:0.20.0@sha256:93999df80d4ac6cb148e82d2ef1fe6a81996f17ff535e772723538211b31555a}
RCLONE_IMAGE=${RCLONE_IMAGE:-rclone/rclone:1.75.2@sha256:2687085f718d3c628f7fdfb77c52a1d344332aed543110bb88088f2c70d43eb5}

PG_STANZA=sigrak

ok() { echo "  [ok] $*"; }
note() { echo "  [--] $*"; }
bad() { echo "  [!!] $*" >&2; }
next() { echo "NEXT: $*" >&2; }
die() {
  bad "$1"
  [[ -n ${2:-} ]] && next "$2"
  exit 1
}

# backup_init <env>: checks the environment name and sets the paths every script uses.
backup_init() {
  BACKUP_ENV=${1:-}
  case $BACKUP_ENV in
    production | staging) ;;
    *)
      echo "usage: $0 <production|staging> ..." >&2
      exit 2
      ;;
  esac
  SIGRAK_ROOT=${SIGRAK_ROOT:-/opt/apps/sigrak}
  ENV_DIR=$SIGRAK_ROOT/$BACKUP_ENV
  STACK_ENV=$ENV_DIR/stack.env
  BACKUP_PROJECT=${BACKUP_PROJECT:-sigrak-$BACKUP_ENV}
  BACKUP_DOCKER_NETWORK=${BACKUP_DOCKER_NETWORK:-bridge}
  [[ -r $STACK_ENV ]] || die "$STACK_ENV not found or not readable" "run as root on the server, or create $STACK_ENV first"
  BACKUP_DIR=$(stack_value BACKUP_DIR)
  BACKUP_DIR=${BACKUP_DIR:-$ENV_DIR/backups}
  STATE_DIR=$BACKUP_DIR/state
  # Release files of the running deploy (deploy.sh points <env>/deploy at it), else
  # the folder this script came from (first setup from a checkout).
  if [[ -d $ENV_DIR/deploy/backup ]]; then
    BACKUP_FILES=$ENV_DIR/deploy/backup
  else
    BACKUP_FILES=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
  fi
}

# stack_value KEY: the value of KEY in stack.env (last one wins), quotes removed.
stack_value() {
  local line value=''
  while IFS= read -r line || [[ -n $line ]]; do
    [[ $line =~ ^[[:space:]]*$1= ]] || continue
    value=${line#*=}
  done <"$STACK_ENV"
  value=${value%$'\r'}
  if [[ $value =~ ^\"(.*)\"$ || $value =~ ^\'(.*)\'$ ]]; then
    value=${BASH_REMATCH[1]}
  fi
  printf '%s' "$value"
}

# require_values KEY...: stops with a NEXT line when one of the keys is empty.
require_values() {
  local key missing=()
  for key in "$@"; do
    [[ -n $(stack_value "$key") ]] || missing+=("$key")
  done
  ((${#missing[@]} == 0)) || die "missing in $STACK_ENV: ${missing[*]}" "fill them in (docs/server/backup-dan-pemulihan.md, \"Isi stack.env\")"
}

# pg_container: ID of the running postgres container of the environment.
pg_container() {
  docker ps -q \
    --filter "label=com.docker.compose.project=$BACKUP_PROJECT" \
    --filter "label=com.docker.compose.service=postgres" \
    --filter status=running | head -n 1
}

# pg_exec ARGS...: runs a command as postgres inside the postgres container.
pg_exec() {
  docker exec -u postgres "$PG_CID" "$@"
}

# pg_sql SQL: one query against the app database, unaligned output.
pg_sql() {
  local db
  db=$(stack_value DB_DATABASE)
  pg_exec psql -X -q -At -v ON_ERROR_STOP=1 -d "${db:-postgres}" -c "$1"
}

# require_pg: sets PG_CID or stops.
require_pg() {
  PG_CID=$(pg_container)
  [[ -n $PG_CID ]] || die "no running postgres container in project $BACKUP_PROJECT" "dc up -d --wait postgres   (dc: docs/server/compose-and-processes.md)"
}

# heartbeat NAME [fail]: pings the Better Stack heartbeat BETTERSTACK_HEARTBEAT_<NAME>
# (D-426). An empty URL is a note, not an error (staging may have none).
heartbeat() {
  local name=$1 status=${2:-ok} url
  url=$(stack_value "BETTERSTACK_HEARTBEAT_$name")
  if [[ -z $url ]]; then
    note "no BETTERSTACK_HEARTBEAT_$name in stack.env: heartbeat skipped"
    return 0
  fi
  [[ $status == fail ]] && url=${url%/}/fail
  if curl -fsS -m 10 --retry 3 -o /dev/null "$url"; then
    ok "heartbeat $name ($status) sent"
  else
    bad "heartbeat $name could not be sent"
  fi
}

# write_state FILE JSON: writes a marker in the state folder atomically (0644, no secrets).
write_state() {
  local file=$STATE_DIR/$1 tmp
  install -d -m 0755 "$STATE_DIR"
  tmp=$(mktemp "$STATE_DIR/.tmp.XXXXXX")
  printf '%s\n' "$2" >"$tmp"
  chmod 0644 "$tmp"
  mv -f "$tmp" "$file"
}

# take_lock NAME: one run per environment and job at a time.
take_lock() {
  local lock_dir=/run/lock
  [[ -w $lock_dir ]] || lock_dir=${TMPDIR:-/tmp}
  exec 9>"$lock_dir/sigrak-$1-$BACKUP_ENV.lock"
  flock -n 9 || die "another $1 run for $BACKUP_ENV is still going" "wait for it, or check: sudo systemctl status 'sigrak-$1@$BACKUP_ENV'"
}

now_iso() { date -u +%Y-%m-%dT%H:%M:%SZ; }

# mark_success NAME: <env>/status/NAME.last-success with the time, read by check-app
# (R3-06: backup, restore-drill).
mark_success() {
  local dir=$ENV_DIR/status tmp
  # 0750 like sigrak-setup.sh makes it; another mode would flip back on every setup run.
  install -d -m 0750 "$dir"
  tmp=$(mktemp "$dir/.tmp.XXXXXX")
  now_iso >"$tmp"
  chmod 0644 "$tmp"
  mv -f "$tmp" "$dir/$1.last-success"
}

# s3_env PREFIX: exports the S3 settings of one store for restic and rclone.
#   PREFIX=BACKUP_S3 (off-site store) or BACKUP_COPY_S3 (monthly copy store).
# Sets S3_URL (https://endpoint[:port]), S3_BUCKET, S3_PATH (bucket/prefix), S3_CA.
s3_env() {
  local p=$1 endpoint port
  endpoint=$(stack_value "${p}_ENDPOINT")
  port=$(stack_value "${p}_PORT")
  S3_URL=https://$endpoint${port:+:$port}
  S3_BUCKET=$(stack_value "${p}_BUCKET")
  S3_PREFIX=$(stack_value "${p}_PREFIX")
  S3_PREFIX=${S3_PREFIX:-sigrak-$BACKUP_ENV}
  S3_PATH=$S3_BUCKET/$S3_PREFIX
  S3_REGION=$(stack_value "${p}_REGION")
  S3_KEY=$(stack_value "${p}_KEY")
  S3_KEY_SECRET=$(stack_value "${p}_KEY_SECRET")
  S3_URI_STYLE=$(stack_value "${p}_URI_STYLE")
  S3_URI_STYLE=${S3_URI_STYLE:-path}
  S3_CA=$(stack_value BACKUP_S3_CA_FILE)
}

# docker_ca_args: mount for an optional private CA (local tests with MinIO only).
docker_ca_args() {
  CA_ARGS=()
  if [[ -n ${S3_CA:-} ]]; then
    CA_ARGS=(-v "$S3_CA:/etc/sigrak-backup/ca.crt:ro")
  fi
}
