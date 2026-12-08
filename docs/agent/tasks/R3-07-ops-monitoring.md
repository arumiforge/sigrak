# R3-07 — Ops project, error reporting, Cloudflare guide

- **Phase:** R3
- **Status:** done
- **Owner:** r3/r3-07-ops
- **Depends on:** —
- **Can run in parallel with:** the other wave tasks in `R3-00-infrastructure-plan.md`

## Goal

`deploy/ops/compose.yaml` for the `sigrak-ops` project, one per VPS (D-403, D-425, D-426, D-429, D-430): GlitchTip (web, worker, its own PostgreSQL and Redis, about 1 GB), Uptime Kuma (internal checks only), Netdata (local only, telemetry off, limited retention, reads nginx `stub_status`, PostgreSQL and Redis), Portainer CE (127.0.0.1, owner group only), PgHero (reads `pg_stat_statements`), Backrest (UI only; config from R3-05), each bound to 127.0.0.1 ports from the `PORTS` file pattern, pinned images, limits, healthchecks, log caps. Alert routing: Uptime Kuma and Netdata to Telegram, Better Stack and GlitchTip to Slack (D-426), values only in `stack.env`. App side: report server and browser errors to GlitchTip with a Sentry-compatible SDK, scrub personal data before sending (D-403: no names, NISN, emails, IPs, request bodies), off when the DSN is empty, release = CalVer version. Cloudflare: `deploy/cloudflare/` with the tunnel ingress list (hostnames → `127.0.0.1` ports), the Access applications (`Server sigrak`, `SIGRAK admin`, `SIGRAK staging`, `SIGRAK ops`), WAF custom rule and rate limit for `POST /masuk` with Managed Challenge (D-482), Cache Rules and Tiered Cache for hashed assets, SPF/DMARC records (D-431) — as a checklist the owner clicks through (no API tokens in the repository).

## Read first

- `CLAUDE.md`, `docs/agent/CONTEXT.md`, `docs/agent/tasks/R3-00-infrastructure-plan.md` (rules for parallel work and shared contracts)
- The decisions named above in `docs/agent/DECISIONS.md` and the guides in `docs/server/` named here
- SIGRAK's copies of the Fondasi material (D-490; at the time of this task read from a Fondasi clone): `.claude/skills/sigrak-server/SKILL.md`, `docs/fondasi/server-playbook.md`, `docs/fondasi/app-contract.md`, `deploy/server/base/templates/`.

## Local environment

Tests: `DB_DATABASE=sigrak_test_r307`, a private Redis `redis-server --port 16570 --save '' --appendonly no --daemonize yes` with `REDIS_PORT=16570`, `PORT=3470`. Docker: project names `r3-07-*`, host ports `18700`–`18799`. Stop only what you started, by PID or project name.

## Output

`deploy/ops/**`, `deploy/cloudflare/**`, the app's error-reporting provider and config, tests, `docs/server/cloudflare-access.md`, new `docs/server/pemantauan.md`

## Done when

- [x] `docker compose -f deploy/ops/compose.yaml config` valid; GlitchTip, Uptime Kuma, Netdata, Portainer, PgHero come up locally and answer
- [x] A test proves the scrubber removes personal data from an error event; the SDK stays off without a DSN
- [x] lint, typechecks, prettier, `pnpm test` pass

## Result

Done on branch `r3/r3-07-ops` (2026-11-28). 558 tests pass (13 new), lint, both typechecks, prettier and `node ace build` clean.

