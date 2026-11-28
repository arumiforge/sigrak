# R3-01 — Production image and process roles

- **Phase:** R3
- **Status:** todo
- **Owner:** —
- **Depends on:** —
- **Can run in parallel with:** the other wave tasks in `R3-00-infrastructure-plan.md`

## Goal

Build one production image for every process role (D-388, D-415): a multi-stage `Dockerfile` (Node 26 alpine or slim, pnpm 12 from `package.json`, `node ace build`, production dependencies only, non-root user, read-only root filesystem friendly with a writable `/tmp` and named data volume, `tini`/`init`), Typst CLI pinned in the image for `worker-exports` (D-450) with the pinned fonts, labels `org.opencontainers.image.revision` and version.

Roles started by command, one Node process per container: `web` (app. + admin.), `exam` (ujian. only), `worker-ai`, `worker-exports`, `worker-default` (existing `queue:work`), `scheduler` (exactly one; create the command if missing, using BullMQ repeatable jobs or a small cron loop for the jobs that exist: IP allowlist export is host-side, check what the app schedules today), `migrate` (`node ace migration:run --force`, plus the curriculum import/publish steps of `docs/server/compose-and-processes.md` as a separate command). Per-role Node settings: `--max-old-space-size` from an env value, `UV_THREADPOOL_SIZE`, graceful shutdown on SIGTERM (workers finish or release jobs within `stop_grace_period`).

`/healthz` (already in `HealthzMiddleware`) reports version (CalVer `YYYY.M.PATCH` + 12-char sha, D-420) and has a readiness mode that checks database and `redis`; workers and scheduler get a cheap healthcheck (heartbeat file or Redis key). A Docker `HEALTHCHECK` per role or one script `bin/healthcheck` that reads the role.

## Read first

- `CLAUDE.md`, `docs/agent/CONTEXT.md`, `docs/agent/tasks/R3-00-infrastructure-plan.md` (rules for parallel work and shared contracts)
- The decisions named above in `docs/agent/DECISIONS.md` and the guides in `docs/server/` named here
- Fondasi (read-only clone at `/home/user/arumiforge/fondasi`, or `git clone --depth 1 https://github.com/arumiforge/fondasi`): `.claude/skills/fondasi-server/SKILL.md`, `docs/server-playbook.md`, `docs/app-contract.md`, `server/templates/`. Never write to Fondasi.

## Local environment

Tests: `DB_DATABASE=sigrak_test_r301`, a private Redis `redis-server --port 16510 --save '' --appendonly no --daemonize yes` with `REDIS_PORT=16510`, `PORT=3410`. Docker: project names `r3-01-*`, host ports `18100`–`18199`. Stop only what you started, by PID or project name.

## Output

`Dockerfile`, `.dockerignore`, `bin/` entry or healthcheck scripts, any new `commands/*.ts`, healthz changes, tests, a short section in this task's Result describing the role commands for R3-03

## Done when

- [ ] `docker build` works locally (`--network host`, CA only as a build secret); image size noted; runs as non-root
- [ ] Each role starts in a container against a local PostgreSQL/Redis and passes its healthcheck; SIGTERM stops it cleanly
- [ ] `/healthz` shows the version; readiness fails when the database is down
- [ ] lint, typechecks, prettier, `pnpm test`, `node ace build` pass

## Result

Filled in by the agent on finish.
