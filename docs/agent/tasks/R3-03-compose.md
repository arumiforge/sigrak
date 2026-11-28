# R3-03 — `deploy/compose.yaml`, PostgreSQL, PgBouncer and deploy script

- **Phase:** R3
- **Status:** done
- **Owner:** r3/r3-03-compose
- **Depends on:** R3-01 (image, at integration)
- **Can run in parallel with:** the other wave tasks in `R3-00-infrastructure-plan.md`

## Goal

Write the one Compose file for production and staging (projects `sigrak-production`, `sigrak-staging`; D-415, D-480, D-429) following Fondasi `server/templates/app.compose.yaml` rules and `docs/server/compose-and-processes.md`: services `nginx` (mount `deploy/nginx/` from R3-04; only published port `127.0.0.1:${APP_PORT}`), `web` (replicas from env, default 4 production), `exam` (default 1, may be 0), `worker-ai` (1), `worker-exports` (2), `worker-default` (1), `scheduler` (exactly 1), `migrate` (profile, run once), `postgres` (`pgvector/pgvector:pg19`, tuned with pgtune values for its share of 32 GB, `pg_stat_statements` preloaded, init that creates the owner role, the non-owner app login `sigrak_app_user` and the staff roles the migrations expect; check `docker/postgres/init` and `app/tenancy/database_roles.ts`), `pgbouncer` (transaction pooling; the app's tenant connection goes through it; prepared statements off or supported; migrations connect directly), `redis` and `redis-cache` exactly as D-480. Fixed `edge` network subnet and nginx address from env (contract in R3-00), an internal `backend` network, named volumes (`postgres`, `redis`, `files` for personal-data files), log limits, healthchecks, `restart: unless-stopped`, `init: true`, non-root, read-only where possible, CPU/memory limits per service with a staging override (staging 1–2 cores, about 4 GB). `deploy/stack.env.example` lists every variable with comments and no values for secrets. `deploy/server/deploy.sh <env> <tag>`: backup hook (calls R3-05's script if present) → `migrate` → rolling `up -d --wait` one web replica at a time → keep the previous tag for one-command rollback.

## Read first

- `CLAUDE.md`, `docs/agent/CONTEXT.md`, `docs/agent/tasks/R3-00-infrastructure-plan.md` (rules for parallel work and shared contracts)
- The decisions named above in `docs/agent/DECISIONS.md` and the guides in `docs/server/` named here
- Fondasi (read-only clone at `/home/user/arumiforge/fondasi`, or `git clone --depth 1 https://github.com/arumiforge/fondasi`): `.claude/skills/fondasi-server/SKILL.md`, `docs/server-playbook.md`, `docs/app-contract.md`, `server/templates/`. Never write to Fondasi.

## Local environment

Tests: `DB_DATABASE=sigrak_test_r303`, a private Redis `redis-server --port 16530 --save '' --appendonly no --daemonize yes` with `REDIS_PORT=16530`, `PORT=3430`. Docker: project names `r3-03-*`, host ports `18300`–`18399`. Stop only what you started, by PID or project name.

## Output

`deploy/compose.yaml`, `deploy/compose.staging.yaml` (if an override is cleaner), `deploy/stack.env.example`, `deploy/postgres/**`, `deploy/pgbouncer/**`, `deploy/server/deploy.sh`, `docs/server/compose-and-processes.md` (update to match what was built)

## Done when

