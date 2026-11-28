#!/usr/bin/env bash
#
# Monthly restore drill (R3-05, D-430, D-485): restores the newest backup from the
# OFF-SITE repository into a throwaway PostgreSQL container, replays WAL to the end of
# the archive, checks the data, times it, and removes the container again.
# Until the standby VPS exists this runs on the production VPS itself.
#
#   sudo restore-drill.sh [production|staging] [--keep]     (default production)
#
#   --keep   leave the drill container running for a look (remove it afterwards with
#            docker rm -f sigrak-drill-<env>; docker volume rm sigrak-drill-<env>)
#
# Safety: the drill container sees only the off-site repository, read through its own
# pgBackRest settings, and starts with archive_mode=off, so it never writes WAL or
# backups anywhere. It has no published port and is limited to 2 CPUs / 4 GB.
#
# Checks: migrations table (adonis_schema) not empty; row counts and newest created_at
# of RESTORE_DRILL_TABLES (stack.env; default below), next to the live counts.
# Writes <env>/status/restore-drill.last-success (read by check-app),
# <BACKUP_DIR>/state/restore-drill.json (details) and one line in restore-drill.log. Heartbeat RESTORE_DRILL (/fail on failure).
set -euo pipefail
# shellcheck source-path=SCRIPTDIR source=../backup/lib/backup-common.sh
source "$(dirname "$(readlink -f "$0")")/../backup/lib/backup-common.sh"

args=("$@")
# check-app's NEXT line runs it without arguments: production is the default.
[[ ${args[0]:-} == production || ${args[0]:-} == staging ]] || args=(production "${args[@]}")
backup_init "${args[0]}"
keep=0
[[ ${args[1]:-} == --keep ]] && keep=1
require_values BACKUP_S3_ENDPOINT BACKUP_S3_BUCKET BACKUP_S3_KEY BACKUP_S3_KEY_SECRET BACKUP_PG_CIPHER_PASS DB_DATABASE
take_lock restore-drill

name=sigrak-drill-$BACKUP_ENV
db=$(stack_value DB_DATABASE)
tables=$(stack_value RESTORE_DRILL_TABLES)
tables=${tables:-schools users school_memberships generations}
timeout=${RESTORE_DRILL_TIMEOUT:-3600}
pgdata=/var/lib/postgresql/19/docker

echo "Restore drill $BACKUP_ENV ($(now_iso))"
require_pg
image=$(docker inspect -f '{{.Config.Image}}' "$PG_CID")

fail_drill() {
  bad "$1"
  write_state restore-drill.json "{\"finishedAt\":\"$(now_iso)\",\"ok\":false,\"problem\":\"$1\"}"
  printf '%s fail %s\n' "$(now_iso)" "$1" >>"$STATE_DIR/restore-drill.log"
  heartbeat RESTORE_DRILL fail
  next "sudo $0 $BACKUP_ENV --keep, then docker logs $name; docs/server/backup-dan-pemulihan.md \"Latihan pemulihan\""
  exit 1
}
# shellcheck disable=SC2317 # called by the EXIT trap
cleanup() {
  ((keep)) && return 0
  docker rm -f "$name" >/dev/null 2>&1 || true
  docker volume rm -f "$name" >/dev/null 2>&1 || true
}
trap cleanup EXIT
trap 'fail_drill "unexpected error at line $LINENO"' ERR

# Off-site repository as the drill's only repository (repo1), from stack.env.
s3_env BACKUP_S3
docker_ca_args
PGBACKREST_REPO1_TYPE=s3
PGBACKREST_REPO1_PATH=/$S3_PREFIX/pgbackrest
PGBACKREST_REPO1_S3_ENDPOINT=$(stack_value BACKUP_S3_ENDPOINT)
PGBACKREST_REPO1_STORAGE_PORT=$(stack_value BACKUP_S3_PORT)
PGBACKREST_REPO1_STORAGE_PORT=${PGBACKREST_REPO1_STORAGE_PORT:-443}
PGBACKREST_REPO1_S3_BUCKET=$S3_BUCKET
PGBACKREST_REPO1_S3_REGION=$S3_REGION
PGBACKREST_REPO1_S3_KEY=$S3_KEY
PGBACKREST_REPO1_S3_KEY_SECRET=$S3_KEY_SECRET
PGBACKREST_REPO1_S3_URI_STYLE=$S3_URI_STYLE
PGBACKREST_REPO1_CIPHER_TYPE=aes-256-cbc
PGBACKREST_REPO1_CIPHER_PASS=$(stack_value BACKUP_PG_CIPHER_PASS)
PGBACKREST_STANZA=$PG_STANZA
PGBACKREST_PG1_PATH=$pgdata
PGBACKREST_LOG_PATH=/tmp
PGBACKREST_LOCK_PATH=/tmp
PGBACKREST_SPOOL_PATH=/tmp
PGBACKREST_PROCESS_MAX=2
export PGBACKREST_REPO1_TYPE PGBACKREST_REPO1_PATH PGBACKREST_REPO1_S3_ENDPOINT \
  PGBACKREST_REPO1_STORAGE_PORT PGBACKREST_REPO1_S3_BUCKET PGBACKREST_REPO1_S3_REGION \
  PGBACKREST_REPO1_S3_KEY PGBACKREST_REPO1_S3_KEY_SECRET PGBACKREST_REPO1_S3_URI_STYLE \
  PGBACKREST_REPO1_CIPHER_TYPE PGBACKREST_REPO1_CIPHER_PASS PGBACKREST_STANZA \
  PGBACKREST_PG1_PATH PGBACKREST_LOG_PATH PGBACKREST_LOCK_PATH PGBACKREST_SPOOL_PATH \
  PGBACKREST_PROCESS_MAX
