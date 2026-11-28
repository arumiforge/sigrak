# R3-09 — Integration, local failover rehearsal, DR runbook

- **Phase:** R3
- **Status:** todo
- **Owner:** —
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

## Done when

- [ ] Whole stack healthy locally; k6 smoke 0 errors, no shared-IP false blocks
- [ ] Failover rehearsal timed; RTO/RPO recorded against D-405
- [ ] Full checks pass on the integration branch

## Result

Filled in by the agent on finish.
