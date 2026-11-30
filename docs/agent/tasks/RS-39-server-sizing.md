# RS-39 — Server sizing for the 8-core / 24 GB VPS; staging off sigrak-1

- **Phase:** R (side task, RS-29 follow-up)
- **Status:** done (PR #66)
- **Owner:** rs/rs-39-server-sizing
- **Depends on:** RS-29, D-496, D-497
- **Can run in parallel with:** every other running task

## Goal

Compose limits and PostgreSQL settings still reflect the old 12 vCPU / 32 GB sizing. Re-tune for `sigrak-1` (8 cores EPYC Milan, 24 GB, 300 GB SSD, D-496) with headroom for the ops stack, move the staging targets out of the `sigrak-ops` stack on `sigrak-1`, and make `deploy/test/rehearsal.sh` model one environment per server (D-497).

## Read first

- `docs/agent/tasks/RS-29-server-bench.md` (Follow-ups), `docs/agent/CONTEXT.md` § Infrastructure
- `deploy/compose.yaml`, `deploy/postgres/conf/production.conf`, the ops stack files, `deploy/test/rehearsal.sh`
- Skill `sigrak-server`; `docs/server/` guides that quote memory numbers (Indonesian)

## Output

- New limits and reservations per service with a short budget table (sum ≤ about 21 GB for production + ops, the rest for the OS and page cache), PostgreSQL memory settings (pgtune-style for 24 GB, PgBouncer pool sizes consistent), staging sized for its own VPS; docs and guides updated; CONTEXT line about the old sizing removed.
- Ops stack on `sigrak-1` lists only production targets; staging VPS gets a note (or minimal ops) per D-497.
- `rehearsal.sh` without the staging-beside-production model; run it if Docker works in the session (own Compose project names and ports `18900`–`18999`).

## Done when

- [x] `docker compose config` validates every changed file; rehearsal run (or the reason it could not run)
- [x] `pnpm lint`, `pnpm typecheck`, full `node ace test`, `node ace build` pass

## Result

Decision D-508 (budget, ops on production only, staging sizing). Budget table in `docs/server/compose-and-processes.md` ("Memori di `sigrak-1`").

| sigrak-1 (24 GB, ~23 GiB visible) | Replicas | Limit | Reservation | Node heap | Sum of limits |
|---|---|---|---|---|---|
| postgres | 1 | 6 GB (was 10 GB) | 2 GB | — | 6 GiB |
| web | 4 | 640 MB (768) | 256 MB | 448 (512) | 2.5 GiB |
| worker-exports | 2 | 1 GB (1.5 GB) | 256 MB | 384 | 2 GiB |
| redis (`maxmemory` 1280 MB, was 2 GB) | 1 | 2 GB (3 GB) | 512 MB | — | 2 GiB |
| redis-cache (`maxmemory` 768 MB, was 1 GB) | 1 | 1 GB (1.25 GB) | 128 MB | — | 1 GiB |
| worker-ai | 2 | 512 MB (576) | 192 MB | 320 (384) | 1 GiB |
| exam, worker-default | 1 + 1 | 512 MB (576) | 192 MB | 320 (384) | 1 GiB |
| scheduler | 1 | 320 MB (384) | 128 MB | 224 (256) | 320 MiB |
| nginx | 1 | 256 MB (512) | 64 MB | — | 256 MiB |
| pgbouncer | 1 | 128 MB (256) | 32 MB | — | 128 MiB |
| **production** | | | **5.1 GiB** | | **16.2 GiB** (was 23.4) |
| sigrak-ops (unchanged, no reservations) | | | | | 3.8 GiB |
| CrowdSec | | | | | 0.5 GiB |
| **total** | | | | | **20.5 GiB** (≤ 21 GiB) |

- **PostgreSQL:** `production.conf` re-tuned with pgtune "Web application" for its 6 GB / 4 cores / 100 connections (`shared_buffers` 1536MB, `effective_cache_size` 4608MB, `maintenance_work_mem` 384MB, `work_mem` 7864kB; WAL and parallel settings unchanged). PgBouncer unchanged: `max_db_connections` 60 under `max_connections` 100 (rest for migrate, monitoring, backups, superuser). CPU limits unchanged (ceilings; 4 cores for PostgreSQL).
- **Ops:** Netdata go.d (nginx, postgres), PgHero and `deploy/ops/stack.env.example` list production only (`STAGING_DB_HOST` gone); comments and `networks.sh` say so. The staging VPS runs no `sigrak-ops`: staging `SENTRY_DSN` stays empty, `check-app` skips GlitchTip on a staging server (new test line in `check-app.test.sh`).
- **Staging:** `compose.staging.yaml` for the 8 vCPU / 8 GB staging VPS (owner, 2026-12-01): memory unchanged (5.25 GiB), every service now overrides its reservation (production's would not fit), CPU raised (web 1, workers 0.5–1, PostgreSQL 4); `staging.conf` for 1.5 GB / 4 cores (two parallel workers per gather); `check-app` expects 8 GB RAM on a staging server. Staging errors stay in container logs (owner, 2026-12-01). Recipe for a 4 GB VPS in the guide.
- **`rehearsal.sh`:** one environment per server (header); `STAGING_DB_HOST` removed; new `budget` step (no containers: sums of production + ops + CrowdSec ≤ `BUDGET_MIB` 21 GiB, every reservation below its limit for production and staging, no staging target in the ops configs); after the first deploy it checks that every running container carries the limit and reservation of its service; `NAME` prefix and `CROWDSEC_API_PORT` settings (default `r3-09`, `18680`) so parallel sessions can use their own names.
- **Docs:** `compose-and-processes.md` (Memori rewritten, PostgreSQL tuning, Redis, cores, ops), `pemantauan.md` (production only, staging monitor row removed), `server-setup-flow.md`, `runbook-insiden.md`, `rekomendasi-tambahan.md`, `deploy/stack.env.example`, CONTEXT (old-sizing line replaced).
- **Validated:** `docker compose config` for production, production + `migrate` profile, staging override, `sigrak-ops` (with `backup` profile) and CrowdSec; `bash -n` and `shellcheck -x` on `rehearsal.sh`, `networks.sh`, `check-app`; `deploy/server/test/` all pass (check-app 57, setup-ssh-close 23, sigrak-setup 74).
- **Rehearsal** (local Docker, `NAME=rs39`, ports 18901/18910/18932/18990/18992–18997/18980): `budget up ops check` 37 passed, 0 failed; `seed k6` 6 passed, 0 failed (`pages` 1,763 requests, p95 110 ms, `tenant_own_school` 100 %; shared-IP 1,800 requests, p95 61 ms, no CrowdSec bans). All 16 production containers carried their limits and reservations; restore drill 5 s; check-app clean. Peak memory during seed and k6 (5 s samples): web 133–141 MiB of 640, exam 134 of 512, workers 86–96 of 512/1024, scheduler 86 of 320, PostgreSQL 341 MiB of 6 GiB, Redis 6 MiB each, nginx 34, PgBouncer 10; ops: GlitchTip web 309 MiB (so its 768 MB limit stays), PgHero 167, Netdata 142. `failover` and `drill` were not run (restore is unchanged; they add about 10 minutes on the shared machine). Everything torn down (`down`, images removed).
- **Not verified:** real load on `sigrak-1` (R3-10), Typst memory on large exports under the 1 GB cap, Redis AOF rewrite under the 2 GB cap with real queue volume. The staging VPS spec (8 vCPU / 8 GB) and staging error reporting (container logs only) were answered by the owner on 2026-12-01 and applied.
- **Checks:** `pnpm lint`, `pnpm typecheck`, `pnpm format:check`, `node ace test` (838 passed), `node ace build` pass.
- **Open for the owner:** the staging VPS spec (and then `EXPECTED_VCPU`/`EXPECTED_RAM_GB` for its `check-app`, which default to sigrak-1's 8 / 24); whether staging errors should reach GlitchTip (needs a route from the staging VPS to `sigrak-1`, for example an Access-bypassed ingest path) or minimal ops run on the staging VPS.
