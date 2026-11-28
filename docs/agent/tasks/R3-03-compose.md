# R3-03 — `deploy/compose.yaml`, PostgreSQL, PgBouncer and deploy script

- **Phase:** R3
- **Status:** todo
- **Owner:** —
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

- [ ] `docker compose -f deploy/compose.yaml config` valid for both projects; the stack comes up locally with a locally built image (from R3-01's branch if not merged yet: build from the worktree `Dockerfile` when it exists, else a stub image) and every service is healthy
- [ ] The app on the app login through PgBouncer passes a tenant page with RLS (`SET LOCAL` works in transaction pooling)
- [ ] `deploy.sh` rolling update keeps `/healthz` answering during the swap (record the check)
- [ ] `shellcheck` clean

## Result

Filled in by the agent on finish.
