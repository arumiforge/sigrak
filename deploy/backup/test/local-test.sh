#!/usr/bin/env bash
#
# Local end-to-end test of the backup layer (R3-05) on Docker, with MinIO standing in for
# the S3 providers (IDCloudHost, R2, B2). Not for servers.
#
#   bash deploy/backup/test/local-test.sh [workdir]
#
# Runs the real scripts from deploy/server against a PostgreSQL 18 container built from
# deploy/backup/postgres, then measures:
#   - WAL lag: commit -> WAL segment confirmed in the S3 repository (archive_timeout 60 s);
#   - RPO after a crash: rows lost when the server dies and only S3 is left;
#   - point-in-time restore to a timestamp from S3, and its duration;
#   - restore drill, restic backup/restore of a files volume, monthly copy with read-back;
#   - pruning/expiry on an Object Lock bucket (versioning keeps locked versions).
# Docker resources are named r3-05-* and removed at the end (also on failure).
# Needs: docker, openssl, python3, curl. Host ports 18500-18511.
set -euo pipefail

repo_root=$(cd "$(dirname "$(readlink -f "$0")")/../../.." && pwd)
work=${1:-$(mktemp -d)}
mkdir -p "$work"
work=$(cd "$work" && pwd)
net=r3-05-net
project=r3-05-pitr
pg_image=${PG_IMAGE:-r3-05-postgres:18-pgbackrest}
minio_image=pgsty/minio:RELEASE.2026-08-04T00-00-00Z@sha256:b6bfe7239bfc83fb90d31612d9704d86039dd714f7904b3f1ad68f211e602372
mc_image=pgsty/mc:RELEASE.2026-11-12T00-00-00Z@sha256:b532278b7a3747dbab6fe45eebb40a653efa704e6758e24e9d9ec54fc96c1800
results=$work/results.txt
: >"$results"

log() { printf '\n== %s\n' "$*"; }
result() { printf '%s\n' "$*" | tee -a "$results"; }
cleanup() {
  docker rm -f r3-05-minio r3-05-pg r3-05-pitr-restore r3-05-crash-restore sigrak-drill-production >/dev/null 2>&1 || true
  docker volume rm -f r3-05-pg-data r3-05-pitr-restore r3-05-crash-restore r3-05-files-test sigrak-drill-production sigrak-restic-cache >/dev/null 2>&1 || true
  docker network rm "$net" >/dev/null 2>&1 || true
  if [[ -n ${hb_pid:-} ]]; then kill "$hb_pid" 2>/dev/null || true; fi
}
trap cleanup EXIT

# --- MinIO with TLS (pgBackRest talks HTTPS only) --------------------------------------
log "MinIO"
cleanup
docker network create "$net" >/dev/null
mkdir -p "$work/certs/CAs"
openssl req -x509 -newkey rsa:2048 -nodes -days 2 -subj /CN=minio \
  -addext "subjectAltName=DNS:minio,DNS:localhost" \
  -keyout "$work/certs/private.key" -out "$work/certs/public.crt" 2>/dev/null
chmod 0644 "$work/certs/private.key"
cp "$work/certs/public.crt" "$work/ca.crt"
minio_user=r305admin
minio_pass=$(openssl rand -hex 16)
docker run -d --name r3-05-minio --network "$net" --network-alias minio \
  -p 127.0.0.1:18500:9000 \
  -e MINIO_ROOT_USER="$minio_user" -e MINIO_ROOT_PASSWORD="$minio_pass" \
  -v "$work/certs:/certs:ro" \
  "$minio_image" server /data --certs-dir /certs >/dev/null
mc() {
  docker run --rm --network "$net" -v "$work/ca.crt:/ca.crt:ro" \
    -e MC_HOST_m="https://$minio_user:$minio_pass@minio:9000" \
    --entrypoint sh "$mc_image" -c 'mkdir -p /root/.mc/certs/CAs && cp /ca.crt /root/.mc/certs/CAs/ && mc "$@"' mc "$@"
}
until mc ready m >/dev/null 2>&1; do sleep 1; done
# Off-site bucket with Object Lock (implies versioning), default retention 1 day.
# The copy bucket stands in for R2 (bucket lock rules, no versioning): a plain bucket.
mc mb --with-lock m/sigrak-backup >/dev/null
mc retention set --default GOVERNANCE 1d m/sigrak-backup >/dev/null
mc mb m/sigrak-copy >/dev/null
mc version info m/sigrak-backup
result "MinIO: off-site bucket with Object Lock (GOVERNANCE 1d, versioning on); copy bucket plain"