- [x] `docker compose -f deploy/compose.yaml config` valid for both projects; the stack comes up locally with a locally built image (from R3-01's branch if not merged yet: build from the worktree `Dockerfile` when it exists, else a stub image) and every service is healthy
- [x] The app on the app login through PgBouncer passes a tenant page with RLS (`SET LOCAL` works in transaction pooling)
- [x] `deploy.sh` rolling update keeps `/healthz` answering during the swap (record the check)
- [x] `shellcheck` clean

## Result

Done 2026-11-28 on `r3/r3-03-compose`. Includes the coordinator's later inputs: D-483 (manual deploys), D-484 (object storage, no `files` volume), R3-01 roles, R3-04 nginx snippet, R3-06 log folder and `# @generated`, R3-07 ops networks and monitor role, R3-08 storage variables.

### Built

- `deploy/compose.yaml` (project `sigrak-${APP_ENV}`): `nginx` (R3-04 snippet: pinned by digest, `gw_priority: 100` on `edge`, `ulimits` from `NGINX_NOFILE`, flags folder, CrowdSec log folder `NGINX_LOG_DIR` → `/var/log/nginx/sigrak`, only published port `127.0.0.1:${APP_PORT}`); `web` (4), `exam` (1, may be 0), `worker-ai` (2, D-467), `worker-exports` (2), `worker-default` (1), `scheduler` (fixed 1), `migrate` (profile, straight to PostgreSQL as the owner); `postgres` (`pgvector/pgvector:0.8.7-pg19-bookworm` by digest, `-c config_file=…/<POSTGRES_CONFIG>.conf`, `shm_size` 1g, 120 s stop grace), `pgbouncer` (`edoburu/pgbouncer:v1.26.1-p0` by digest), `redis` and `redis-cache` (`redis:8.8.4-alpine` by digest) exactly as D-480. App roles use R3-01's contract: `command: ['<role>']`, `NODE_MAX_OLD_SPACE_SIZE` and `UV_THREADPOOL_SIZE` per role, the image's `HEALTHCHECK` for every role, stop grace 20 s (web/exam) and 30 s (workers).
- Every service: `restart: unless-stopped`, healthcheck, json-file logs 10m × 5 (nginx 50m), non-root (`node`, `postgres`, `redis`; nginx keeps the image's root master), `read_only: true` with tmpfs where needed, `no-new-privileges`, `cap_drop: ALL` (not nginx), CPU and memory limits from env with production defaults. App env is listed explicitly (secrets from `stack.env`, `:?` for the required ones).
- Networks: `edge` (fixed subnet/gateway/nginx address from env; outbound internet for the app), `backend` (`internal: true`), external `sigrak-ops-ingest` (app roles → GlitchTip, `SENTRY_*`) and `sigrak-ops-probe` (nginx, postgres, pgbouncer, redis, redis-cache), names overridable by `OPS_*_NETWORK`. Volumes: `postgres`, `redis`, `nginx-cache`; no `files` volume (D-484), app containers write only to `/tmp`.
- `deploy/compose.staging.yaml`: small limits (web 2 × 0.5 core, workers and scheduler 0.25, PostgreSQL 1 core / 1.5 GB with `staging.conf`, Redis 256/128 MB), each still overridable in `stack.env`.
- `deploy/postgres/`: `conf/production.conf` (pgtune web, 10 GB, 4 cores, SSD, 100 connections; `pg_stat_statements` preloaded, `track = all`, `track_io_timing`), `conf/staging.conf`, `conf.d/` (drop-ins, `include_dir`; R3-05's `archive.conf` goes here), `init/10-sigrak-roles.sh` (idempotent, run on first init and on every deploy: non-superuser owner `DB_USER`, database, `sigrak_app`/`sigrak_staff`/`sigrak_staff_readonly`, app login with the same grants as `ensureAppLoginRole`, `pg_stat_statements`, and `sigrak_monitor` with `pg_monitor` when `MONITOR_DB_PASSWORD` is set — R3-07's `monitor-role.sql` needs the superuser for `GRANT pg_monitor`, so it is done here).
- `deploy/pgbouncer/`: `pgbouncer.ini` (transaction pooling, `max_client_conn` 1000, pool 20 per user, `max_db_connections` 60, `max_prepared_statements` 200) and `start.sh` (writes the auth file for both app logins from env into `/tmp`, refuses quotes). Healthcheck is a real `select 1` through the pool as the app login.
- `deploy/stack.env.example`: every variable with comments, no secret values, `# @generated` above `APP_KEY POSTGRES_PASSWORD DB_PASSWORD DB_APP_PASSWORD MONITOR_DB_PASSWORD REDIS_PASSWORD REDIS_CACHE_PASSWORD`; two S3 disks with R3-08's names (`STORAGE_PRIVATE_*`, `STORAGE_PUBLIC_*`; compose sets both drivers to `s3`).
- `deploy/server/deploy.sh <env> <tag>|--rollback [--no-backup]` (D-483, run by the owner): takes `deploy/` from the image's commit in `/opt/apps/sigrak/src` into `<env>/releases/<tag>/` and copies it in place into the fixed folder `<env>/deploy` that Compose reads (put back on failure) → pull → backup hook (`deploy/server/backup-pre-deploy.sh <env>` from the release, or `DEPLOY_BACKUP_COMMAND`; production refuses without one unless `--no-backup`) → `deploy/ops/networks.sh` → data services (PostgreSQL/PgBouncer recreated only when their files changed) → roles script → `migrate` → `curriculum` role → rolling web, then exam (one new replica, wait healthy, 6 s for nginx DNS, stop one old) → `up -d --wait` for the rest (nginx recreated only when its files changed) → waits for `/healthz` through nginx (60 s) → writes `APP_TAG` into `stack.env`, `previous-tag`, `deploys.log`, keeps two releases and images. One deploy per environment (flock). Flags folder made 0755, log folder made for uid 101 if missing.
- `docs/server/compose-and-processes.md` updated (layout of an environment folder, `dc` helper, networks, volumes, PostgreSQL/PgBouncer, manual deploy flow and rules, sizes).

### Checks (local Docker, projects `r3-03-*`, all removed afterwards)

- `docker compose config -q` valid for production and staging (with the staging override); staging stack came up healthy (12 containers, about 0.8 GB in use).
- Stub image first, then R3-01's real image (`r3-01-sigrak:87ec75b7b1bc`) with the integration branch's `deploy/nginx` and `deploy/ops`: first deploy from an empty volume in 37 s, 14 containers healthy, `/healthz` `{"status":"ok","version":"2026.11.0",…}` through nginx, real IP from `CF-Connecting-IP` in the nginx log, web's default route via `edge`.
- RLS through PgBouncer: demo data seeded, two teachers of different schools signed in through nginx, 50 rounds of concurrent `/kalender` (deferred `entries`) per teacher: 100/100 saw only their own school's events, while PostgreSQL showed only 2 server connections for `sigrak_app_user`, all from PgBouncer (the pooled connections were shared between schools). 40/40 again after the rolling deploys.
- Rolling deploy with a probe hitting `/healthz` and `/masuk` through nginx every 50 ms: deploy B 2,018/2,018 OK, rollback 1,878/1,878 OK (real image); earlier stub runs 2,014/2,014 and 1,846/1,846. A release that changed `pgbouncer.ini` restarted only PgBouncer: 4 of 2,626 requests failed (503/502) during that restart; postgres and nginx were not touched. Backup hook ran; `--rollback` toggles `previous-tag`.
- Found and fixed on the way: bind mounts read through a per-release path made every deploy recreate PostgreSQL (12 s of 503) and nginx; a link to the release folder made running containers lose their mounted config once old releases were pruned. Hence the in-place `<env>/deploy` folder and change detection.
- Non-root, read-only, limits checked with `docker inspect`; the Redis password never shows in the process list; `redis-cli` without auth gets `NOAUTH`; `pg_stat_statements` collecting.
- `shellcheck` and `bash -n` clean on `deploy.sh`, `start.sh`, `10-sigrak-roles.sh`; `eslint` and `prettier --check .` clean. No app code changed, so the test suite was not run.

### For the integrator and other tasks

- **R3-04:** nginx still writes its access log to `/var/log/nginx/access.log` (stdout); R3-06 expects `/var/log/nginx/sigrak/access.json.log` with the field names of `deploy/crowdsec/nginx-log-format.conf`. The folder is mounted; the `access_log` line needs changing. `deploy.sh` waits 6 s after a new replica is healthy, matching `resolver … valid=5s`; keep them in step.
- **R3-05:** provide `deploy/server/backup-pre-deploy.sh <env>` (executable; non-zero stops the deploy) and `deploy/postgres/conf.d/archive.conf` content (or a snippet I/the integrator copy there). A change in `conf.d/` restarts PostgreSQL on the next deploy.
- **R3-06:** `sigrak-ip-allowlist-sync.sh` and any script using `src/deploy/compose.yaml` should use `/opt/apps/sigrak/<env>/deploy/compose.yaml` (the image's config) with `--env-file stack.env`; `stack.env` now holds `APP_TAG`. `sigrak-setup.sh`'s `SECRET_KEYS` could add `MONITOR_DB_PASSWORD` (marked `# @generated` already). `check-app`'s `migration:status` in `web` goes through PgBouncer as the owner, which works.
- **R3-07:** `deploy/ops/networks.sh` creates `sigrak-ops-probe` without `--internal`, so PostgreSQL and both Redis get a default route to the internet through it (seen: postgres' default route via the probe network). Proposal: create the probe network with `--internal` (Netdata/Kuma/PgHero keep internet through their own networks). The snippet's `APP_VERSION: ${APP_VERSION:-}` was left out on purpose: it would override the version baked into the image with an empty value.
- **R3-09 / runbook:** `runbook-insiden.md` still defines `dc` with `-f /opt/apps/sigrak/src/deploy/compose.yaml` and has placeholders `<layanan pgbouncer>` (= `pgbouncer`) and `<file auth PgBouncer>` (none: the auth file is written from `stack.env` at start; after `ALTER ROLE`, or simply rerunning `deploy.sh`, do `dc up -d --wait --force-recreate pgbouncer`).

### Proposals and open questions (for `DECISIONS.md`)

1. **Migrations are expand/contract** (work with the previous release) because old web replicas serve during `migrate`; a breaking migration uses the maintenance page. This replaces the guide's old "migrate never while web runs".
2. **Config travels with the image**: `deploy.sh` uses `deploy/` from the image's commit, not the shared checkout, so staging can run a newer compose file than production.
3. **The database owner is not a superuser**; the roles script (superuser, at init and each deploy) creates the group roles, the app login and `sigrak_monitor`. Password rotation = change `stack.env`, rerun `deploy.sh` (or the script plus a PgBouncer restart).
4. **PgBouncer image** `edoburu/pgbouncer` (community image, PgBouncer 1.26.1); alternative would be building our own tiny image. Renovate should track it, `pgvector/pgvector`, `redis` and `nginx` digests in `deploy/compose.yaml`.
5. **PostgreSQL 19.0 is an x.0 release** (D-412: x.0 only in development). Move production to 19.1 when the pgvector image ships it, or record an exception.
6. **Staging total cap**: per-container limits add up to about 4.75 cores / 5 GB of caps (real use under 1 GB). For a hard total of 2 cores / 4 GB, a systemd slice (`CPUQuota=200%`, `MemoryMax=4G`) as `cgroup_parent` for the staging project could be added by R3-06.
7. `SYSTEM_DATA_PATH=/tmp` in compose: with files in object storage the app containers have no data volume, so the health page's "free space" shows the container scratch space; disk space of the host is `check-app`'s job. R2-04's health page may want to read something else (open).
