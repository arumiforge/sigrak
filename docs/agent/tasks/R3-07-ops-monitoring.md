# R3-07 — Ops project, error reporting, Cloudflare guide

- **Phase:** R3
- **Status:** todo
- **Owner:** —
- **Depends on:** —
- **Can run in parallel with:** the other wave tasks in `R3-00-infrastructure-plan.md`

## Goal

`deploy/ops/compose.yaml` for the `sigrak-ops` project, one per VPS (D-403, D-425, D-426, D-429, D-430): GlitchTip (web, worker, its own PostgreSQL and Redis, about 1 GB), Uptime Kuma (internal checks only), Netdata (local only, telemetry off, limited retention, reads nginx `stub_status`, PostgreSQL and Redis), Portainer CE (127.0.0.1, owner group only), PgHero (reads `pg_stat_statements`), Backrest (UI only; config from R3-05), each bound to 127.0.0.1 ports from the `PORTS` file pattern, pinned images, limits, healthchecks, log caps. Alert routing: Uptime Kuma and Netdata to Telegram, Better Stack and GlitchTip to Slack (D-426), values only in `stack.env`. App side: report server and browser errors to GlitchTip with a Sentry-compatible SDK, scrub personal data before sending (D-403: no names, NISN, emails, IPs, request bodies), off when the DSN is empty, release = CalVer version. Cloudflare: `deploy/cloudflare/` with the tunnel ingress list (hostnames → `127.0.0.1` ports), the Access applications (`Server sigrak`, `SIGRAK admin`, `SIGRAK staging`, `SIGRAK ops`), WAF custom rule and rate limit for `POST /masuk` with Managed Challenge (D-482), Cache Rules and Tiered Cache for hashed assets, SPF/DMARC records (D-431) — as a checklist the owner clicks through (no API tokens in the repository).

## Read first

- `CLAUDE.md`, `docs/agent/CONTEXT.md`, `docs/agent/tasks/R3-00-infrastructure-plan.md` (rules for parallel work and shared contracts)
- The decisions named above in `docs/agent/DECISIONS.md` and the guides in `docs/server/` named here
- Fondasi (read-only clone at `/home/user/arumiforge/fondasi`, or `git clone --depth 1 https://github.com/arumiforge/fondasi`): `.claude/skills/fondasi-server/SKILL.md`, `docs/server-playbook.md`, `docs/app-contract.md`, `server/templates/`. Never write to Fondasi.

## Local environment

Tests: `DB_DATABASE=sigrak_test_r307`, a private Redis `redis-server --port 16570 --save '' --appendonly no --daemonize yes` with `REDIS_PORT=16570`, `PORT=3470`. Docker: project names `r3-07-*`, host ports `18700`–`18799`. Stop only what you started, by PID or project name.

## Output

`deploy/ops/**`, `deploy/cloudflare/**`, the app's error-reporting provider and config, tests, `docs/server/cloudflare-access.md`, new `docs/server/pemantauan.md`

## Done when

- [ ] `docker compose -f deploy/ops/compose.yaml config` valid; GlitchTip, Uptime Kuma, Netdata, Portainer, PgHero come up locally and answer
- [ ] A test proves the scrubber removes personal data from an error event; the SDK stays off without a DSN
- [ ] lint, typechecks, prettier, `pnpm test` pass

## Result

Filled in by the agent on finish.
