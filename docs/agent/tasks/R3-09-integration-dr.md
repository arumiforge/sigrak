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

- [ ] Whole stack healthy locally; k6 smoke 0 errors, no shared-IP false blocks
- [ ] Failover rehearsal timed; RTO/RPO recorded against D-405
- [ ] Full checks pass on the integration branch

## Result

Filled in by the agent on finish.
