#!/usr/bin/env bash
#
# WAL archiving check, every 5 minutes from a timer (R3-05, D-405: RPO <= 5 min).
#
#   sudo backup-wal-check.sh <production|staging>
#
# Reads pg_stat_archiver: how many finished WAL segments are still waiting and how old
# the oldest waiting data can be. archive_command (pgBackRest, asynchronous) reports a
# segment as archived only after it is in every repository, so "archived" here means
# off-site too. Fails when segments wait longer than BACKUP_WAL_MAX_LAG seconds (300)
# or the last attempt failed. Pings the heartbeat BACKUP_WAL (/fail on a problem) and
# writes <BACKUP_DIR>/state/wal-check.json for check-app.
set -euo pipefail
# shellcheck source-path=SCRIPTDIR source=../backup/lib/backup-common.sh
source "$(dirname "$(readlink -f "$0")")/../backup/lib/backup-common.sh"

backup_init "${1:-}"
max_lag=${BACKUP_WAL_MAX_LAG:-300}
take_lock backup-wal

require_pg
row=$(pg_sql "SELECT coalesce(current_setting('archive_mode'),''),
  coalesce(last_archived_wal,''),
  coalesce(extract(epoch FROM now() - last_archived_time)::bigint, -1),
  coalesce(last_failed_wal,''),
  coalesce(extract(epoch FROM now() - last_failed_time)::bigint, -1),
  pg_walfile_name(pg_current_wal_lsn()),
  current_setting('wal_segment_size')
  FROM pg_stat_archiver") || {
  bad "cannot query pg_stat_archiver"
  heartbeat BACKUP_WAL fail
  exit 1
}
IFS='|' read -r mode last_wal last_age failed_wal failed_age current_wal seg_size <<<"$row"

# Segment number of a WAL file name (timeline, log, segment; 8 hex digits each).
segments_per_log() {
  local size=$1 bytes
  case $size in
    *MB) bytes=$((${size%MB} * 1024 * 1024)) ;;
    *GB) bytes=$((${size%GB} * 1024 * 1024 * 1024)) ;;
    *) bytes=$size ;;
  esac
  echo $((0x100000000 / bytes))
}
segno() { echo $((16#${1:8:8} * $2 + 16#${1:16:8})); }

problem=''
if [[ $mode != on && $mode != always ]]; then
  problem="archive_mode is '$mode'"
elif [[ -z $last_wal ]]; then
  problem="no WAL segment archived yet"
else
  per_log=$(segments_per_log "$seg_size")
  # The current segment is still being written; everything before it should be archived.
  waiting=$(($(segno "$current_wal" "$per_log") - $(segno "$last_wal" "$per_log") - 1))
  ((waiting < 0)) && waiting=0
  if ((waiting > 0 && last_age > max_lag)); then
    problem="$waiting WAL segment(s) waiting; last archived ${last_age}s ago (limit ${max_lag}s)"
  elif [[ -n $failed_wal ]] && ((failed_age >= 0 && failed_age < last_age)); then
    problem="last archive attempt failed ($failed_wal, ${failed_age}s ago)"
  fi
fi

if [[ -n $problem ]]; then
  bad "$BACKUP_ENV WAL: $problem"
  write_state wal-check.json "{\"checkedAt\":\"$(now_iso)\",\"ok\":false,\"problem\":\"$problem\"}"
  heartbeat BACKUP_WAL fail
  next "docker exec -u postgres $PG_CID pgbackrest --stanza=$PG_STANZA check; see docs/server/runbook-insiden.md \"Backup atau WAL terlambat\""
  exit 1
fi
ok "$BACKUP_ENV WAL: $waiting segment(s) waiting, last archived ${last_age}s ago ($last_wal)"
write_state wal-check.json "{\"checkedAt\":\"$(now_iso)\",\"ok\":true,\"waiting\":$waiting,\"lastArchivedSecondsAgo\":$last_age}"
heartbeat BACKUP_WAL
