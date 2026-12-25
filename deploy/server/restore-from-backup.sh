#!/usr/bin/env bash
#
# Rebuilds one environment from the OFF-SITE backups only (R3-09, D-405): a new
# server (the standby VPS) or a server whose disk was lost. Guide:
# docs/server/pemulihan-darurat.md.
#
#   sudo restore-from-backup.sh <production|staging> <tag> [--target "<time>"] [--no-deploy] [--drill]
#
#   <tag>       the 12-character image tag that ran before (APP_TAG in the password
#               manager copy of stack.env, or the newest line of deploys.log)
#   --target    point in time to stop at, e.g. "2026-12-01 03:40:00+00" (UTC);
#               default: every WAL segment in the archive (the newest data)
#   --no-deploy stop after the database is back (no deploy.sh)
#   --drill     a rehearsal while production still runs: the restored server never writes
#               to the backup repositories (archive_mode=off, no stanza-create), and
#               stack.env must say MAIL_MAILER=json so its scheduled jobs send no mail
#
# Needs: sigrak-setup.sh has run, <env>/stack.env holds the SAME secrets as the lost
# server (from the password manager: APP_KEY, the database and Redis passwords,
# BACKUP_*), the checkout /opt/apps/sigrak/src has commit <tag>, and
# `sudo docker login ghcr.io` was done. The postgres volume must be empty: this never
# overwrites a database.
#
# Steps (each timed):
#   1. Config of <tag> into <env>/releases/<tag> and <env>/deploy, as deploy.sh does.
#   2. Shared networks, the postgres image (pgvector + pgBackRest), backup folders.
#   3. pgbackrest restore from repo2 (off-site) into the empty postgres volume.
#   4. Starts postgres alone and waits until the WAL replay has reached the end of
#      the archive (or the target) and the server is promoted; then creates the
#      stanza in the new local repository, so WAL archiving runs at once.
#   5. deploy.sh <env> <tag> --no-backup: roles, migrations (none), curriculum,
#      app, nginx, /healthz.
# Afterwards (printed as NEXT): backup-setup.sh, a full backup, the tunnel.
#
# Settings (environment, all optional): SIGRAK_ROOT, SIGRAK_SRC, RESTORE_TIMEOUT
# (seconds for the WAL replay, default 3600); local tests only: BACKUP_PROJECT
# (Compose project), DEPLOY_COMPOSE_EXTRA, BACKUP_DOCKER_NETWORK.
set -euo pipefail
# shellcheck source-path=SCRIPTDIR source=../backup/lib/backup-common.sh
source "$(dirname "$(readlink -f "$0")")/../backup/lib/backup-common.sh"

