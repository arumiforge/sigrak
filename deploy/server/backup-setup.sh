#!/usr/bin/env bash
#
# Sets up the backups of one environment (R3-05). Safe to run again; changes only what
# is missing or different.
#
#   sudo backup-setup.sh <production|staging> [--no-timers]
#
#   1. Checks the BACKUP_* values in stack.env.
#   2. Creates <BACKUP_DIR> (0700) with pgbackrest/ (owned by the container's postgres,
#      999), restic/ (0700) and state/ (0755, markers without secrets).
#   3. Builds the sigrak-postgres image with pgBackRest when it is not there.
#   4. With postgres running on that image: stanza-create and check (both repositories).
#   5. Initialises the local and off-site restic repositories.
#   6. Installs the systemd units from deploy/backup/systemd and enables this
#      environment's timers (the monthly copy only when BACKUP_COPY_S3_BUCKET is set).
set -euo pipefail
# shellcheck source-path=SCRIPTDIR source=../backup/lib/backup-common.sh
source "$(dirname "$(readlink -f "$0")")/../backup/lib/backup-common.sh"

backup_init "${1:-}"
timers=1
[[ ${2:-} == --no-timers ]] && timers=0
[[ $(id -u) == 0 ]] || [[ -n ${BACKUP_SETUP_NOT_ROOT:-} ]] || die "run as root (sudo)"
echo "Backup setup $BACKUP_ENV"
rc=0

# --- 1. stack.env ------------------------------------------------------------------------
require_values BACKUP_DIR BACKUP_S3_ENDPOINT BACKUP_S3_REGION BACKUP_S3_BUCKET BACKUP_S3_PREFIX \
  BACKUP_S3_KEY BACKUP_S3_KEY_SECRET BACKUP_PG_CIPHER_PASS BACKUP_RESTIC_PASSWORD
for key in BACKUP_PG_CIPHER_PASS BACKUP_RESTIC_PASSWORD; do
  value=$(stack_value "$key")
  ((${#value} >= 32)) || die "$key is shorter than 32 characters" "generate one: openssl rand -hex 32"
done
ok "stack.env has the backup values"
for name in BACKUP_DB BACKUP_WAL BACKUP_FILES RESTORE_DRILL; do
  [[ -n $(stack_value "BETTERSTACK_HEARTBEAT_$name") ]] || note "BETTERSTACK_HEARTBEAT_$name is empty: no heartbeat"
done

# --- 2. folders --------------------------------------------------------------------------
install -d -m 0700 "$BACKUP_DIR" "$BACKUP_DIR/restic"
install -d -m 0700 -o 999 -g 999 "$BACKUP_DIR/pgbackrest"
install -d -m 0755 "$STATE_DIR"
ok "folders in $BACKUP_DIR"

# --- 3. image ----------------------------------------------------------------------------
image=$(stack_value POSTGRES_IMAGE)
image=${image:-sigrak-postgres:18-pgbackrest}
if docker image inspect "$image" >/dev/null 2>&1; then
  ok "image $image present"
else
  docker build -q -t "$image" "$BACKUP_FILES/postgres" >/dev/null
  ok "image $image built"
fi

# --- 4. stanza ---------------------------------------------------------------------------
PG_CID=$(pg_container)
if [[ -z $PG_CID ]]; then
  note "postgres is not running: stanza not created yet"
  echo "NEXT: dc up -d --wait postgres, then run this again   (dc: docs/server/compose-and-processes.md)"
  rc=1
elif ! pg_exec sh -c 'command -v pgbackrest' >/dev/null 2>&1; then
  bad "the running postgres has no pgBackRest (image $(docker inspect -f '{{.Config.Image}}' "$PG_CID"))"
  echo "NEXT: deploy a release whose deploy/compose.yaml builds postgres from deploy/backup/postgres (R3-09), or dc build postgres && dc up -d --wait postgres   (dc: docs/server/compose-and-processes.md)"
  rc=1
else
  pg_exec pgbackrest --stanza="$PG_STANZA" stanza-create >/dev/null
  ok "stanza $PG_STANZA in both repositories"
  if [[ $(pg_sql "SHOW archive_mode") != on ]]; then
    bad "archive_mode is off"
    echo "NEXT: deploy/postgres/conf.d/archive.conf must be in the release; then dc up -d --wait --force-recreate postgres   (dc: docs/server/compose-and-processes.md)"
    rc=1
  elif pg_exec pgbackrest --stanza="$PG_STANZA" check >/dev/null; then
    ok "WAL archiving reaches both repositories"
    if ! pg_exec pgbackrest --stanza="$PG_STANZA" --repo=2 info | grep -q 'full backup'; then
      echo "NEXT: first full backup: sudo $(dirname "$0")/backup-db.sh $BACKUP_ENV full"
    fi
  else
    bad "pgbackrest check failed"
    rc=1
  fi
fi

# --- 5. restic ---------------------------------------------------------------------------
s3_env BACKUP_S3
docker_ca_args
RESTIC_PASSWORD=$(stack_value BACKUP_RESTIC_PASSWORD)
AWS_ACCESS_KEY_ID=$S3_KEY AWS_SECRET_ACCESS_KEY=$S3_KEY_SECRET AWS_DEFAULT_REGION=$S3_REGION
export RESTIC_PASSWORD AWS_ACCESS_KEY_ID AWS_SECRET_ACCESS_KEY AWS_DEFAULT_REGION
restic_ca=()
[[ -n ${S3_CA:-} ]] && restic_ca=(--cacert /etc/sigrak-backup/ca.crt)
for repo in /repo "s3:$S3_URL/$S3_PATH/restic"; do
  run=(docker run --rm --network "$BACKUP_DOCKER_NETWORK"
    -e RESTIC_PASSWORD -e AWS_ACCESS_KEY_ID -e AWS_SECRET_ACCESS_KEY -e AWS_DEFAULT_REGION
    -v "$BACKUP_DIR/restic:/repo" "${CA_ARGS[@]}" "$RESTIC_IMAGE" "${restic_ca[@]}" --no-cache -r "$repo")
  if "${run[@]}" cat config >/dev/null 2>&1; then
    ok "restic repository $repo exists"
  elif "${run[@]}" init >/dev/null; then
    ok "restic repository $repo created"
  else
    bad "restic repository $repo could not be created"
    rc=1
  fi
done

# --- 6. systemd --------------------------------------------------------------------------
if ((timers)); then
  changed=0
  for unit in "$BACKUP_FILES"/systemd/*.service "$BACKUP_FILES"/systemd/*.timer; do
    target=/etc/systemd/system/$(basename "$unit")
    if ! cmp -s "$unit" "$target"; then
      install -m 0644 "$unit" "$target"
      changed=1
    fi
  done
  ((changed)) && systemctl daemon-reload
  enable=(sigrak-backup-db sigrak-backup-wal sigrak-backup-files sigrak-restore-drill)
  [[ -n $(stack_value BACKUP_COPY_S3_BUCKET) ]] && enable+=(sigrak-backup-copy)
  for t in "${enable[@]}"; do
    systemctl enable --now "$t@$BACKUP_ENV.timer" >/dev/null 2>&1
  done
  ok "timers enabled: ${enable[*]/%/@$BACKUP_ENV}"
else
  note "timers not installed (--no-timers)"
fi

if ((rc)); then
  bad "backup setup of $BACKUP_ENV is not complete"
  exit 1
fi
ok "backup setup of $BACKUP_ENV complete"
