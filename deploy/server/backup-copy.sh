#!/usr/bin/env bash
#
# Monthly encrypted copy of the off-site backups to a second provider (R3-05, D-404,
# D-484: production Cloudflare R2).
#
#   sudo backup-copy.sh <production|staging>
#
# Copies <off-site bucket>/<prefix>/{pgbackrest,restic} to
# <copy bucket>/<copy prefix>/<YYYY-MM>/ with rclone. The data is already encrypted by
# pgBackRest and restic (same cipher pass and password), so the copy is encrypted too.
# pgBackRest's backup folders go first and the WAL archive after them, so every copied
# backup has its WAL. Then both copies are opened (pgbackrest info, restic snapshots) to
# prove they read back, and monthly copies beyond BACKUP_COPY_KEEP (3) are removed.
# The R2 bucket lock must be shorter than the keep period (guide, "Kunci bucket").
# Heartbeat BACKUP_COPY.
set -euo pipefail
# shellcheck source-path=SCRIPTDIR source=../backup/lib/backup-common.sh
source "$(dirname "$(readlink -f "$0")")/../backup/lib/backup-common.sh"

backup_init "${1:-}"
require_values BACKUP_S3_ENDPOINT BACKUP_S3_BUCKET BACKUP_S3_KEY BACKUP_S3_KEY_SECRET \
  BACKUP_COPY_S3_ENDPOINT BACKUP_COPY_S3_BUCKET BACKUP_COPY_S3_KEY BACKUP_COPY_S3_KEY_SECRET \
  BACKUP_PG_CIPHER_PASS BACKUP_RESTIC_PASSWORD
take_lock backup-copy
month=${BACKUP_COPY_MONTH:-$(date -u +%Y-%m)}
keep=$(stack_value BACKUP_COPY_KEEP)
keep=${keep:-3}

echo "Monthly copy $BACKUP_ENV -> $month"
trap 'heartbeat BACKUP_COPY fail' ERR

# rclone remotes "src" and "dst" from environment variables (no config file on disk).
s3_env BACKUP_S3
src_path=$S3_PATH
export RCLONE_CONFIG_SRC_TYPE=s3 RCLONE_CONFIG_SRC_PROVIDER=Other
export RCLONE_CONFIG_SRC_ENDPOINT=$S3_URL RCLONE_CONFIG_SRC_REGION=$S3_REGION
export RCLONE_CONFIG_SRC_ACCESS_KEY_ID=$S3_KEY RCLONE_CONFIG_SRC_SECRET_ACCESS_KEY=$S3_KEY_SECRET
RCLONE_CONFIG_SRC_FORCE_PATH_STYLE=false
[[ $S3_URI_STYLE == path ]] && RCLONE_CONFIG_SRC_FORCE_PATH_STYLE=true
export RCLONE_CONFIG_SRC_FORCE_PATH_STYLE
src_ca=$S3_CA
s3_env BACKUP_COPY_S3
dst_path=$S3_PATH/$month
export RCLONE_CONFIG_DST_TYPE=s3 RCLONE_CONFIG_DST_PROVIDER=Other
export RCLONE_CONFIG_DST_ENDPOINT=$S3_URL RCLONE_CONFIG_DST_REGION=${S3_REGION:-auto}
export RCLONE_CONFIG_DST_ACCESS_KEY_ID=$S3_KEY RCLONE_CONFIG_DST_SECRET_ACCESS_KEY=$S3_KEY_SECRET
export RCLONE_CONFIG_DST_FORCE_PATH_STYLE=true
# The bucket exists already; a token limited to one bucket may not check or create buckets.
export RCLONE_CONFIG_DST_NO_CHECK_BUCKET=true
S3_CA=${S3_CA:-$src_ca}
docker_ca_args

rclone_run() {
  local ca=()
  [[ -n ${S3_CA:-} ]] && ca=(--ca-cert /etc/sigrak-backup/ca.crt)
  # shellcheck disable=SC2046 # pass every RCLONE_CONFIG_* variable by name
  docker run --rm --network "$BACKUP_DOCKER_NETWORK" \
    $(compgen -e | grep '^RCLONE_CONFIG_' | sed 's/^/-e /') \
    "${CA_ARGS[@]}" "$RCLONE_IMAGE" "${ca[@]}" --stats-log-level NOTICE "$@"
}

started=$(date +%s)
rclone_run copy --checksum "src:$src_path/pgbackrest" "dst:$dst_path/pgbackrest" --exclude '/archive/**'
rclone_run copy --checksum "src:$src_path/pgbackrest/archive" "dst:$dst_path/pgbackrest/archive"
ok "pgBackRest repository copied to $dst_path/pgbackrest"
rclone_run copy --checksum "src:$src_path/restic" "dst:$dst_path/restic"
ok "restic repository copied to $dst_path/restic"