# --- Heartbeat catcher ---------------------------------------------------------------------
cat >"$work/hb.py" <<'EOF'
import http.server, sys
class H(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_response(200); self.end_headers()
        sys.stdout.write(self.path + "\n"); sys.stdout.flush()
    do_HEAD = do_GET
    def log_message(self, *a): pass
http.server.HTTPServer(("127.0.0.1", 18510), H).serve_forever()
EOF
python3 -I "$work/hb.py" >"$work/heartbeats.log" 2>&1 &
hb_pid=$!

# --- Environment as on the server ------------------------------------------------------
log "stack.env"
root=$work/apps
envdir=$root/production
mkdir -p "$envdir/deploy"
ln -sfn "$repo_root/deploy/backup" "$envdir/deploy/backup"
ln -sfn "$repo_root/deploy/server" "$envdir/deploy/server"
pg_pass=$(openssl rand -hex 32)
restic_pass=$(openssl rand -hex 32)
cat >"$envdir/stack.env" <<EOF
DB_DATABASE=sigrak_test_r305
POSTGRES_IMAGE=$pg_image
BACKUP_DIR=$envdir/backups
BACKUP_S3_ENDPOINT=minio
BACKUP_S3_PORT=9000
BACKUP_S3_REGION=us-east-1
BACKUP_S3_BUCKET=sigrak-backup
BACKUP_S3_PREFIX=sigrak-production
BACKUP_S3_URI_STYLE=path
BACKUP_S3_KEY=$minio_user
BACKUP_S3_KEY_SECRET=$minio_pass
BACKUP_S3_CA_FILE=$work/ca.crt
BACKUP_PG_CIPHER_PASS=$pg_pass
BACKUP_RESTIC_PASSWORD=$restic_pass
BACKUP_RESTIC_HOST_PATHS=0
BACKUP_RESTIC_VOLUMES=r3-05-files-test
BACKUP_COPY_S3_ENDPOINT=minio
BACKUP_COPY_S3_PORT=9000
BACKUP_COPY_S3_REGION=us-east-1
BACKUP_COPY_S3_BUCKET=sigrak-copy
BACKUP_COPY_S3_PREFIX=sigrak-production
BACKUP_COPY_S3_KEY=$minio_user
BACKUP_COPY_S3_KEY_SECRET=$minio_pass
BACKUP_COPY_KEEP=3
RESTORE_DRILL_TABLES=schools generations
BETTERSTACK_HEARTBEAT_BACKUP_DB=http://127.0.0.1:18510/db
BETTERSTACK_HEARTBEAT_BACKUP_WAL=http://127.0.0.1:18510/wal
BETTERSTACK_HEARTBEAT_BACKUP_FILES=http://127.0.0.1:18510/files
BETTERSTACK_HEARTBEAT_BACKUP_COPY=http://127.0.0.1:18510/copy
BETTERSTACK_HEARTBEAT_RESTORE_DRILL=http://127.0.0.1:18510/drill
EOF
chmod 0600 "$envdir/stack.env"
export SIGRAK_ROOT=$root BACKUP_PROJECT=$project BACKUP_DOCKER_NETWORK=$net
mkdir -p "$envdir/backups/pgbackrest"
chown 999:999 "$envdir/backups/pgbackrest"

# --- PostgreSQL 18 + pgBackRest, configured like the postgres service in compose.yaml --
log "PostgreSQL"
docker image inspect "$pg_image" >/dev/null 2>&1 || docker build -q -t "$pg_image" "$repo_root/deploy/backup/postgres"
mkdir -p "$work/conf.d"
cp "$repo_root/deploy/postgres/conf.d/archive.conf" "$work/conf.d/"
cat >"$work/test.conf" <<'EOF'
listen_addresses = ''
wal_level = replica
max_wal_senders = 3
include_dir = '/etc/postgresql/conf.d'
EOF
pg_env=(
  -e PGBACKREST_REPO1_CIPHER_PASS="$pg_pass" -e PGBACKREST_REPO2_CIPHER_PASS="$pg_pass"
  -e PGBACKREST_REPO2_S3_ENDPOINT=minio -e PGBACKREST_REPO2_STORAGE_PORT=9000
  -e PGBACKREST_REPO2_S3_REGION=us-east-1 -e PGBACKREST_REPO2_S3_BUCKET=sigrak-backup
  -e PGBACKREST_REPO2_S3_KEY="$minio_user" -e PGBACKREST_REPO2_S3_KEY_SECRET="$minio_pass"
  -e PGBACKREST_REPO2_S3_URI_STYLE=path -e PGBACKREST_REPO2_PATH=/sigrak-production/pgbackrest
  -e PGBACKREST_REPO2_STORAGE_CA_FILE=/etc/sigrak-backup/ca.crt
)
docker run -d --name r3-05-pg --network "$net" \
  --label com.docker.compose.project=$project --label com.docker.compose.service=postgres \
  --read-only --tmpfs /tmp --tmpfs /var/run/postgresql:uid=999,gid=999 \
  -e POSTGRES_HOST_AUTH_METHOD=trust -e POSTGRES_DB=sigrak_test_r305 \
  "${pg_env[@]}" \
  -v r3-05-pg-data:/var/lib/postgresql \
  -v "$repo_root/deploy/backup/pgbackrest/pgbackrest.conf:/etc/pgbackrest/pgbackrest.conf:ro" \
  -v "$work/test.conf:/etc/postgresql/test.conf:ro" -v "$work/conf.d:/etc/postgresql/conf.d:ro" \
  -v "$envdir/backups/pgbackrest:/var/lib/pgbackrest" \
  -v "$work/ca.crt:/etc/sigrak-backup/ca.crt:ro" \
  --tmpfs /var/spool/pgbackrest:uid=999,gid=999 \
  "$pg_image" postgres -c config_file=/etc/postgresql/test.conf >/dev/null
psql() { docker exec -u postgres r3-05-pg psql -X -q -At -v ON_ERROR_STOP=1 -d sigrak_test_r305 "$@"; }
# The entrypoint starts a temporary server for initdb first; wait for the real one.
until [[ $(docker logs r3-05-pg 2>&1 | grep -c 'ready to accept connections') -ge 2 ]]; do
  [[ $(docker inspect -f '{{.State.Running}}' r3-05-pg) == true ]] || {
    docker logs --tail 30 r3-05-pg
    exit 1
  }
  sleep 1
done
psql -c "CREATE TABLE adonis_schema (id serial PRIMARY KEY, name text NOT NULL, batch int NOT NULL DEFAULT 1, migration_time timestamptz DEFAULT now());
INSERT INTO adonis_schema (name) VALUES ('database/migrations/1764200000001_create_regions_table'), ('database/migrations/1764200000002_create_schools_table');
CREATE TABLE schools (id bigserial PRIMARY KEY, name text, created_at timestamptz NOT NULL DEFAULT clock_timestamp());
INSERT INTO schools (name) SELECT 'SD Uji ' || g FROM generate_series(1, 500) g;
CREATE TABLE generations (id bigserial PRIMARY KEY, payload text, created_at timestamptz NOT NULL DEFAULT clock_timestamp());
INSERT INTO generations (payload) SELECT repeat(md5(g::text), 20) FROM generate_series(1, 200000) g;"
result "PostgreSQL: $(docker exec r3-05-pg postgres --version), $(docker exec r3-05-pg pgbackrest version)"
result "Database size: $(psql -c "SELECT pg_size_pretty(pg_database_size('sigrak_test_r305'))")"

# --- Files volume for restic --------------------------------------------------------------
docker volume create r3-05-files-test >/dev/null
docker run --rm -v r3-05-files-test:/v --entrypoint sh "$pg_image" -c \
  'mkdir -p /v/a/b && for i in $(seq 1 50); do head -c 20000 /dev/urandom > /v/a/b/file$i.bin; done; echo halo > /v/a/catatan.txt'
files_sum=$(docker run --rm -v r3-05-files-test:/v --entrypoint sh "$pg_image" -c 'cd /v && find . -type f -exec md5sum {} + | LC_ALL=C sort -k2 | md5sum')

# --- Setup and first backups (the real scripts) ----------------------------------------------
log "backup-setup.sh"
bash "$repo_root/deploy/server/backup-setup.sh" production --no-timers
log "backup-db.sh full"
t0=$(date +%s.%N)
bash "$repo_root/deploy/server/backup-db.sh" production full
result "Full backup (both repositories): $(printf '%.1f' "$(echo "$(date +%s.%N) - $t0" | bc)") s"
cat "$envdir/backups/state/last-backup.json"

# --- Continuous writes; WAL lag samples ---------------------------------------------------
log "writer + WAL lag"
docker exec -d -u postgres r3-05-pg sh -c 'while :; do psql -X -q -d sigrak_test_r305 -c "INSERT INTO generations (payload) VALUES (md5(random()::text))"; sleep 0.2; done'
lags=()
for i in 1 2 3 4 5; do
  sleep $((7 * i))
  wal=$(psql -c "INSERT INTO generations (payload) VALUES ('lag-probe-$i') RETURNING pg_walfile_name(pg_current_wal_lsn())")
  wal=${wal%%$'\n'*}
  start=$(date +%s.%N)
  until [[ $(psql -c "SELECT coalesce(last_archived_wal,'') >= '$wal' FROM pg_stat_archiver") == t ]]; do sleep 0.5; done
  lag=$(echo "$(date +%s.%N) - $start" | bc)
  lags+=("$(printf '%.1f' "$lag")")
done
result "WAL lag commit -> in S3 repo (5 samples, archive_timeout 60 s): ${lags[*]} s"

log "backup-wal-check.sh"
bash "$repo_root/deploy/server/backup-wal-check.sh" production

log "differential backup"
bash "$repo_root/deploy/server/backup-db.sh" production diff

log "restore drill (live server keeps running)"
bash "$repo_root/deploy/server/restore-drill.sh" production
drill=$(cat "$envdir/backups/state/restore-drill.json")
result "Restore drill: $drill"

# --- restic -----------------------------------------------------------------------------------
log "backup-files.sh"
bash "$repo_root/deploy/server/backup-files.sh" production
# Restore from the off-site repository into a new folder and compare.
restored=$work/restic-restore
mkdir -p "$restored"
vol_path=$(docker volume inspect -f '{{.Mountpoint}}' r3-05-files-test)
for repo in /repo "s3:https://minio:9000/sigrak-backup/sigrak-production/restic"; do
  rm -rf "${restored:?}"/*
  t0=$(date +%s.%N)
  docker run --rm --network "$net" -e RESTIC_PASSWORD="$restic_pass" \
    -e AWS_ACCESS_KEY_ID="$minio_user" -e AWS_SECRET_ACCESS_KEY="$minio_pass" \
    -v "$envdir/backups/restic:/repo" -v "$work/ca.crt:/ca.crt:ro" -v "$restored:/restore" \
    restic/restic:0.20.0 --cacert /ca.crt --no-cache -r "$repo" restore latest --target /restore --include "/host$vol_path" >/dev/null
  sum=$(cd "$restored/host$vol_path" && find . -type f -exec md5sum {} + | LC_ALL=C sort -k2 | md5sum)
  [[ $sum == "$files_sum" ]] || {
    echo "restic restore from $repo differs" >&2
    exit 1
  }
  result "restic restore from ${repo%%:*} ($(find "$restored" -type f | wc -l) files): identical, $(printf '%.1f' "$(echo "$(date +%s.%N) - $t0" | bc)") s"
done

# --- Object Lock: expiry and prune on a locked bucket -----------------------------------
log "Object Lock: forced expiry"
bash "$repo_root/deploy/server/backup-db.sh" production full
docker exec -u postgres r3-05-pg pgbackrest --stanza=sigrak --repo=2 --repo2-retention-full-type=count --repo2-retention-full=1 expire
versions=$(mc ls --versions --recursive m/sigrak-backup/sigrak-production/pgbackrest/backup | grep -c 'DEL' || true)
result "pgBackRest expire on the Object Lock bucket: succeeded; $versions delete markers, locked versions kept"
docker run --rm --network "$net" -e RESTIC_PASSWORD="$restic_pass" \
  -e AWS_ACCESS_KEY_ID="$minio_user" -e AWS_SECRET_ACCESS_KEY="$minio_pass" -v "$work/ca.crt:/ca.crt:ro" \
  restic/restic:0.20.0 --cacert /ca.crt --no-cache -r "s3:https://minio:9000/sigrak-backup/sigrak-production/restic" \
  forget --keep-last 1 --prune >/dev/null
result "restic forget --prune on the Object Lock bucket: succeeded"

# --- Point-in-time target (after the forced expiry, which keeps one full backup) ------------------------------------------------------------------
# Target and count must describe the same moment while the writer runs. The lock waits for open
# writes and holds back new ones: every counted row committed before the target, all others after.
target_row=$(psql -c "BEGIN;
LOCK TABLE generations IN SHARE MODE;
SELECT to_char(clock_timestamp() AT TIME ZONE 'UTC', 'YYYY-MM-DD HH24:MI:SS.US') || '+00', count(*) FROM generations;
COMMIT;")
IFS='|' read -r target target_count <<<"$target_row"
result "PITR target: $target ($target_count rows in generations)"
sleep 20
psql -c "INSERT INTO schools (name) VALUES ('after-target')"
# The WAL with the target must be in S3 before the restore (on a live server the backup
# in step 2 of the guide does this).
switched=$(psql -c "SELECT pg_walfile_name(pg_switch_wal())")
until [[ $(psql -c "SELECT coalesce(last_archived_wal,'') >= '$switched' FROM pg_stat_archiver") == t ]]; do sleep 0.5; done

# --- Monthly copy ------------------------------------------------------------------------------
log "backup-copy.sh"
for m in 2026-08 2026-09 2026-10; do
  mc cp /ca.crt "m/sigrak-copy/sigrak-production/$m/placeholder" >/dev/null
done
bash "$repo_root/deploy/server/backup-copy.sh" production
result "Monthly copy: $(cat "$envdir/backups/state/last-copy.json"); folders now: $(mc ls m/sigrak-copy/sigrak-production/ | awk '{print $NF}' | tr '\n' ' ')"

# --- Crash: the server dies, only S3 is left ---------------------------------------------
log "crash test"
sleep 30
before=$(psql -c "SELECT count(*), to_char(max(created_at) AT TIME ZONE 'UTC','HH24:MI:SS.MS') FROM generations")
docker kill r3-05-pg >/dev/null
crash_at=$(date -u +%H:%M:%S)
docker volume create r3-05-crash-restore >/dev/null
restore_env=(
  -e PGBACKREST_CONFIG=/dev/null -e PGBACKREST_STANZA=sigrak
  -e PGBACKREST_PG1_PATH=/var/lib/postgresql/18/docker
  -e PGBACKREST_LOG_PATH=/tmp -e PGBACKREST_LOCK_PATH=/tmp -e PGBACKREST_SPOOL_PATH=/tmp
  -e PGBACKREST_REPO1_TYPE=s3 -e PGBACKREST_REPO1_PATH=/sigrak-production/pgbackrest
  -e PGBACKREST_REPO1_S3_ENDPOINT=minio -e PGBACKREST_REPO1_STORAGE_PORT=9000
  -e PGBACKREST_REPO1_S3_BUCKET=sigrak-backup -e PGBACKREST_REPO1_S3_REGION=us-east-1
  -e PGBACKREST_REPO1_S3_KEY="$minio_user" -e PGBACKREST_REPO1_S3_KEY_SECRET="$minio_pass"
  -e PGBACKREST_REPO1_S3_URI_STYLE=path -e PGBACKREST_REPO1_CIPHER_TYPE=aes-256-cbc
  -e PGBACKREST_REPO1_CIPHER_PASS="$pg_pass" -e PGBACKREST_REPO1_STORAGE_CA_FILE=/etc/sigrak-backup/ca.crt
  -e PGBACKREST_PROCESS_MAX=2
)
restore_to() { # volume name, extra pgbackrest options...
  local vol=$1
  shift
  docker run --rm -u 0 -v "$vol:/var/lib/postgresql" --entrypoint install "$pg_image" -d -o postgres -g postgres -m 0700 /var/lib/postgresql/18/docker
  docker run --rm --network "$net" -u postgres -v "$vol:/var/lib/postgresql" -v "$work/ca.crt:/etc/sigrak-backup/ca.crt:ro" \
    --tmpfs /tmp "${restore_env[@]}" --entrypoint pgbackrest "$pg_image" --archive-mode=off "$@" restore >/dev/null
  docker run -d --name "$vol" --network "$net" -u postgres -v "$vol:/var/lib/postgresql" -v "$work/ca.crt:/etc/sigrak-backup/ca.crt:ro" \
    --tmpfs /tmp --tmpfs /var/run/postgresql:uid=999,gid=999 "${restore_env[@]}" "$pg_image" postgres -c listen_addresses='' -c hot_standby=off >/dev/null
  until [[ $(docker exec -u postgres "$vol" psql -X -At -c 'SELECT NOT pg_is_in_recovery()' 2>/dev/null) == t ]]; do
    [[ $(docker inspect -f '{{.State.Running}}' "$vol") == true ]] || {
      docker logs --tail 30 "$vol"
      exit 1
    }
    sleep 1
  done
}
t0=$(date +%s.%N)
restore_to r3-05-crash-restore
crash_secs=$(printf '%.1f' "$(echo "$(date +%s.%N) - $t0" | bc)")
after=$(docker exec -u postgres r3-05-crash-restore psql -X -At -d sigrak_test_r305 -c "SELECT count(*), to_char(max(created_at) AT TIME ZONE 'UTC','HH24:MI:SS.MS') FROM generations")
result "Crash at $crash_at UTC. Last committed: ${before/|/ rows, newest }. Restored from S3: ${after/|/ rows, newest }. Restore + replay: $crash_secs s"
lost=$(python3 -I -c "
import datetime as d,sys
f=lambda s: d.datetime.strptime(s,'%H:%M:%S.%f')
print(round((f(sys.argv[1])-f(sys.argv[2])).total_seconds(),1))" "${before#*|}" "${after#*|}")
result "Data lost in the crash (newest committed - newest restored): $lost s"

log "point-in-time restore"
docker volume create r3-05-pitr-restore >/dev/null
t0=$(date +%s.%N)
restore_to r3-05-pitr-restore --type=time "--target=$target" --target-action=promote
pitr_secs=$(printf '%.1f' "$(echo "$(date +%s.%N) - $t0" | bc)")
pitr=$(docker exec -u postgres r3-05-pitr-restore psql -X -At -d sigrak_test_r305 -c "SELECT count(*), max(created_at) <= '$target'::timestamptz, (SELECT count(*) FROM schools WHERE name='after-target') FROM generations")
IFS='|' read -r pitr_count pitr_before pitr_after <<<"$pitr"
[[ $pitr_count == "$target_count" && $pitr_before == t && $pitr_after == 0 ]] || {
  echo "PITR mismatch: $pitr (expected $target_count|t|0)" >&2
  exit 1
}
result "PITR to $target: $pitr_count rows (expected $target_count), no row after the target; restore + replay: $pitr_secs s"

log "status files for check-app"
for f in backup restore-drill; do
  [[ -s $envdir/status/$f.last-success ]] || {
    echo "missing status/$f.last-success" >&2
    exit 1
  }
  result "status/$f.last-success: $(cat "$envdir/status/$f.last-success")"
done

log "heartbeats"
sort "$work/heartbeats.log" | uniq -c | tee -a "$results"
log "results"
cat "$results"
