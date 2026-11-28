# R3-04 — nginx: hosts, real IP, shared-IP limits, SSE, static, maintenance

- **Phase:** R3
- **Status:** todo
- **Owner:** —
- **Depends on:** —
- **Can run in parallel with:** the other wave tasks in `R3-00-infrastructure-plan.md`

## Goal

Write the nginx 1.30 config per D-414, D-479 and `docs/server/sekolah-satu-ip.md`: `set_real_ip_from` only the edge gateway (env-templated via the official image's `/etc/nginx/templates`), `real_ip_header CF-Connecting-IP`, `X-Forwarded-For` overwritten with the real IP, `TRUSTED_PROXIES` = nginx address for the app (check `app/services/trusted_proxies.ts`); server names `app.`, `admin.` → `web` upstream, `ujian.` → `exam` upstream, apex `sigrak.com` → `web` (marketing pages, D-435), unknown hosts 444; `limit_req` on `POST /masuk` (10/s, burst 300) and `limit_conn` 1,000 per real IP, values from the guide; SSE and Transmit locations without buffering, long read timeouts; hashed static assets with `immutable` cache and gzip (brotli only if the owner decides later); `client_max_body_size` per the app's upload limits; security headers that do not clash with the app's shield config; JSON access log with the real IP for CrowdSec (R3-06); a friendly Indonesian maintenance page (EYD V, D-471) switched on by a file flag; `/healthz` passes through; `stub_status` only on the backend network for Netdata.

## Read first

- `CLAUDE.md`, `docs/agent/CONTEXT.md`, `docs/agent/tasks/R3-00-infrastructure-plan.md` (rules for parallel work and shared contracts)
- The decisions named above in `docs/agent/DECISIONS.md` and the guides in `docs/server/` named here
- Fondasi (read-only clone at `/home/user/arumiforge/fondasi`, or `git clone --depth 1 https://github.com/arumiforge/fondasi`): `.claude/skills/fondasi-server/SKILL.md`, `docs/server-playbook.md`, `docs/app-contract.md`, `server/templates/`. Never write to Fondasi.

## Local environment

Tests: `DB_DATABASE=sigrak_test_r304`, a private Redis `redis-server --port 16540 --save '' --appendonly no --daemonize yes` with `REDIS_PORT=16540`, `PORT=3440`. Docker: project names `r3-04-*`, host ports `18400`–`18499`. Stop only what you started, by PID or project name.

## Output

`deploy/nginx/**` (templates, maintenance page, a compose snippet for the `nginx` service for R3-03), `docs/server/sekolah-satu-ip.md` (match what was built)

## Done when

- [ ] `nginx -t` passes in the pinned `nginx:1.30-alpine` image with the templates rendered
- [ ] A local test (script under `deploy/nginx/test/`) with a fake upstream proves: real IP from `CF-Connecting-IP` only from the gateway, header spoofing from elsewhere ignored, XFF overwritten, SSE not buffered, maintenance flag works, unknown host refused, limit_req returns 429 after the burst
- [ ] No IPs other than the documented RFC 1918 contract values

## Result

Filled in by the agent on finish.