usage() {
  echo "usage: $0 <production|staging> <tag> [--target \"<time>\"] [--no-deploy] [--drill]" >&2
  exit 2
}
[[ $# -ge 2 ]] || usage
env_name=$1
tag=$2
shift 2
target=''
deploy=1
drill=0
while [[ $# -gt 0 ]]; do
  case $1 in
    --target)
      [[ $# -ge 2 ]] || usage
      target=$2
      shift 2
      ;;
    --no-deploy)
      deploy=0
      shift
      ;;
    --drill)
      drill=1
      shift
      ;;
    *) usage ;;
  esac
done
[[ $tag =~ ^[0-9a-f]{12}$ ]] || die "tag must be the 12-character commit, got '$tag'"
[[ $(id -u) == 0 ]] || [[ -n ${BACKUP_SETUP_NOT_ROOT:-} ]] || die "run as root (sudo)"

backup_init "$env_name"
src=${SIGRAK_SRC:-$SIGRAK_ROOT/src}
release=$ENV_DIR/releases/$tag
timeout=${RESTORE_TIMEOUT:-3600}
pgdata=/var/lib/postgresql/18/docker
for tool in docker git tar flock; do
  command -v "$tool" >/dev/null || die "$tool is not installed" "run base/setup.sh and sigrak-setup.sh first (docs/server/server-setup-flow.md)"
done
[[ $(stack_value APP_ENV) == "$env_name" ]] || die "APP_ENV in $STACK_ENV is not $env_name"
require_values APP_KEY POSTGRES_PASSWORD DB_PASSWORD DB_APP_PASSWORD BACKUP_DIR BACKUP_S3_ENDPOINT \
  BACKUP_S3_REGION BACKUP_S3_BUCKET BACKUP_S3_PREFIX BACKUP_S3_KEY BACKUP_S3_KEY_SECRET BACKUP_PG_CIPHER_PASS
if ((drill)) && [[ $(stack_value MAIL_MAILER) != json ]]; then
  die "a drill needs MAIL_MAILER=json in $STACK_ENV (no mail from the copy)" "set it, then run this again"
fi
take_lock restore-from-backup

started=$(date +%s)
mark=$started
step() { # prints the time since the last step
  local now
  now=$(date +%s)
  ok "$1 ($((now - mark)) s)"
  mark=$now
}
echo "Restore $BACKUP_PROJECT from the off-site backups ($(now_iso)), image $tag${target:+, to $target}$( ((drill)) && echo ', drill')"

# --- 1. Config of the tag -----------------------------------------------------------
if [[ ! -f $release/compose.yaml ]]; then
  [[ -d $src/.git ]] || die "$src is not a git checkout" "git clone the repository to $src (docs/server/server-setup-flow.md)"
  git -C "$src" cat-file -e "$tag^{commit}" 2>/dev/null || git -C "$src" fetch --quiet origin
  git -C "$src" cat-file -e "$tag^{commit}" 2>/dev/null || die "commit $tag not found in $src"
  install -d -m 0755 "$ENV_DIR/releases"
  tmp=$(mktemp -d "$ENV_DIR/releases.tmp.XXXXXX")
  git -C "$src" archive "$tag" deploy | tar -x -C "$tmp" --strip-components=1
  chmod 755 "$tmp"
  mv "$tmp" "$release"
fi
install -d -m 0755 "$ENV_DIR/deploy"
cp -R "$release/." "$ENV_DIR/deploy/"
files=(-f "$ENV_DIR/deploy/compose.yaml")
[[ $env_name == staging ]] && files+=(-f "$ENV_DIR/deploy/compose.staging.yaml")
for file in ${DEPLOY_COMPOSE_EXTRA:-}; do files+=(-f "$file"); done
export APP_TAG=$tag
dc() { docker compose -p "$BACKUP_PROJECT" "${files[@]}" --env-file "$STACK_ENV" "$@"; }
dc config --quiet || die "compose config of $tag is not valid with $STACK_ENV"
step "config of $tag in $ENV_DIR/deploy"

# --- 2. Networks, image, folders ----------------------------------------------------------
[[ -z $(pg_container) ]] || die "postgres of $BACKUP_PROJECT is already running" \
  "this script only fills an empty server; to go back in time on a running server see docs/server/backup-dan-pemulihan.md"
for key in OPS_INGEST_NETWORK OPS_PROBE_NETWORK OPS_INGEST_SUBNET OPS_PROBE_SUBNET; do
  value=$(stack_value "$key")
  if [[ -n $value ]]; then export "$key=$value"; fi
done
networks_out=$("$ENV_DIR/deploy/ops/networks.sh" 2>&1) || {
  echo "$networks_out" >&2
  die "the networks shared with sigrak-ops are not right (lines above)"
}
# A container that does not belong on those networks is reported without failing the
# script (D-671), so the restore goes on; its lines are shown as a warning.
if grep -qE '^(\[!!\]|NEXT:)' <<<"$networks_out"; then
  bad "warning: ops/networks.sh found a problem; the restore goes on (D-671):"
  grep -E '^(\[!!\]|NEXT:)' <<<"$networks_out" | sed 's/^/    /' >&2
fi
image=$(stack_value POSTGRES_IMAGE)
image=${image:-sigrak-postgres:18-pgbackrest}
docker image inspect "$image" >/dev/null 2>&1 || dc build --quiet postgres
install -d -m 0700 "$BACKUP_DIR" "$BACKUP_DIR/restic"
install -d -m 0700 -o 999 -g 999 "$BACKUP_DIR/pgbackrest"
install -d -m 0755 "$STATE_DIR"
if dc run --rm --no-deps -T --entrypoint sh postgres -c "test -e $pgdata/PG_VERSION" </dev/null >/dev/null 2>&1; then
  die "the postgres volume of $BACKUP_PROJECT already holds a database" \
    "check it is not needed, then: docker volume rm ${BACKUP_PROJECT}_postgres (after a copy), and run this again"
fi
step "networks, image $image, backup folders; postgres volume is empty"

# --- 3. Restore from the off-site repository -------------------------------------------------
pgbr=(--stanza="$PG_STANZA" --repo=2)
[[ -n $target ]] && pgbr+=(--type=time "--target=$target" --target-action=promote)
# A drill copy must never push WAL into production's repositories.
restore_opts=()
((drill)) && restore_opts=(--archive-mode=off)
# The new volume's root comes from the image (postgres, 1777): the data folder is
# made as postgres, so no capability beyond the service's own is needed.
# </dev/null: under sudo-rs, compose can wait on the terminal after the command ends.
dc run --rm --no-deps -T --entrypoint install postgres -d -m 0700 "$pgdata" </dev/null
dc run --rm --no-deps -T --entrypoint pgbackrest postgres "${pgbr[@]}" info </dev/null |
  sed -n 's/^ *\(full\|diff\|incr\) backup: /  backup: /p; s/^ *wal archive min\/max/  wal archive min\/max/p' || true
dc run --rm --no-deps -T --entrypoint pgbackrest postgres "${pgbr[@]}" "${restore_opts[@]}" restore </dev/null
step "backup restored from repo2 (off-site)"

# --- 4. WAL replay and promotion ---------------------------------------------------------
dc up -d --no-deps postgres
PG_CID=$(pg_container)
until [[ $(pg_exec psql -X -At -c 'SELECT NOT pg_is_in_recovery()' 2>/dev/null) == t ]]; do
  if [[ -z $(pg_container) ]]; then
    dc logs --tail 30 postgres >&2 || true
    die "postgres stopped during the WAL replay" "dc logs postgres   (dc: docs/server/compose-and-processes.md); docs/server/pemulihan-darurat.md"
  fi
  (($(date +%s) - mark < timeout)) || die "the WAL replay took longer than ${timeout}s" "dc logs --tail 50 postgres   (dc: docs/server/compose-and-processes.md)"
  sleep 2
  PG_CID=$(pg_container)
done
step "WAL replayed, postgres promoted (timeline $(pg_exec psql -X -At -c 'SELECT timeline_id FROM pg_control_checkpoint()'))"
if ((drill)); then
  note "drill: archive_mode=off, nothing is written to the backup repositories"
else
  pg_exec pgbackrest --stanza="$PG_STANZA" stanza-create >/dev/null
  step "stanza $PG_STANZA in both repositories: WAL archiving runs again"
fi

# --- 5. The app --------------------------------------------------------------------------
if ((deploy)); then
  DEPLOY_PROJECT=$BACKUP_PROJECT SIGRAK_ROOT=$SIGRAK_ROOT SIGRAK_SRC=$src \
    "$release/server/deploy.sh" "$env_name" "$tag" --no-backup
  step "deploy.sh $env_name $tag"
fi

echo "Restored $BACKUP_PROJECT in $(($(date +%s) - started)) s."
if ((drill)); then
  echo "NEXT: check the copy on 127.0.0.1:$(stack_value APP_PORT), then remove it: sudo docker compose -p $BACKUP_PROJECT -f $ENV_DIR/deploy/compose.yaml --env-file $STACK_ENV down -v"
  exit 0
fi
echo "NEXT: sudo $ENV_DIR/deploy/server/backup-setup.sh $env_name   # restic repositories, timers"
echo "NEXT: sudo $ENV_DIR/deploy/server/backup-db.sh $env_name full  # a new full backup on the new timeline"
echo "NEXT: move the public hostnames to this server's tunnel (docs/server/pemulihan-darurat.md)"