# Read the copies back with the same tools a restore would use.
require_pg
image=$(docker inspect -f '{{.Config.Image}}' "$PG_CID")
PGBACKREST_REPO1_TYPE=s3
PGBACKREST_REPO1_PATH=/$S3_PREFIX/$month/pgbackrest
PGBACKREST_REPO1_S3_ENDPOINT=${S3_URL#https://}
PGBACKREST_REPO1_STORAGE_PORT=443
if [[ $PGBACKREST_REPO1_S3_ENDPOINT == *:* ]]; then
  PGBACKREST_REPO1_STORAGE_PORT=${PGBACKREST_REPO1_S3_ENDPOINT##*:}
  PGBACKREST_REPO1_S3_ENDPOINT=${PGBACKREST_REPO1_S3_ENDPOINT%:*}
fi
PGBACKREST_REPO1_S3_BUCKET=$S3_BUCKET
PGBACKREST_REPO1_S3_REGION=${S3_REGION:-auto}
PGBACKREST_REPO1_S3_KEY=$S3_KEY
PGBACKREST_REPO1_S3_KEY_SECRET=$S3_KEY_SECRET
PGBACKREST_REPO1_S3_URI_STYLE=path
PGBACKREST_REPO1_CIPHER_TYPE=aes-256-cbc
PGBACKREST_REPO1_CIPHER_PASS=$(stack_value BACKUP_PG_CIPHER_PASS)
export PGBACKREST_REPO1_TYPE PGBACKREST_REPO1_PATH PGBACKREST_REPO1_S3_ENDPOINT \
  PGBACKREST_REPO1_STORAGE_PORT PGBACKREST_REPO1_S3_BUCKET PGBACKREST_REPO1_S3_REGION \
  PGBACKREST_REPO1_S3_KEY PGBACKREST_REPO1_S3_KEY_SECRET PGBACKREST_REPO1_S3_URI_STYLE \
  PGBACKREST_REPO1_CIPHER_TYPE PGBACKREST_REPO1_CIPHER_PASS
ca_env=()
[[ -n ${S3_CA:-} ]] && ca_env=(-e PGBACKREST_REPO1_STORAGE_CA_FILE=/etc/sigrak-backup/ca.crt)
# shellcheck disable=SC2046
info=$(docker run --rm --network "$BACKUP_DOCKER_NETWORK" -u postgres \
  $(compgen -e | grep '^PGBACKREST_REPO1_' | sed 's/^/-e /') "${ca_env[@]}" "${CA_ARGS[@]}" \
  -e PGBACKREST_LOG_PATH=/tmp -e PGBACKREST_LOCK_PATH=/tmp \
  --entrypoint pgbackrest "$image" --stanza="$PG_STANZA" info)
backups=$(grep -c 'backup: ' <<<"$info" || true)
((backups > 0)) || {
  bad "the pgBackRest copy lists no backup"
  false
}
ok "pgBackRest copy reads back: $backups backup(s)"

RESTIC_PASSWORD=$(stack_value BACKUP_RESTIC_PASSWORD)
AWS_ACCESS_KEY_ID=$S3_KEY AWS_SECRET_ACCESS_KEY=$S3_KEY_SECRET AWS_DEFAULT_REGION=${S3_REGION:-auto}
export RESTIC_PASSWORD AWS_ACCESS_KEY_ID AWS_SECRET_ACCESS_KEY AWS_DEFAULT_REGION
restic_ca=()
[[ -n ${S3_CA:-} ]] && restic_ca=(--cacert /etc/sigrak-backup/ca.crt)
snapshots=$(docker run --rm --network "$BACKUP_DOCKER_NETWORK" \
  -e RESTIC_PASSWORD -e AWS_ACCESS_KEY_ID -e AWS_SECRET_ACCESS_KEY -e AWS_DEFAULT_REGION \
  "${CA_ARGS[@]}" "$RESTIC_IMAGE" "${restic_ca[@]}" --no-lock --no-cache \
  -r "s3:$S3_URL/$dst_path/restic" snapshots --compact | grep -c '^[0-9a-f]\{8\} ' || true)
((snapshots > 0)) || {
  bad "the restic copy lists no snapshot"
  false
}
ok "restic copy reads back: $snapshots snapshot(s)"

# Keep the newest $keep monthly folders.
mapfile -t months < <(rclone_run lsf --dirs-only "dst:$S3_PATH" | tr -d '/' | grep -E '^[0-9]{4}-[0-9]{2}$' | sort)
remove=$((${#months[@]} - keep))
for ((i = 0; i < remove; i++)); do
  if rclone_run purge "dst:$S3_PATH/${months[i]}"; then
    ok "old copy ${months[i]} removed"
  else
    bad "old copy ${months[i]} could not be removed (still locked?)"
  fi
done

seconds=$(($(date +%s) - started))
trap - ERR
write_state last-copy.json "{\"finishedAt\":\"$(now_iso)\",\"month\":\"$month\",\"seconds\":$seconds}"
heartbeat BACKUP_COPY
