# R3-01 — Production image and process roles

- **Phase:** R3
- **Status:** done
- **Owner:** r3/r3-01-image
- **Depends on:** —
- **Can run in parallel with:** the other wave tasks in `R3-00-infrastructure-plan.md`

## Goal

Build one production image for every process role (D-388, D-415): a multi-stage `Dockerfile` (Node 26 alpine or slim, pnpm 12 from `package.json`, `node ace build`, production dependencies only, non-root user, read-only root filesystem friendly with a writable `/tmp` and named data volume, `tini`/`init`), Typst CLI pinned in the image for `worker-exports` (D-450) with the pinned fonts, labels `org.opencontainers.image.revision` and version.

Roles started by command, one Node process per container: `web` (app. + admin.), `exam` (ujian. only), `worker-ai`, `worker-exports`, `worker-default` (existing `queue:work`), `scheduler` (exactly one; create the command if missing, using BullMQ repeatable jobs or a small cron loop for the jobs that exist: IP allowlist export is host-side, check what the app schedules today), `migrate` (`node ace migration:run --force`, plus the curriculum import/publish steps of `docs/server/compose-and-processes.md` as a separate command). Per-role Node settings: `--max-old-space-size` from an env value, `UV_THREADPOOL_SIZE`, graceful shutdown on SIGTERM (workers finish or release jobs within `stop_grace_period`).

`/healthz` (already in `HealthzMiddleware`) reports version (CalVer `YYYY.M.PATCH` + 12-char sha, D-420) and has a readiness mode that checks database and `redis`; workers and scheduler get a cheap healthcheck (heartbeat file or Redis key). A Docker `HEALTHCHECK` per role or one script `bin/healthcheck` that reads the role.

## Read first

- `CLAUDE.md`, `docs/agent/CONTEXT.md`, `docs/agent/tasks/R3-00-infrastructure-plan.md` (rules for parallel work and shared contracts)
- The decisions named above in `docs/agent/DECISIONS.md` and the guides in `docs/server/` named here
- SIGRAK's copies of the Fondasi material (D-490; at the time of this task read from a Fondasi clone): `.claude/skills/sigrak-server/SKILL.md`, `docs/fondasi/server-playbook.md`, `docs/fondasi/app-contract.md`, `deploy/server/base/templates/`.

## Local environment

Tests: `DB_DATABASE=sigrak_test_r301`, a private Redis `redis-server --port 16510 --save '' --appendonly no --daemonize yes` with `REDIS_PORT=16510`, `PORT=3410`. Docker: project names `r3-01-*`, host ports `18100`–`18199`. Stop only what you started, by PID or project name.

## Output

`Dockerfile`, `.dockerignore`, `bin/` entry or healthcheck scripts, any new `commands/*.ts`, healthz changes, tests, a short section in this task's Result describing the role commands for R3-03

## Done when

- [x] `docker build` works locally (`--network host`, CA only as a build secret); image size noted; runs as non-root
- [x] Each role starts in a container against a local PostgreSQL/Redis and passes its healthcheck; SIGTERM stops it cleanly
- [x] `/healthz` shows the version; readiness fails when the database is down
- [x] lint, typechecks, prettier, `pnpm test`, `node ace build` pass

## Result

Done 2026-11-28 on `r3/r3-01-image`.

### Image

