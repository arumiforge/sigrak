# R3-08 — App files on R2 and the VPS volume

- **Phase:** R3
- **Status:** todo
- **Owner:** —
- **Depends on:** —
- **Can run in parallel with:** the other wave tasks in `R3-00-infrastructure-plan.md`

## Goal

D-400 and Fondasi `docs/storage.md`: two disks in the app. `private` = local named volume on the VPS for files with pupils' personal data (evidence, imports, exports with names), `public`/`r2` = S3-compatible R2 for non-personal files (public Kabar images, generated non-personal assets), selected by purpose in one storage service, never by the caller choosing a bucket. Settings from env first, then the admin panel (F-005, D-431; R2-03 integration settings may already hold R2 keys: reuse them). Signed short-lived URLs for private downloads through the app (auth checked), never a public path. Local and CI use the local disk for both. Use `@adonisjs/drive` (flydrive) if not yet installed.

## Read first

- `CLAUDE.md`, `docs/agent/CONTEXT.md`, `docs/agent/tasks/R3-00-infrastructure-plan.md` (rules for parallel work and shared contracts)
- The decisions named above in `docs/agent/DECISIONS.md` and the guides in `docs/server/` named here
- Fondasi (read-only clone at `/home/user/arumiforge/fondasi`, or `git clone --depth 1 https://github.com/arumiforge/fondasi`): `.claude/skills/fondasi-server/SKILL.md`, `docs/server-playbook.md`, `docs/app-contract.md`, `server/templates/`. Never write to Fondasi.

## Local environment

Tests: `DB_DATABASE=sigrak_test_r308`, a private Redis `redis-server --port 16580 --save '' --appendonly no --daemonize yes` with `REDIS_PORT=16580`, `PORT=3480`. Docker: project names `r3-08-*`, host ports `18800`–`18899`. Stop only what you started, by PID or project name.

## Output

`config/drive.ts`, `app/services/storage*`, `start/env.ts` lines for storage, tests, a section in `docs/server/compose-and-processes.md` is R3-03's: put the env list in this task's Result instead

## Done when

- [ ] A test proves personal-data purposes can never land on R2 and that private downloads need an authorised user
- [ ] Works against MinIO locally as an R2 stand-in (record the run)
- [ ] lint, typechecks, prettier, `pnpm test`, `node ace build` pass

## Result

Filled in by the agent on finish.