[[ -n ${S3_CA:-} ]] && export PGBACKREST_REPO1_STORAGE_CA_FILE=/etc/sigrak-backup/ca.crt
mapfile -t env_args < <(compgen -e | grep '^PGBACKREST_' | sed 's/^/-e\n/')

# The drill uses its own empty config file, never the live one.
docker rm -f "$name" >/dev/null 2>&1 || true
docker volume rm -f "$name" >/dev/null 2>&1 || true
docker volume create --label "sigrak.restore-drill=$BACKUP_ENV" "$name" >/dev/null
common=(--network "$BACKUP_DOCKER_NETWORK" -u postgres -v "$name:/var/lib/postgresql"
  --tmpfs /tmp --tmpfs "/var/run/postgresql:uid=999,gid=999"
  -e PGBACKREST_CONFIG=/dev/null "${env_args[@]}" "${CA_ARGS[@]}"
  --cpus 2 --memory 4g --label "sigrak.restore-drill=$BACKUP_ENV")

started=$(date +%s)
# The volume root belongs to root; the data folder must belong to postgres.
docker run --rm -u 0 -v "$name:/var/lib/postgresql" --entrypoint install "$image" \
  -d -o postgres -g postgres -m 0700 "$pgdata"
docker run --rm "${common[@]}" --entrypoint pgbackrest "$image" \
  --archive-mode=off --type=default restore 2>&1 | tail -n 3 ||
  fail_drill "pgbackrest restore failed"
label=$(docker run --rm "${common[@]}" --entrypoint pgbackrest "$image" info --output=json |
  grep -o '"label":"[^"]*"' | tail -n 1 | cut -d'"' -f4 || true)
restored=$(date +%s)
ok "backup $label restored in $((restored - started))s"

docker run -d --name "$name" "${common[@]}" "$image" \
  postgres -c archive_mode=off -c listen_addresses='' -c hot_standby=off \
  -c shared_buffers=512MB -c max_wal_size=4GB >/dev/null

# hot_standby=off: no connections during recovery, so the drill needs none of the
# primary's max_connections-style settings. Wait until WAL replay reached the end of the
# archive and the server is promoted.
until [[ $(docker exec -u postgres "$name" psql -X -At -c 'SELECT NOT pg_is_in_recovery()' 2>/dev/null) == t ]]; do
  if [[ $(docker inspect -f '{{.State.Running}}' "$name" 2>/dev/null) != true ]]; then
    docker logs --tail 20 "$name" >&2 || true
    fail_drill "drill PostgreSQL stopped during recovery"
  fi
  (($(date +%s) - started < timeout)) || fail_drill "recovery took longer than ${timeout}s"
  sleep 2
done
ready=$(date +%s)
seconds=$((ready - started))
ok "WAL replayed and promoted after ${seconds}s in total"

# --- Sanity checks ----------------------------------------------------------------------
dq() { docker exec -u postgres "$name" psql -X -q -At -v ON_ERROR_STOP=1 -d "$db" -c "$1"; }
lq() { pg_sql "$1" 2>/dev/null || echo '?'; }
migrations=$(dq "SELECT count(*) FROM adonis_schema" 2>/dev/null || echo 0)
((migrations > 0)) || fail_drill "no migrations in adonis_schema of database $db"
last_migration=$(dq "SELECT name FROM adonis_schema ORDER BY id DESC LIMIT 1")
live_migrations=$(lq "SELECT count(*) FROM adonis_schema")
ok "migrations: $migrations (live $live_migrations), newest $last_migration"
[[ $migrations == "$live_migrations" ]] || note "migration count differs from live (a deploy after the backup?)"

newest=''
counts=''
for table in $tables; do
  [[ $table =~ ^[a-z_][a-z0-9_]*$ ]] || continue
  if [[ $(dq "SELECT to_regclass('public.$table') IS NOT NULL") != t ]]; then
    note "table $table not in the restored database"
    continue
  fi
  rows=$(dq "SELECT count(*) FROM public.$table")
  live=$(lq "SELECT count(*) FROM public.$table")
  latest=''
  if [[ $(dq "SELECT count(*) FROM information_schema.columns WHERE table_schema='public' AND table_name='$table' AND column_name='created_at'") == 1 ]]; then
    latest=$(dq "SELECT coalesce(to_char(max(created_at) AT TIME ZONE 'UTC','YYYY-MM-DD\"T\"HH24:MI:SS\"Z\"'),'') FROM public.$table")
    [[ $latest > $newest ]] && newest=$latest
  fi
  ok "$table: $rows rows (live $live)${latest:+, newest created_at $latest}"
  counts+="${counts:+,}\"$table\":$rows"
done

write_state restore-drill.json "{\"finishedAt\":\"$(now_iso)\",\"ok\":true,\"seconds\":$seconds,\"restoreSeconds\":$((restored - started)),\"repo\":\"offsite\",\"label\":\"$label\",\"migrations\":$migrations,\"newestCreatedAt\":\"$newest\",\"rows\":{$counts}}"
printf '%s ok %ss label=%s migrations=%s newest=%s\n' "$(now_iso)" "$seconds" "$label" "$migrations" "${newest:--}" >>"$STATE_DIR/restore-drill.log"
mark_success restore-drill
trap - ERR
ok "drill passed in ${seconds}s (target: under 1 hour, D-405)"
heartbeat RESTORE_DRILL
((keep)) && echo "NEXT: docker exec -it -u postgres $name psql -d $db; then docker rm -f $name; docker volume rm $name"
exit 0
