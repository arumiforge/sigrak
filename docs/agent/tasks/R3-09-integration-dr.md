# R3-09 — Integration, local failover rehearsal, DR runbook

- **Phase:** R3
- **Status:** done
- **Owner:** r3/r3-09-integration
- **Depends on:** R3-01…R3-08
- **Can run in parallel with:** the other wave tasks in `R3-00-infrastructure-plan.md`

## Goal

Bring the whole stack up on local Docker the way the server will (production project with the R3-01 image, R3-04 nginx, R3-05 backups to MinIO, R3-07 ops), seed with `spikes/k6/seed_r1_load.ts`, run a k6 smoke through nginx with `CF-Connecting-IP` headers (shared-IP shape from `spikes/k6/shared_ip.js`), then rehearse a failover: stop the stack, restore into a fresh project from the backups only, measure RTO and RPO against D-405. Write the DR runbook `docs/server/pemulihan-darurat.md` (Indonesian, commands in English) from what worked, update `docs/server/README.md` status lines and `runbook-insiden.md`/`jadwal-perawatan.md` placeholders that R3 can now fill. Run `check-app` against the local layout.

## Read first

- `CLAUDE.md`, `docs/agent/CONTEXT.md`, `docs/agent/tasks/R3-00-infrastructure-plan.md` (rules for parallel work and shared contracts)
- The decisions named above in `docs/agent/DECISIONS.md` and the guides in `docs/server/` named here
- Fondasi (read-only clone at `/home/user/arumiforge/fondasi`, or `git clone --depth 1 https://github.com/arumiforge/fondasi`): `.claude/skills/fondasi-server/SKILL.md`, `docs/server-playbook.md`, `docs/app-contract.md`, `server/templates/`. Never write to Fondasi.

## Local environment

Tests: `DB_DATABASE=sigrak_test_r309`, a private Redis `redis-server --port 16590 --save '' --appendonly no --daemonize yes` with `REDIS_PORT=16590`, `PORT=3490`. Docker: project names `r3-09-*`, host ports `18900`–`18999`. Stop only what you started, by PID or project name.

## Output

