#!/usr/bin/env bash
#
# Backup before a deploy (called by deploy/server/deploy.sh step 3; R3-05).
#
#   sudo backup-pre-deploy.sh <production|staging>
#
# Migrations are never rolled back (D-085); this is the point to restore to.
#   - postgres running with pgBackRest and a stanza: incremental backup into the local
#     repository (repo1; fast). WAL keeps flowing off-site as usual.
#   - postgres running without pgBackRest (before backup-setup.sh): pg_dump of the app
#     database to <BACKUP_DIR>/pre-deploy/ (newest 3 kept).
#   - no postgres running (first deploy): nothing to back up.
set -euo pipefail
# shellcheck source-path=SCRIPTDIR source=../backup/lib/backup-common.sh
source "$(dirname "$(readlink -f "$0")")/../backup/lib/backup-common.sh"

backup_init "${1:-}"
PG_CID=$(pg_container)
if [[ -z $PG_CID ]]; then
  note "no running postgres in $BACKUP_PROJECT: first deploy, nothing to back up"
  exit 0
fi

if pg_exec sh -c 'command -v pgbackrest' >/dev/null 2>&1 &&
  pg_exec pgbackrest --stanza="$PG_STANZA" --repo=1 info 2>/dev/null | grep -q 'status: ok'; then
  pg_exec pgbackrest --stanza="$PG_STANZA" --repo=1 --type=incr backup
  write_state last-backup.json "{\"finishedAt\":\"$(now_iso)\",\"type\":\"incr\",\"repos\":[\"local\"],\"reason\":\"pre-deploy\"}"
  ok "pre-deploy incremental backup in the local pgBackRest repository"
  exit 0
fi

db=$(stack_value DB_DATABASE)
dir=$BACKUP_DIR/pre-deploy
install -d -m 0700 "$dir"
file=$dir/$db-$(date -u +%Y%m%dT%H%M%SZ).dump
umask 077
pg_exec pg_dump -Fc -d "$db" >"$file.tmp"
mv "$file.tmp" "$file"
find "$dir" -maxdepth 1 -name '*.dump' -printf '%T@ %p\n' | sort -rn | tail -n +4 | cut -d' ' -f2- | xargs -r rm -f
ok "pre-deploy pg_dump: $file ($(du -h "$file" | cut -f1))"
note "pgBackRest is not set up yet"
next "sudo $(dirname "$0")/backup-setup.sh $BACKUP_ENV"