- `Dockerfile` (multi-stage, no `# syntax` line, so no frontend pull from Docker Hub): `pnpm` stage (pnpm at the `packageManager` version) → `fetch` (`pnpm fetch`, cached until the lock file changes, D-422) → `build` (offline install, `node ace build`, `pnpm install --prod --offline` in `build/`, tests and spikes dropped) → `typst` (Typst 0.15.1 musl binary, Noto Naskh Arabic 2.021, New Computer Modern Math from typst-assets v0.15.1, all sha256-checked; Liberation 2.1.5 from Debian `fonts-liberation`) → `runtime`.
- Base `node:26.15.1-trixie-slim@sha256:733cc443…` (build arg `NODE_IMAGE`; Debian since RS-119, Alpine before). Runtime: `tini -s` as PID 1 (`/usr/bin/tini`), GNU `wget` for `bin/healthcheck`, npm/npx removed, app files owned by root and read-only for user `node` (uid 1000), `/data` owned by `node` for the personal-data volume (`SYSTEM_DATA_PATH=/data`). Typst env: `TYPST_FONT_PATHS=/opt/typst/fonts`, system and embedded fonts ignored, `TYPST_PACKAGE_PATH=/opt/typst/packages` (empty; vendored packages such as mitex come with R4), package cache in `/tmp`.
- Labels `org.opencontainers.image.{title,source,licenses,version,revision}`; build args `APP_VERSION` (CalVer) and `APP_REVISION` (full commit hash) also become env for `/healthz`.
- Proxy CA only as `--secret id=ca` (optional, `required=false`), mounted while a step downloads; proxy settings only as the predefined proxy build args. Checked: no CA, no proxy variables and no `/run/secrets` in the image or its history.
- Local tag `r3-01-sigrak:87ec75b7b1bc` (Alpine, before RS-119; current figures in `RS-119-debian-image.md`): 543 MB on disk, 122 MB compressed (Typst binary 53 MB, `node_modules` 149 MB; `vite` and its rolldown binary stay because `@adonisjs/vite` needs them at run time). A rebuild after a code change takes about a minute with warm layers.
- `.dockerignore`: only what the build needs (no repository metadata, env files, `node_modules`, docs other than `docs/data/**/*.json`, tests, spikes, deploy).

### Role commands (for R3-03)

Entrypoint `/usr/bin/tini -s -- /app/bin/role`, command = role (default `web`). `bin/role` sets `APP_ROLE`, `UV_THREADPOOL_SIZE` (if unset) and `NODE_OPTIONS=--max-old-space-size=…` from `NODE_MAX_OLD_SPACE_SIZE` (MB), then `exec`s one Node process.

| Compose `command` | Runs | Heap default (MB) | `UV_THREADPOOL_SIZE` default | Healthcheck |
|---|---|---|---|---|
| `web` | `node bin/server.js`; serves app., admin. and the public site, 404 for ujian. | 512 | 4 | `GET /healthz` (PostgreSQL + Redis) |
| `exam` | `node bin/server.js`; serves only ujian., 404 elsewhere | 384 | 2 | same |
| `worker-ai`, `worker-exports`, `worker-default` | `node ace queue:work ai` / `exports` / `default` | 384 | 4 | heartbeat file ≤ 60 s old |
| `scheduler` | `node ace scheduler:run` (new) | 256 | 2 | heartbeat file ≤ 60 s old |
| `migrate` | `node ace migration:run --force` | 512 | 2 | always healthy (one-off) |
| `curriculum` | `node ace curriculum:import`, then `node ace curriculum:publish-imported` (after `migrate`, safe to repeat) | 512 | 2 | always healthy |
| anything else | runs as given, e.g. `node ace cache:clear`, `sh` | — | — | — |

- The image's `HEALTHCHECK` (`/app/bin/healthcheck`, interval 15 s, timeout 5 s, start period 30 s, 3 retries) works for every role, so Compose needs no per-service `healthcheck` unless it wants other timings. The role comes from `APP_ROLE` in the container env or from `/tmp/sigrak-role`, which `bin/role` writes.
- Container settings tested: `read_only: true`, `tmpfs: /tmp` (64 MB is plenty), `cap_drop: [ALL]`, `security_opt: [no-new-privileges:true]`, user from the image. `init: true` is not needed (tini is PID 1; `-s` keeps it working if Compose adds its own init anyway).
- Stop: every role exits 0 within 0.2–0.4 s on SIGTERM when idle. Workers finish or requeue running jobs within `queue.shutdownGraceMs` (8 s); `web`/`exam` close SSE streams first and cut any connection still open after 8 s (before this change one hanging connection kept the process alive until SIGKILL, exit 137). Suggested `stop_grace_period`: 15 s for `web`/`exam`, 20 s for workers.
- Env per role: `NODE_MAX_OLD_SPACE_SIZE`, `UV_THREADPOOL_SIZE` (optional overrides); `APP_ROLE` need not be set in Compose. Image defaults: `NODE_ENV=production`, `HOST=0.0.0.0`, `PORT=3333`, `LOG_LEVEL=info`, `SYSTEM_DATA_PATH=/data`.
- Verified on local Docker (`r3-01-*` containers, `pgvector/pgvector:pg19`, `redis:8.8-alpine`): `migrate` and `curriculum` ran (68 migrations, 7 curriculum versions published); all six long-running roles became healthy with a read-only root file system; a Typst PDF with Arabic, math and Liberation Sans compiled inside `worker-exports`; `web` answered 503 and turned unhealthy with PostgreSQL stopped, and recovered after it came back; workers and the scheduler logged missed heartbeats while Redis was down and recovered.

