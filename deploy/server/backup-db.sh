#!/usr/bin/env bash
#
# Database backup with pgBackRest into both repositories (R3-05, D-404, D-430).
#
#   sudo backup-db.sh <production|staging> [auto|full|diff|incr]
#
# auto (the timer): full on Sunday, differential on the other days (pgBackRest turns a
# differential into a full when there is none yet). Each repository gets its own backup:
# repo1 local (7 days), repo2 off-site S3 (30 days); expiry runs after each backup.
# Afterwards: `pgbackrest check` (WAL reaches both repositories), the marker
# <BACKUP_DIR>/state/last-backup.json for the health page, <env>/status/backup.last-success
# for check-app, and the Better
# Stack heartbeat BACKUP_DB (/fail when any step failed).
set -euo pipefail
# shellcheck source-path=SCRIPTDIR source=../backup/lib/backup-common.sh
source "$(dirname "$(readlink -f "$0")")/../backup/lib/backup-common.sh"

backup_init "${1:-}"
btype=${2:-auto}
case $btype in
  auto) if [[ $(TZ=Asia/Jakarta date +%u) == 7 ]]; then btype='full'; else btype='diff'; fi ;;
  full | diff | incr) ;;
  *) die "unknown backup type: $btype (auto, full, diff, incr)" ;;
esac
take_lock backup-db

echo "Database backup $BACKUP_ENV ($btype)"
require_pg
failed=0
trap 'heartbeat BACKUP_DB fail' ERR

started=$(date +%s)
for repo in 1 2; do
  if pg_exec pgbackrest --stanza="$PG_STANZA" --repo="$repo" --type="$btype" backup; then
    ok "repo$repo: $btype backup done"
  else
    bad "repo$repo: $btype backup failed"
    failed=1
  fi
done

if pg_exec pgbackrest --stanza="$PG_STANZA" check >/dev/null; then
  ok "WAL archiving reaches both repositories"
else
  bad "pgbackrest check failed"
  failed=1
fi
seconds=$(($(date +%s) - started))
trap - ERR

if ((failed)); then
  heartbeat BACKUP_DB fail
  next "docker exec -u postgres $PG_CID pgbackrest --stanza=$PG_STANZA info; see docs/server/runbook-insiden.md \"Backup atau WAL terlambat\""
  exit 1
fi

label=$(pg_exec pgbackrest --stanza="$PG_STANZA" --repo=2 info --output=json |
  grep -o '"label":"[^"]*"' | tail -n 1 | cut -d'"' -f4 || true)
write_state last-backup.json "{\"finishedAt\":\"$(now_iso)\",\"type\":\"$btype\",\"label\":\"$label\",\"seconds\":$seconds,\"repos\":[\"local\",\"offsite\"]}"
mark_success backup
ok "marker $STATE_DIR/last-backup.json and status/backup.last-success ($label, ${seconds}s)"
heartbeat BACKUP_DB
