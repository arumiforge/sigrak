# R3-05 — Backups: pgBackRest, restic, Backrest, bucket locks, restore drill

- **Phase:** R3
- **Status:** done
- **Owner:** r3/r3-05-backups
- **Depends on:** D-484 (storage providers), D-485 (trial on production)
- **Can run in parallel with:** the other wave tasks in `R3-00-infrastructure-plan.md`

## Goal

Per D-404, D-405, D-430 and D-484 (production: IDCloudHost Object Storage is the main off-site store; monthly encrypted second copy to Cloudflare R2; staging: Backblaze B2; all S3-compatible, provider only in `stack.env`): pgBackRest for PostgreSQL (WAL archiving to the S3 repo with `archive-timeout` ≤ 60 s for RPO ≤ 5 min, full weekly + differential daily, repo1 local 7 days, repo2 S3 (IDCloudHost) 30 days, encrypted), restic for host config without secrets and any local volumes worth keeping (personal-data files live in IDCloudHost per D-484: document bucket versioning/replication for them instead) (encrypted, 7 local/30 off-site), Backrest config for the ops project, bucket lock periods matched to expire/prune (find out from IDCloudHost's public docs whether its Object Storage supports S3 Object Lock and versioning; record the answer with the source, and the fallback if not), monthly encrypted copy to R2 (D-484) and a documented download to the owner's disk, Better Stack heartbeats after each backup, WAL check and drill (URLs from `stack.env`). `deploy/server/restore-drill.sh`: restores the newest backup into a temporary PostgreSQL container (D-430, until the standby exists), runs sanity queries (row counts, latest `created_at`, migrations table), times it, sends a heartbeat, writes the drill date that `check-app` reads.

## Read first

- `CLAUDE.md`, `docs/agent/CONTEXT.md`, `docs/agent/tasks/R3-00-infrastructure-plan.md` (rules for parallel work and shared contracts)
- The decisions named above in `docs/agent/DECISIONS.md` and the guides in `docs/server/` named here
- Fondasi (read-only clone at `/home/user/arumiforge/fondasi`, or `git clone --depth 1 https://github.com/arumiforge/fondasi`): `.claude/skills/fondasi-server/SKILL.md`, `docs/server-playbook.md`, `docs/app-contract.md`, `server/templates/`. Never write to Fondasi.

## Local environment

Tests: `DB_DATABASE=sigrak_test_r305`, a private Redis `redis-server --port 16550 --save '' --appendonly no --daemonize yes` with `REDIS_PORT=16550`, `PORT=3450`. Docker: project names `r3-05-*`, host ports `18500`–`18599`. Stop only what you started, by PID or project name.

## Output

`deploy/backup/**` (pgBackRest config templates, restic scripts, compose snippet for a pgBackRest sidecar or the postgres image layer), `deploy/server/restore-drill.sh`, `deploy/server/backup-*.sh`, systemd timers under `deploy/backup/systemd/`, new guide `docs/server/backup-dan-pemulihan.md`

## Done when

- [x] Local test with MinIO (S3-compatible, standing in for R2) and the pinned PostgreSQL 19 image: archive WAL, full backup, point-in-time restore to a timestamp, measured RPO lag and restore time recorded in Result
- [x] restic backup and restore of a test files volume
- [x] `shellcheck` clean; no secrets; guide in Indonesian

## Result

Done 2026-11-29 on branch `r3/r3-05-backups`. Guide: `docs/server/backup-dan-pemulihan.md` (Indonesian, sources cited).

**Files.** `deploy/backup/postgres/Dockerfile` (pinned pgvector PG19 image + pgBackRest 2.60.1 from PGDG `main`; optional CA build secret, nothing proxy-related left in the image), `postgres/archive.conf` (`archive_mode=on`, pgBackRest `archive-push`, `archive_timeout=60`), `pgbackrest/pgbackrest.conf` (repo1 local time-retention 7 d, repo2 S3 30 d, both aes-256-cbc, bundle + block incremental, zstd, async archiving with a 16 GiB queue cap; no secrets or provider: all `PGBACKREST_*` from `stack.env`), `compose.backup.yaml` (postgres image/env/volumes, web `BACKUP_MARKER_PATH` mount), `stack.env.backup.example`, `restic/include.txt` + `exclude.txt` (host config, secrets excluded), `systemd/` (5 template units + timers, WIB calendars), `backrest/compose.backrest.yaml`, `lib/backup-common.sh`, `test/local-test.sh`. Scripts in `deploy/server/`: `backup-setup.sh`, `backup-db.sh` (Sunday full, else diff, both repos, `check`), `backup-wal-check.sh` (pg_stat_archiver every 5 min), `backup-files.sh` (restic local 7 d + off-site 30 d, Sunday `check`), `backup-copy.sh` (monthly rclone copy to R2 under `YYYY-MM/`, read back with pgbackrest/restic, keep 3), `backup-pre-deploy.sh` (the hook `deploy.sh` calls: incr to repo1, pg_dump fallback, no-op on first deploy), `backup-backrest-config.sh`, `restore-drill.sh` (off-site repo only, own config, `archive_mode=off`, `hot_standby=off`, 2 CPU/4 GB, sanity queries vs live, timing, heartbeat). Every job pings `BETTERSTACK_HEARTBEAT_*` (`/fail` on failure). Images pinned by digest: restic 0.20.0, rclone 1.75.2; tests: MinIO community build `pgsty/minio` (upstream images are no longer published), `pgsty/mc`.

**check-app contract (R3-06 handoff).** `backup-db.sh` writes `<env>/status/backup.last-success`, `restore-drill.sh` writes `<env>/status/restore-drill.last-success` (ISO time). `restore-drill.sh` without arguments means production, so check-app's NEXT line works. Details for people: `<BACKUP_DIR>/state/*.json` and `restore-drill.log`.

**Local test** (`bash deploy/backup/test/local-test.sh`, project `r3-05-*`, everything removed afterwards; PG 19.0, 154 MB DB, writer running, MinIO with TLS and Object Lock):
- WAL lag commit → segment in S3: 10.8 / 50.4 / 38.7 / 31.8 / 25.2 s (bounded by `archive_timeout` 60 s).
- **RPO measured** (kill PostgreSQL, restore from S3 only, compare newest row): 35.2 s, 36.2 s, 56.7 s over three runs; target ≤ 5 min met.
- **Restore time**: restore + WAL replay to end of archive 3.0 s; PITR to a timestamp 2.9 s with exactly the expected row count and no later rows; drill 4 s. Production will be bounded by download speed (estimate in the guide); the monthly drill records the real figure.
- restic backup/restore of a files volume from local and S3: 51 files identical by checksum.
- Object Lock bucket: forced `pgbackrest expire` and `restic forget --prune` succeed (delete markers; locked versions kept).
- Monthly copy, read-back and pruning of old months; Backrest v1.14.1 loads the generated config (repos with `guid`) and lists snapshots; all heartbeats received.
- `shellcheck -x` clean on all scripts; `pnpm exec prettier --check deploy` clean (docs are prettier-ignored).

**IDCloudHost research.** Public docs show S3 compatibility with endpoint `is3.cloudhost.id` (guides) and `s3.idcloudhost.com:8080` (API docs); keys are per user account, not per bucket. **Versioning and Object Lock are not documented anywhere public.** The endpoint answers with Ceph RGW request IDs (RGW supports both), so support is likely but unconfirmed. The guide gives the owner `aws s3api` commands to test and set lock (GOVERNANCE 30 d) + lifecycle (noncurrent 31 d), a table to record the result, and the fallback (R2 bucket lock on the monthly copy; optionally weekly copies).

**For the integrator (R3-09 / R3-03 / R3-07).**
1. Merge `deploy/backup/compose.backup.yaml` into `deploy/compose.yaml` (or add it with `-f`) and copy `deploy/backup/postgres/archive.conf` to `deploy/postgres/conf.d/archive.conf` (R3-03's conf.d README already plans it). Add `stack.env.backup.example` to `deploy/stack.env.example`.
2. Merge `deploy/backup/backrest/compose.backrest.yaml` into the ops `backrest` service; Backrest needs egress for the off-site repos. Config: `backup-backrest-config.sh` (kept if present; Backrest rewrites the file with its own keys). Users are created in the Backrest UI on first open.
3. `docs/server/README.md` index row for the new guide; `runbook-insiden.md` placeholders can become stanza `sigrak` and `deploy/server/backup-db.sh <env> diff`; `jadwal-perawatan.md` monthly items now map to `restore-drill.log` and `backup-copy.sh`.
4. The image is built on the server by `backup-setup.sh` (`sigrak-postgres:19-pgbackrest`); building and pushing it in CI with the app image would fit R3-02 (proposal).

**Open questions for the owner.**
- Run the IDCloudHost Object Lock/versioning test and record the result (decides lock vs fallback).
- Personal-data files bucket: versioning only, or also a daily copy to a second IDCloudHost bucket, and may they join the encrypted monthly R2 copy (data leaving Indonesia, encrypted)? Fondasi `storage.md` asks for a daily second copy.
- One cipher pass for both pgBackRest repos and one restic password for both restic repos (fewer secrets); the R2 copy uses the same keys. Separate keys are possible if preferred.
- Monthly copy keeps 3 months with a 60-day R2 lock; adjust if a longer history is wanted.
- Deviation from Fondasi app-contract "env file in the daily backup": `stack.env` is excluded per this task (secrets only in the password manager).