`docs/server/pemulihan-darurat.md`, `docs/server/README.md`, the placeholders in `runbook-insiden.md` and `jadwal-perawatan.md`, fixes found during integration (each in the owning task's files, noted in Result)

## Integration fixes found by the wave 1 Results

Read every R3-0N Result first; at least these are open:

1. R3-07: the shared probe network is not `internal`, so `postgres`, `redis` and `redis-cache` get a route out through it; make it internal (check Netdata/Uptime Kuma still reach their targets).
2. R3-04 guide `docs/server/sekolah-satu-ip.md` §4 still describes host-installed CrowdSec paths and commands; CrowdSec is a container now (R3-06, `deploy/crowdsec/`). The nginx JSON log already follows the CrowdSec contract (commit `34ff546`).
3. R3-07 `docs/server/pemantauan.md` Uptime Kuma monitors assume nginx on 8080 and PgBouncer on 6432 inside the network; match the real ports in `deploy/compose.yaml` and `deploy/nginx/`.
4. R3-07 `deploy/cloudflare/` checklist: add the CrowdSec Cloudflare IP list `sigrak_crowdsec`, its WAF rule (Managed Challenge) and the API token scope from R3-06; a `PORTS` line for GlitchTip.
5. `docs/server/runbook-insiden.md` PgBouncer placeholders (service `pgbouncer`, no separate auth file) and every script path: `/opt/apps/sigrak/<env>/deploy/compose.yaml`, `APP_TAG` in `stack.env` (R3-03).
6. R3-02's Indonesian deploy paragraph (in its Result) into `docs/server/compose-and-processes.md` "Deploy".
7. R3-05 ↔ R3-03/R3-06: `deploy/server/backup-pre-deploy.sh <env>`, the pgBackRest `archive.conf` drop-in, and the `status/backup.last-success` / `status/restore-drill.last-success` files `check-app` reads.
8. `.claude/cloud/setup.sh` and `docs/agent/cloud-environment.md`: install gitleaks; note the Docker daemon with the mirror.gcr.io registry mirror.
9. D-487: staging uses its own domain (`APP_DOMAIN` in staging `stack.env`, guides and `deploy/cloudflare/` list it as "<domain staging>"); GlitchTip stays in "SIGRAK ops"; check `renovate.json` commits as the owner's no-reply address; the CrowdSec list + WAF rule is the chosen design (update D-427 wording in the guides).

## Done when

- [x] Whole stack healthy locally; k6 smoke 0 errors, no shared-IP false blocks
- [x] Failover rehearsal timed; RTO/RPO recorded against D-405
- [x] Full checks pass on the integration branch

## Result

Done 2026-11-29 on `r3/r3-09-integration` (from `origin/r3/r3-integration` at 4565ad2).

### What ran (local Docker, `deploy/test/rehearsal.sh`)

New harness `deploy/test/rehearsal.sh <step>...` (`up seed k6 ops check failover drill down`) brings the stack up the way a server runs it: the R3-01 image built from this branch (proxy CA as a build secret only), `deploy/server/deploy.sh` into a stand-in `/opt/apps` per "server" under a temp folder, PostgreSQL + pgBackRest, PgBouncer, both Redis, nginx on `127.0.0.1:18901` (Host headers `app.`/`ujian.sigrak.test`), `sigrak-ops` (GlitchTip, Uptime Kuma, Netdata, Portainer, PgHero, docker-socket-proxy), CrowdSec on the nginx JSON log, and MinIO with TLS for the backup bucket (Object Lock) and both file disks. Test-only additions sit in a generated compose file passed as `DEPLOY_COMPOSE_EXTRA`: the MinIO CA for pgBackRest and Node, the S3 test network, a published PostgreSQL port for the seed and the RPO writer.

| Step | Result |
|---|---|
| First deploy, empty volumes (`deploy.sh`) | 43 s; 16 containers healthy; `/healthz` through nginx |
| `backup-setup.sh` + first full backup (both repos) | 11 s; stanza, WAL to both repos, restic local + S3 |
| `node ace storage:check` in `web` | both disks on MinIO `[ok]` |
| Seed (`db:seed`, `layers:import-catalog`, `seed_r1_load.ts`, `seed_exam_cards.ts`) | 50 s; 302 schools, 323 users, 300 exam cards |
| k6 R1 pages through nginx (30 teachers + 5 operators, 1 sign-in/s, one IP each via `CF-Connecting-IP`) | 1,757 requests, 0 failed, p95 56 ms, p99 82 ms, checks 100 %, `tenant_own_school` 100 % |
| k6 shared IP through nginx (300 pupils on `ujian.` + 300 teachers on `app.` in 60 s, one IP) | 1,800 requests, 0 failed, 600/600 signed in, 0 refused; `POST /masuk` p95 52 ms (app.), 12 ms (ujian.) |
| CrowdSec and nginx after the smoke | 0 bans, 0 nginx 429; the lab's real IP in the JSON log |
| Ops probes over the internal probe network | Uptime Kuma → nginx `:80/healthz` and `:8081/nginx_status`, PgBouncer 6432, PostgreSQL 5432, Redis and redis-cache 6379; Netdata → stub_status; `web` → GlitchTip over ingest; `redis`, `redis-cache`, `pgbouncer` have no default route, `postgres` only via `egress`; Netdata keeps its way out (ops network) |
| `restore-drill.sh` (off-site repo) | 4 s (restore 2 s); migrations and row counts equal to live |
| `check-app` against the local layout | containers healthy, backup, WAL keeps up, no pending migrations, GlitchTip answers, restore drill recorded; `[--]` only for the sigrak-setup marker, Lynis and the Cloudflare token (expected locally) |

**Failover (D-405).** A writer inserted a row every 0.2 s for 150 s; then every container of server A was killed, `down -v` removed its volumes and its whole `/opt/apps` (repo1 included) was deleted, so only MinIO and the password-manager copy of `stack.env` remained. Server B: fresh layout, the `stack.env` copy, the tag read from `deploys.log` in the off-site restic snapshot, then `deploy/server/restore-from-backup.sh production <tag>`.

| | Measured | Target |
|---|---|---|
| **RPO** (newest committed row vs newest restored) | **34.9 s** (151 of 646 rows); an earlier debug run 41.3 s | ≤ 5 min |
| `restore-from-backup.sh` | **40 s**: config 0 s, networks/image/folders 1 s, pgBackRest restore from repo2 3 s, WAL replay + promotion 3 s, stanza-create 0 s, `deploy.sh --no-backup` 33 s | — |
| **RTO, technical part** (server A lost → `/healthz` on B through nginx) | **45.7 s** | ≤ 1 h |
| Afterwards: `backup-setup.sh` + full backup on timeline 2 | 8 s | — |
| k6 on B (pages 10 VUs; shared IP 600 sign-ins) | 654 + 1,800 requests, 0 failed, p95 52/40 ms | — |
| `--drill` on server C while B runs | 41 s; `/healthz` 200 on its own port, `archive_mode=off`, repo2 kept B's timeline only (newest WAL `…20…17` → `…20…19`) | — |

The local numbers are small (40 MB database, MinIO on the same host). On the server the RTO is dominated by preparing the VPS (when `sigrak-2` is not ready) and the download from IDCloudHost; the guide asks for real numbers from the monthly drill and the quarterly standby drill. Lost in a failover by design: sessions (users sign in again), in-flight queue jobs, caches.

A rolling deploy of a new tag on server B with a changed `pgbouncer.ini` (fix 6): 808/811 probe requests OK, 3 failed while PgBouncer restarted (as R3-03 measured).

**Per-task tests on this branch:** `deploy/nginx/test/run.sh` all 46 `[ok]`; `deploy/backup/test/local-test.sh` passed (WAL lag 11–50 s, crash RPO 35.4 s, PITR exact, restore 3.2 s); `deploy/server/test/sigrak-setup.test.sh` 55 passed (8 new); `deploy/server/test/check-app.test.sh` 29 passed; `deploy/crowdsec/test/run.sh` 24 passed.

**Full checks:** `eslint` clean, both typechecks clean, `prettier --check .` clean, `pnpm test` **583 passed** (`DB_DATABASE=sigrak_test_r309 REDIS_PORT=16590 PORT=3490`), `node ace build` OK, `shellcheck -x deploy/**/*.sh deploy/server/check-app` clean, `actionlint` clean, `docker compose config -q` for production and staging with a filled example env.

### Integration fixes (each in the owning task's files)

1. **R3-07 / R3-03 – shared ops networks internal** (`deploy/ops/networks.sh`): both made with `--internal`; an existing non-internal network is reported with steps and stops `deploy.sh`, which now prints the script's output instead of discarding it. **Found on the way:** postgres reached the internet only through the probe network, so making it internal would have cut pgBackRest off from S3. New `egress` network in `deploy/compose.yaml` with postgres alone on it (`gw_priority: 100`).
2. **R3-05 ↔ R3-03 – backup layer merged** into `deploy/compose.yaml` (postgres image `sigrak-postgres:19-pgbackrest` with `build:`, `PGBACKREST_*` env, `pgbackrest.conf`, repo1 bind mount, `pgbackrest-spool` volume; `web` reads `BACKUP_DIR/state`); `archive.conf` moved to `deploy/postgres/conf.d/`; `deploy/backup/compose.backup.yaml` and `stack.env.backup.example` removed and the block moved into `deploy/stack.env.example` (`# @generated` on both cipher passes); references updated (`backup-setup.sh` NEXT lines, `local-test.sh`, `pgbackrest.conf`, conf.d README, guide). `deploy.sh` builds the postgres image when missing or when `deploy/backup/postgres` changed. `backup-pre-deploy.sh` and the `status/*.last-success` files work with `deploy.sh` and `check-app` as tested above.
3. **R3-06 / app – CrowdSec refused to start with an empty whitelist** ("Node is empty", fatal): `sigrak-setup.sh` wrote `ip: []`/`cidr: []`, and `crowdsecWhitelist()` in `app/staff/ip_allowlist.ts` does the same with no schools. Both now always list `127.0.0.1`; test assertions added.
4. **R3-06 – staging `stack.env` was production's template unchanged**: `APP_ENV=production`, `APP_PORT=8199` (the picked port never replaced a template value), production subnet and folders. `sigrak-setup.sh` now sets `APP_ENV`, the port, `172.31.251.` for staging, folders under `<ROOT>/<env>`, backup prefixes, staging `APP_DOMAIN` from `STAGING_DOMAIN` (D-487; empty otherwise, so a staging deploy refuses until it is filled) and `BACKUP_RESTIC_HOST_PATHS=0`; the staging PORTS line has no hostname until `STAGING_DOMAIN` is given (was `app-staging.sigrak.com`). `server-setup-flow.md` follows.
5. **R3-06 – `check-app`**: its NEXT line used `cd src && -f deploy/compose.yaml` (the checkout, not the running release); now `cd <env> && -f deploy/compose.yaml [-f deploy/compose.staging.yaml] --env-file stack.env`. "R2 keys" wording → S3 (D-484).
6. **R3-03 – PgBouncer console**: there was none for the runbook's `SHOW POOLS`; `start.sh` writes `stats_users = <DB_USER>` (read-only SHOW; `PAUSE` refused, tested), included from `pgbouncer.ini`.
7. **R3-05 – restic include**: `/etc/crowdsec` (host package, gone) → `/opt/apps/sigrak/crowdsec` (whitelist; its `stack.env` stays excluded by pattern).
8. **R3-04 – `sekolah-satu-ip.md`**: §4 rewritten for the container (cscli via `docker compose -p sigrak-crowdsec exec`, whitelist path, timers installed by `sigrak-setup.sh`, profile 1 h + 1 h up to 24 h, list + WAF Managed Challenge); §3 rate rule matched to `deploy/cloudflare/security-rules.yaml` (it said 150/10 s on any host, the file says 120/10 s on app./admin.); §5 records the local shared-IP result.
9. **R3-07 – `pemantauan.md`**: Uptime Kuma monitors use nginx port 80 (was 8080) and name the real ports; `MONITOR_DB_PASSWORD` must be copied from production's `stack.env` (it said "new random value", which never matches the role the deploy creates), and staging's must equal production's (Netdata uses one value).
10. **R3-07 – `deploy/cloudflare/`**: `sigrak_crowdsec` list, token scope (Account Filter Lists: Edit, SIGRAK account only), WAF rule `CrowdSec` → Managed Challenge (first); staging as `<domain staging>` in tunnel ingress, Access and the cache rule (its own zone); CI service token removed (D-483); README notes the PORTS lines incl. `8197 sigrak-ops-glitchtip`. `cloudflare-access.md` follows (table, Access, WAF list, checklist; GlitchTip stays in "SIGRAK ops", D-487).
11. **`runbook-insiden.md`**: `dc` from `<env>/deploy/compose.yaml` (+ staging override), rollback command, maintenance flag, service `pgbouncer`, PgBouncer console command, password rotation by redeploying the running tag (no separate auth file), S3 keys row (IDCloudHost/R2/B2), stanza `sigrak`, manual backup commands, link to the DR guide; the CI service-token row removed (D-483). Remaining placeholders: `<domain>`, `<prosedur rotasi APP_KEY>`, `<batas menit sebelum pindah>`.
12. **`jadwal-perawatan.md`**: drill report (`restore-drill.log`/`.json`), monthly copy (timer + owner download), auditd keys `sigrak-*`, Lynis via `sigrak-lynis.service` and `/var/log/sigrak/lynis/`, standby drill via the new guide, CrowdSec in the container; service-token items removed.
13. **R3-02 deploy paragraph** added to `compose-and-processes.md` "Deploy", with networks (`egress`, internal shared networks), volumes, the postgres image, the PgBouncer console and "run `backup-setup.sh` right after the first deploy".
14. **`.claude/cloud/setup.sh` / `cloud-environment.md`**: gitleaks 8.30.1 with its sha256; dockerd started with the `mirror.gcr.io` mirror; hosts list.
15. **D-487**: staging domain everywhere above; `rekomendasi-tambahan.md` and the guides describe "CrowdSec + daftar IP Cloudflare + aturan WAF" instead of a bouncer; `renovate.json` already commits as `arumiforge@users.noreply.github.com`, which `commit-policy` accepts as author and committer (checked, no change).
16. Smaller: `compose.staging.yaml` header (stale `release.env`), `spikes/k6/lib.js` sends `CF-Connecting-IP` (+ README), `docs/server/README.md` index rows (backup, DR, monitoring) and status line, `backup-dan-pemulihan.md` "Server hilang" uses the new script.

### New files

- `deploy/server/restore-from-backup.sh <env> <tag> [--target T] [--no-deploy] [--drill]`: config of the tag, networks, postgres image, backup folders; refuses a non-empty volume or a running postgres; restores repo2, waits for replay and promotion, stanza-create, `deploy.sh --no-backup`. `--drill` restores with `archive_mode=off`, skips the stanza and needs `MAIL_MAILER=json`.
- `deploy/test/rehearsal.sh` (above); `docs/server/pemulihan-darurat.md` (DR runbook, Indonesian, with the numbers).

### Proposals for DECISIONS.md

1. PostgreSQL's only way out is its own `egress` network; both shared ops networks are internal.
2. The backup layer is part of `deploy/compose.yaml` in both environments: `BACKUP_*` are required to deploy at all, and archiving is on from the first start (WAL waits until `backup-setup.sh` creates the stanza).
3. DR is `restore-from-backup.sh` (one command after VPS setup and `stack.env`); the standby drill uses `--drill`, so a copy never writes to production's repositories.
4. Redis state is not backed up (sessions and queues start empty after a restore); `compose-and-processes.md` now says so.
5. The CrowdSec whitelist always contains `127.0.0.1`.

### Open questions for the owner

1. `<batas menit sebelum pindah>` (proposal 15 min; the restore itself took under a minute locally, the rest is VPS setup and download time).
2. Build and push the `sigrak-postgres` image in CI (R3-05's proposal): today a new server builds it with apt from Debian/PGDG, so a DR depends on those mirrors; pushing it to GHCR beside the app image removes that dependency.
3. Keep `sigrak-2` prepared (setup and tunnel, SIGRAK not running) once it exists, so the RTO is the restore, not the VPS setup.
4. GlitchTip history is not backed up (R3-07 Q4): after a failover it starts empty. Confirm.
5. Netdata uses one `MONITOR_DB_PASSWORD` for production and staging; alternatively a per-environment value in the go.d config (one more ops `stack.env` key).
6. `seed_r1_load.ts` needs the superuser on a server-style database (it alters the app login); fine, it is for local load tests only.
