# R3-05 — Backups: pgBackRest, restic, Backrest, bucket locks, restore drill

- **Phase:** R3
- **Status:** todo
- **Owner:** —
- **Depends on:** owner answers on buckets and the second provider
- **Can run in parallel with:** the other wave tasks in `R3-00-infrastructure-plan.md`

## Goal

Per D-404, D-405, D-430 and the owner's answers: pgBackRest for PostgreSQL (WAL archiving to R2 with `archive-timeout` ≤ 60 s for RPO ≤ 5 min, full weekly + differential daily, repo1 local 7 days, repo2 R2 30 days, encrypted), restic for the `files` volume and `stack.env`-free config to R2 (encrypted, 7 local/30 R2), Backrest config for the ops project, bucket lock periods matched to expire/prune, monthly encrypted copy to the second provider and a documented download to the owner's disk, Better Stack heartbeats after each backup, WAL check and drill (URLs from `stack.env`). `deploy/server/restore-drill.sh`: restores the newest backup into a temporary PostgreSQL container (D-430, until the standby exists), runs sanity queries (row counts, latest `created_at`, migrations table), times it, sends a heartbeat, writes the drill date that `check-app` reads.

## Read first

- `CLAUDE.md`, `docs/agent/CONTEXT.md`, `docs/agent/tasks/R3-00-infrastructure-plan.md` (rules for parallel work and shared contracts)
- The decisions named above in `docs/agent/DECISIONS.md` and the guides in `docs/server/` named here
- Fondasi (read-only clone at `/home/user/arumiforge/fondasi`, or `git clone --depth 1 https://github.com/arumiforge/fondasi`): `.claude/skills/fondasi-server/SKILL.md`, `docs/server-playbook.md`, `docs/app-contract.md`, `server/templates/`. Never write to Fondasi.

## Local environment

Tests: `DB_DATABASE=sigrak_test_r305`, a private Redis `redis-server --port 16550 --save '' --appendonly no --daemonize yes` with `REDIS_PORT=16550`, `PORT=3450`. Docker: project names `r3-05-*`, host ports `18500`–`18599`. Stop only what you started, by PID or project name.

## Output

`deploy/backup/**` (pgBackRest config templates, restic scripts, compose snippet for a pgBackRest sidecar or the postgres image layer), `deploy/server/restore-drill.sh`, `deploy/server/backup-*.sh`, systemd timers under `deploy/backup/systemd/`, new guide `docs/server/backup-dan-pemulihan.md`

## Done when

- [ ] Local test with MinIO (S3-compatible, standing in for R2) and the pinned PostgreSQL 19 image: archive WAL, full backup, point-in-time restore to a timestamp, measured RPO lag and restore time recorded in Result
- [ ] restic backup and restore of a test files volume
- [ ] `shellcheck` clean; no secrets; guide in Indonesian

## Result

Filled in by the agent on finish.