### App changes

- `/healthz` (readiness, as before, now with a 2 s limit per probe) and the new `/healthz/live` (liveness, no PostgreSQL/Redis) answer `{status, version, revision}` (D-420; `dev`/`unknown` outside an image, malformed values never echoed). A failed readiness answer lists `checks` only for requests without `CF-Connecting-IP`. Code in `app/healthz/` (`version.ts`, `readiness.ts`, `heartbeat.ts`).
- `app/middleware/role_hosts_middleware.ts` (after the healthz middleware): `APP_ROLE=exam` serves only ujian., `APP_ROLE=web` every other host; empty serves all (development, tests).
- Scheduler: `app/jobs/schedule.ts` lists the scheduled tasks; today only `regions-apply-changes` at 00:05 WIB (D-466), run on `worker-default` by the new job `app/jobs/regions_apply_changes.ts`. `scheduler:run` writes them as BullMQ job schedulers on start and every 10 min (`app/services/queue/scheduler.ts`; idempotent, removes unlisted ones), so a scheduler restart or a second replica never loses or doubles a run. The IP allowlist export stays host-side (systemd timer).
- Heartbeat: workers and the scheduler set `sigrak:heartbeat:<role>:<container>` (TTL 45 s) on the queue Redis every 15 s and touch `/tmp/sigrak-heartbeat` only when Redis took it. `queue:work` now exits 1 when its worker cannot start instead of idling.
- `bin/server.ts`: SIGTERM closes Transmit streams, then terminates; connections still open after 8 s are closed.
- New optional env keys: `APP_ROLE`, `APP_VERSION`, `APP_REVISION`, `HEARTBEAT_FILE`; noted in `.env.example`.
- Tests: `tests/functional/process_roles.spec.ts`, `tests/unit/process_roles.spec.ts` (readiness down and hanging, Cloudflare view, role hosts, scheduler sync, heartbeat); the baseline healthz assertions now check `status` only. Full suite: 556 passed.

### Findings, proposals, open questions

- **Finding:** V8 heap flags on the command line break the CPU pool: worker threads inherit `process.execArgv` and refuse `--max-old-space-size` (`worker-exports` crashed at start). `bin/role` therefore passes it in `NODE_OPTIONS`. Anyone starting Node by hand in the image must do the same.
- **Proposed decision:** `/healthz` stays the readiness check of the Fondasi contract (Docker, `up --wait`, uptime monitors); `/healthz/live` is the liveness check for anything that must not depend on PostgreSQL or Redis.
- **Proposed decision:** scheduled work runs as BullMQ job schedulers on the queue of its worker; the `scheduler` role only keeps the definitions in sync and beats. Later tasks (stuck-step sweeper, pruning, export cache cleanup, weekly snapshot) add a line to `app/jobs/schedule.ts` and a handler on the queue.
- **For R3-02:** build with `--build-arg APP_VERSION=<CalVer> --build-arg APP_REVISION=<full commit hash>` and tag the 12-character hash. Renovate should track `NODE_IMAGE` (tag + digest), `TYPST_VERSION` with its two sha256 args, `NOTO_NASKH_*`, `NEWCM_MATH_SHA256`; Debian `fonts-liberation` and `tini` are pinned on the `apt-get` lines and not tracked by Renovate. Only amd64 and arm64 Typst checksums are pinned.
- **For R3-07 (monitoring):** the `sigrak:heartbeat:*` keys (queue Redis database) can feed an alert for a missing scheduler or worker; the Docker healthcheck alone notices after about 1.5–2 min (60 s age + 3 retries).
- **Open:** `@adonisjs/vite` keeps `vite` plus rolldown's native binary (about 30 MB) in the production dependencies; fine for now, could be trimmed later.
