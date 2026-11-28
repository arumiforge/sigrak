#!/usr/bin/env bash
#
# File backup with restic (R3-05, D-404, D-430): host configuration without secrets and
# the Docker volumes named in BACKUP_RESTIC_VOLUMES. Pupils' files are not here: they
# live in the IDCloudHost files bucket (D-484), protected by bucket versioning.
#
#   sudo backup-files.sh <production|staging>
#
# Two encrypted repositories with the same password (BACKUP_RESTIC_PASSWORD):
#   local    <BACKUP_DIR>/restic                     keep 7 days
#   off-site s3:<endpoint>/<bucket>/<prefix>/restic  keep 30 days
# restic runs from its pinned image; the host is mounted read-only at /host.
# On Sunday also `restic check` with a sample of the data. Heartbeat BACKUP_FILES.
set -euo pipefail
# shellcheck source-path=SCRIPTDIR source=../backup/lib/backup-common.sh
source "$(dirname "$(readlink -f "$0")")/../backup/lib/backup-common.sh"

backup_init "${1:-}"
require_values BACKUP_RESTIC_PASSWORD BACKUP_S3_ENDPOINT BACKUP_S3_BUCKET BACKUP_S3_KEY BACKUP_S3_KEY_SECRET
take_lock backup-files

echo "File backup $BACKUP_ENV"
s3_env BACKUP_S3
docker_ca_args
RESTIC_PASSWORD=$(stack_value BACKUP_RESTIC_PASSWORD)
AWS_ACCESS_KEY_ID=$S3_KEY
AWS_SECRET_ACCESS_KEY=$S3_KEY_SECRET
AWS_DEFAULT_REGION=$S3_REGION
export RESTIC_PASSWORD AWS_ACCESS_KEY_ID AWS_SECRET_ACCESS_KEY AWS_DEFAULT_REGION
LOCAL_REPO=/repo
OFFSITE_REPO=s3:$S3_URL/$S3_PATH/restic
HOST_ROOT=${BACKUP_HOST_ROOT:-/}

install -d -m 0700 "$BACKUP_DIR/restic"

# restic_run ARGS...: restic in its container. Secrets pass by name (-e VAR), so they
# never show up in the process list.
restic_run() {
  local ca=()
  [[ -n ${S3_CA:-} ]] && ca=(--cacert /etc/sigrak-backup/ca.crt)
  docker run --rm -i \
    --network "$BACKUP_DOCKER_NETWORK" \
    --hostname "$(hostname -s)" \
    -e RESTIC_PASSWORD -e AWS_ACCESS_KEY_ID -e AWS_SECRET_ACCESS_KEY -e AWS_DEFAULT_REGION \
    -e RESTIC_CACHE_DIR=/cache \
    -v sigrak-restic-cache:/cache \
    -v "$HOST_ROOT:/host:ro" \
    -v "$BACKUP_DIR/restic:/repo" \
    -v "$BACKUP_FILES/restic:/etc/sigrak-restic:ro" \
    "${CA_ARGS[@]}" \
    "$RESTIC_IMAGE" "${ca[@]}" "$@"
}

# What to back up: host paths (when BACKUP_RESTIC_HOST_PATHS=1) and volumes.
paths=("/host$ENV_DIR")
if [[ $(stack_value BACKUP_RESTIC_HOST_PATHS) == 1 ]]; then
  while IFS= read -r line; do
    [[ -z $line || $line == \#* ]] && continue
    [[ -e $HOST_ROOT/${line#/} ]] && paths+=("/host$line")
  done <"$BACKUP_FILES/restic/include.txt"
fi
read -r -a volumes <<<"$(stack_value BACKUP_RESTIC_VOLUMES)"
for volume in "${volumes[@]}"; do
  mountpoint=$(docker volume inspect -f '{{.Mountpoint}}' "$volume" 2>/dev/null) || {
    bad "Docker volume $volume not found"
    continue
  }
  paths+=("/host$mountpoint")
done

failed=0
run_repo() {
  local name=$1 repo=$2 keep=$3
  if ! restic_run -r "$repo" cat config >/dev/null 2>&1; then
    bad "$name repository not initialised"
    next "sudo $(dirname "$0")/backup-setup.sh $BACKUP_ENV"
    failed=1
    return
  fi
  if restic_run -r "$repo" backup --quiet --one-file-system \
    --exclude-file /etc/sigrak-restic/exclude.txt \
    --tag "sigrak-$BACKUP_ENV" "${paths[@]}"; then
    ok "$name: snapshot of ${#paths[@]} path(s)"
  else
    bad "$name: backup failed"
    failed=1
    return
  fi
  if restic_run -r "$repo" forget --quiet --tag "sigrak-$BACKUP_ENV" --keep-within "$keep" --prune; then
    ok "$name: snapshots older than $keep removed"
  else
    bad "$name: forget/prune failed"
    failed=1
  fi
  if [[ $(TZ=Asia/Jakarta date +%u) == 7 ]]; then
    if restic_run -r "$repo" check --read-data-subset=5% >/dev/null; then
      ok "$name: check with 5% of the data"
    else
      bad "$name: check found a problem"
      failed=1
    fi
  fi
}
run_repo local "$LOCAL_REPO" 7d
run_repo off-site "$OFFSITE_REPO" 30d

if ((failed)); then
  heartbeat BACKUP_FILES fail
  next "docs/server/backup-dan-pemulihan.md, \"restic\"; snapshots also show in Backrest"
  exit 1
fi
write_state last-files-backup.json "{\"finishedAt\":\"$(now_iso)\",\"paths\":${#paths[@]}}"
heartbeat BACKUP_FILES
