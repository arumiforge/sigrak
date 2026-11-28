# R3-04 — nginx: hosts, real IP, shared-IP limits, SSE, static, maintenance

- **Phase:** R3
- **Status:** done
- **Owner:** r3/r3-04-nginx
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

- [x] `nginx -t` passes in the pinned `nginx:1.30-alpine` image with the templates rendered
- [x] A local test (script under `deploy/nginx/test/`) with a fake upstream proves: real IP from `CF-Connecting-IP` only from the gateway, header spoofing from elsewhere ignored, XFF overwritten, SSE not buffered, maintenance flag works, unknown host refused, limit_req returns 429 after the burst
- [x] No IPs other than the documented RFC 1918 contract values

## Result

Done 2026-11-28 on `r3/r3-04-nginx`.

**Built** (`deploy/nginx/`):

- `nginx.conf` (replaces the image's): `worker_processes auto`, 16,384 connections per worker, `server_tokens off`, `worker_shutdown_timeout 15s`. Open files come from the container ulimit (65,536 in the snippet).
- `templates/00-http.conf.template`, `templates/10-sites.conf.template`: rendered by the official image entrypoint; `NGINX_ENVSUBST_FILTER='^(SIGRAK_|NGINX_LOCAL_RESOLVERS$)'` so nginx's own `$vars` stay. `set_real_ip_from ${SIGRAK_EDGE_GATEWAY}`, `real_ip_header CF-Connecting-IP`; XFF = `$remote_addr`; `X-Forwarded-Proto https`; `X-Forwarded-Host`, `Forwarded`, `X-Real-IP` cleared; `X-Request-Id $request_id`. Hosts: `app.`, `admin.`, apex → `web`; `ujian.` → `exam`; unknown → 444 (except `/healthz`); `127.0.0.1`/`localhost` → 404 + `/healthz`, because Fondasi `check.sh` curls `http://127.0.0.1:<port>/` and would read 444 as "down". Upstreams use `server web:3333 resolve` with the Docker resolver (`NGINX_ENTRYPOINT_LOCAL_RESOLVERS=1`): replicas are picked up without reload and nginx starts with `exam` at 0 replicas.
- `sigrak/site.conf` (shared server body, upstream picked by `set $sigrak_upstream`): `limit_conn per_ip 1000`; `POST /masuk` `limit_req` 10 r/s burst 300 (a `map` keys only POST); `pages` 100 r/s burst 2000 on `/` (the guide's value); `/__transmit/` unbuffered, no gzip, 1 h timeouts; `/assets/` through `proxy_cache` (volume `nginx-cache`), `Cache-Control: public, max-age=31536000, immutable` only for hashed names with status 200, `no-store` for misses, cookies stripped, `proxy_next_upstream http_404` for rolling deploys; maintenance by the file `/etc/nginx/flags/maintenance` (503 + `Retry-After`, `/healthz` stays); friendly pages for nginx's own 503, 502/504 and 429. `client_max_body_size 25m` (app multipart limit 20 MB). gzip for text types; `text/event-stream` excluded. JSON access log (`remote_addr` = real IP, no cookies or bodies) to stdout.
- `sigrak/page-headers.conf`: headers only on nginx's own pages. App responses keep the headers from `config/shield.ts` and `SecurityHeadersMiddleware` untouched (no duplicates).
- `html/`: maintenance, unavailable and too-many-requests pages in Indonesian (EYD V), no scripts, light/dark, mobile.
- `compose.snippet.yaml`: the `nginx` service for R3-03 (image `nginx:1.30.8-alpine@sha256:8eb04fe3…`, read-only root, tmpfs for `/run`, `/tmp`, `/etc/nginx/conf.d`, `127.0.0.1:${APP_PORT}:80`, `edge` with `ipv4_address: ${NGINX_ADDRESS}` and **`gw_priority: 100`**, `backend`, healthcheck on `stub_status`, limits 2 CPU / 512 MB, log caps). New variable: `NGINX_FLAGS_DIR` (for example `/opt/apps/sigrak/production/flags`, mode 0755).
- `test/run.sh` + `test/compose.test.yaml` + `test/fake-upstream.mjs`: merges the snippet with fake `web` (2 replicas) and `exam` upstreams and a prober on the edge network (project `r3-04-nginx-test`, port 18480, staging contract subnet by default). 44 checks, all `[ok]`: `nginx -t`, real IP via the gateway, CF/XFF spoofing from another edge address ignored, XFF replaced, JSON log IP, host routing, 444, both replicas used, SSE events within 1 s and not gzipped, maintenance on/off and `/healthz` during it, 301 of 400 parallel `POST /masuk` pass then 429 (other IP unaffected), asset immutable + cache HIT + no cookie + misses `no-store`, gzip, 21 MB upload passes and 26 MB gets 413, `stub_status`, start without `exam` (502 page) and pick-up after scaling back. `shellcheck` clean; prettier clean.
- `docs/server/sekolah-satu-ip.md` sections 1 and 2 match the build; new section 6 (files, hosts, replicas, uploads, static, headers, maintenance flag, Netdata, local test).

**Addresses in the config:** only the contract values (through `stack.env`), `127.0.0.1` (loopback, Fondasi contract) and `172.16.0.0/12` (Docker's private pool, for `stub_status`); the test uses RFC 5737 documentation addresses as fake clients.

**Found while testing:**

- Without `gw_priority` on `edge`, Docker 29 routed the published port into the `backend` network, so cloudflared's connections came from the backend gateway and the real IP was lost. R3-03 must keep `gw_priority` (Docker ≥ 28).
- The maintenance flag folder must be 0755: workers run as `nginx` and could not see the file in a 0700 folder.
- The maintenance exemption is checked on `$uri` with `if`, not a `map`: map values are cached per request and broke the internal redirect to the maintenance page.
- With `proxy_buffering on`, nginx 1.30 still forwarded small SSE events at once in this test; the real risks are gzip and caching, which are off for `/__transmit/`. The test checks timing and no compression.
- Right after start, upstream names resolve asynchronously; the first requests for a second or two can get 502. The test waits for `/healthz`; `deploy.sh` (R3-03) should restart nginx before the app replicas or wait the same way.

**For other tasks:**

- R3-03: copy the snippet's service block, networks and volume; add `NGINX_FLAGS_DIR` to `stack.env.example`; `TRUSTED_PROXIES=${NGINX_ADDRESS}`; decide whether `backend` is internal (web needs outbound HTTPS). Paths in the snippet are relative to `deploy/`.
- R3-06: the access log is JSON on the container's stdout (fields `time`, `remote_addr`, `host`, `method`, `uri`, `status`, `user_agent`, `request_id`, `cf_ray`, …). CrowdSec needs a JSON parser for these fields or the Docker datasource; or mount a volume on `/var/log/nginx` to get a file (the image's stdout symlink is then hidden; add rotation). `sigrak-setup.sh` should create `/opt/apps/sigrak/<env>/flags` with mode 0755.
- R3-07: Netdata reads `http://<NGINX_ADDRESS>:8081/nginx_status` (allowed from `127.0.0.1` and `172.16.0.0/12`, port not published).
- R3-09: run the k6 shared-IP check through nginx with `CF-Connecting-IP`; 300 sign-ins plus retries from one IP in a minute fit burst 300 + 10/s (about 900 per minute), above the app's 600 per minute.

**Open questions for the owner / proposals:**

- Brotli: not built (the official image has no brotli module); Cloudflare compresses to browsers anyway. Proposal: keep gzip only unless the owner asks.
- `www.sigrak.com`: currently refused like any unknown host. Proposal: a Cloudflare redirect rule `www` → apex (no nginx change).
- Maintenance bypass for the owner (to check the site during maintenance): not built; could be a secret cookie later if wanted.
- Static assets are cached by nginx from the app (`proxy_cache`) instead of a shared volume with the image's files: no coupling to the image layout and correct across rolling deploys. If R3-01 prefers a volume, `/assets/` can switch to `try_files` on it.