**Ops project** (`deploy/ops/`): `compose.yaml` (project `sigrak-ops`): GlitchTip 7.0.1 (`glitchtip-migrate` one-off, `glitchtip-web` serving HTTP and running the task worker in one process since 7.0, own `postgres:18.7-alpine` and `redis:8.8.4-alpine`), Uptime Kuma 2.5.12, Netdata v2.13.0, Portainer CE 2.45.4-alpine, PgHero v4.1.0, Backrest v1.14.1 (profile `backup` until R3-05's config exists), plus a read-only `docker-socket-proxy` (GET on containers/info only) for container names in Netdata and Docker monitors in Uptime Kuma. Every image pinned as tag + digest; each service has a healthcheck, CPU and memory limits, `no-new-privileges` and 10 MB × 5 logs; every port `127.0.0.1` only. GlitchTip: sign-up and org creation off, uptime/logs features off, 30-day retention, `ALLOWED_HOSTS` restricted. Netdata: `DO_NOT_TRACK`, never claimed, registry off, dbengine tiers capped at about 1.4 GiB, go.d collectors for nginx `stub_status`, PostgreSQL (role `sigrak_monitor`) and Redis/redis-cache with `${env:…}` secrets, Telegram via `health_alarm_notify.conf`. `stack.env.example`, `PORTS.example` (8192–8197), `networks.sh` (idempotent, shellcheck clean), `postgres/monitor-role.sql` (idempotent, `pg_monitor`, read-only), `pghero/pghero.yml`, and `app-compose.snippet.yaml` for R3-03/R3-04.
Local run (project `r3-07-ops`, ports 18792–18797): all services healthy, about 1 GB RAM in all; PgHero showed both databases through `sigrak_monitor`; Netdata collected nginx, PostgreSQL, Redis and named container cgroups; the monitor role script ran twice cleanly. End to end: the app's reporter and the browser relay sent events to the local GlitchTip, which stored them scrubbed (`[email]`, `[number]`, `[phone]`, user `{id}` only). Torn down afterwards.

**App error reporting** (D-403): `@sentry/core` 11.19.0 on the server (a small `Client` subclass with a V8 stack parser and fetch transport; `@sentry/node` was rejected because it pulls OpenTelemetry, bundler plugins and native oxc-parser binaries) and `@sentry/browser` 11.19.0 lazily loaded (31 KB gzip chunk, only when on). `app/error_reporting/scrubber.ts` removes names (key based), NISN/NIK/NIP and any 8+ digit run, emails, Indonesian phone numbers, IPv4/IPv6, bearer tokens, PostgreSQL `Key (…)=(…)` values, cookies, headers except a safe few, query strings, request bodies, frame variables; user reduced to its id. Reports: exception handler (5xx only), queue workers (final failed attempt), with tags `area`, `route`, `queue`, `job`. Browser events go to `POST /galat` (server middleware, size cap 256 KB, 120/min per IP flood brake), are scrubbed again, filtered to error events only (replays, feedback, sessions dropped) and forwarded with the server-side browser DSN, so the real DSN never reaches the page. Off when `SENTRY_DSN` / `SENTRY_BROWSER_DSN` are empty (forced empty in `.env.test`); release = `APP_VERSION`, environment = `SENTRY_ENVIRONMENT`.

**Cloudflare** (`deploy/cloudflare/`): tunnel ingress list, Access groups and the four applications, WAF custom rules + the `POST /masuk` rate limit (120 per 10 s per IP, Managed Challenge, app. and admin. only), cache rule for `/assets/*` + Smart Tiered Cache, SPF/DMARC/null MX/empty DKIM, all as values to click. Guides: `docs/server/cloudflare-access.md` rewritten (ops hostnames, `SIGRAK ops`, WAF, cache, DNS, checklist), new `docs/server/pemantauan.md`.

**Integration notes (R3-03, R3-04, R3-09):**
- App services join `sigrak-ops-ingest`; postgres, pgbouncer, redis, redis-cache, nginx join `sigrak-ops-probe` (both external, made by `networks.sh`, subnets 172.31.252.0/24 and 172.31.253.0/24). Container names must stay `<project>-<service>-1`.
- nginx: an internal status server `listen 8081; location = /nginx_status { stub_status; allow 172.31.253.0/24; deny all; }`. The Uptime Kuma list in the guide assumes nginx listens on 8080 and PgBouncer on 6432 inside the network; adjust the guide if R3-03/R3-04 differ.
- PostgreSQL: `shared_preload_libraries = 'pg_stat_statements'`, `track_io_timing = on`, then `monitor-role.sql` with `MONITOR_DB_PASSWORD`; app DB name assumed `sigrak`.
- `APP_VERSION` is declared in `start/env.ts` here; if R3-01 also adds it for `/healthz`, keep one declaration when merging.
- `docker compose config` needs the env file (secrets are `:?` required): `--env-file deploy/ops/stack.env.example` fails on purpose until values are filled. CI can validate with a throwaway env file.
- `docs/server/README.md` (R3-09) should link `pemantauan.md`.
- On Ubuntu `/` is a shared mount, so Netdata's `/:/host/root:ro,rslave` works; in this cloud container it needed a local override.

**Open questions for the owner:**
1. Staging hostnames: the app builds hosts as `app./admin./ujian.<APP_DOMAIN>`, so `app-staging.sigrak.com` (one level, covered by Universal SSL) does not work yet. Options: per-area host overrides in `config/hosts.ts` (e.g. `APP_HOST_APP`), or a separate staging domain. Needed before staging goes behind the tunnel.
2. `SIGRAK ops` is owner-group only because of Portainer (D-425); developers then cannot open GlitchTip. Keep it so, or give GlitchTip its own Access application for developers (a small exception to D-425)?
3. Netdata 2.x cannot switch the Cloud link off by config any more; it stays idle because the agent is never claimed. Acceptable, or block outgoing traffic to Netdata Cloud at the host?
4. GlitchTip is not in the daily backup (errors are rebuildable). Confirm.
