# Claude cloud environment for SIGRAK

Settings the owner applies once per Claude account (claude.ai → Claude Code → the environment menu in the session title bar → Edit). The script lives in the repository, so changing it here updates every account. Started from Fondasi's cloud-environment page; SIGRAK's own from here on (D-490). Never put secrets in environment variables: they are stored in plain text.

| Setting | Value |
|---|---|
| Name | `SIGRAK` |
| Repositories | `arumiforge/sigrak` only. Fondasi is not needed for normal work (D-490); an update check attaches it in the session (`docs/agent/fondasi-check.md` §1) |
| Network access | Limited with "Allow package managers", plus the hosts below (or Full) |
| Environment variables | below |
| Setup script | `if [ -f sigrak/.claude/cloud/setup.sh ]; then bash sigrak/.claude/cloud/setup.sh; fi` |

## What the setup script installs

`.claude/cloud/setup.sh` is idempotent and never fails the session start:

- Node.js 26 LTS (D-412) in `/opt/node26`, next to the image's Node 22. The image puts `/opt/node22/bin` early on `PATH`, so the script links `node`, `npm`, `npx` and `pnpm` into `~/.local/bin` (which comes before it) and `/usr/local/bin`, removes stale links such as `corepack` (Node 26 ships none), and adds `/etc/profile.d/zz-node26.sh` for login shells. `node -v` shows 26 in the session; Node is downloaded only when `/opt/node26/bin/node` is missing.
- PostgreSQL 18 with pgvector (D-398, D-412), started on port 5432; other clusters in the image (such as 16) are stopped and set to manual start. Local role `sigrak` (password `sigrak`, local only), databases `sigrak` and `sigrak_test`.
- Redis, started: one instance. The app's `cache` connection falls back to it on database 3 when `REDIS_CACHE_HOST` is empty (D-480). To test the split, start a private cache instance (`redis-server --port 6390 --save '' --appendonly no --maxmemory 64mb --maxmemory-policy allkeys-lru --daemonize yes`), run with `REDIS_CACHE_HOST=127.0.0.1 REDIS_CACHE_PORT=6390`, and stop it afterwards (`redis-cli -p 6390 shutdown nosave`).
- Typst CLI (D-399 spike) and k6 (R0-08).
- gitleaks 8.30.1 (the version CI runs, checked against its release sha256), so `.githooks/pre-commit` scans staged changes in sessions too (D-428).
- The Docker daemon, when the image has `dockerd` and none is running, with `/etc/docker/daemon.json` set to the `mirror.gcr.io` registry mirror: Docker Hub answers 429 through the session proxy. Containers cannot reach the session proxy themselves: build with `--network host`, the proxy variables as build args, and the CA `/root/.ccr/ca-bundle.crt` as a BuildKit secret only (R3-00).
- pandoc, Liberation and Noto fonts, for the docs PDF build.
- Git identity `Arumi Studios <arumiforge@gmail.com>`, `core.hooksPath .githooks`, and, when `pnpm-lock.yaml` exists, pnpm at the version pinned in `package.json` (installed under Node 26) plus `pnpm install --frozen-lockfile` (D-422).
- A local `.env` when none exists, the same step CI runs: `cp .env.example .env && node ace generate:key`. An existing `.env` is never touched. `pnpm test` works right after setup.

The script finds the repository root from its own path, so it works whatever the checkout folder is called; set `SIGRAK_DIR` to override. Only the new stack is installed; nothing from the old stack is needed (D-407, D-411).

## Environment variables (no secrets)

| Variable | Value | Used by |
|---|---|---|
| `TZ` | `Asia/Jakarta` | dates in logs and data versions (D-165) |
| `ARUMI_GIT_NAME` / `ARUMI_GIT_EMAIL` | `Arumi Studios` / `arumiforge@gmail.com` | setup script and session hook |
| `ARUMI_ACCOUNT` | a neutral label such as `akun-1` | session labels (never an email or a name) |
| `NODE_EXTRA_CA_CERTS` | `/root/.ccr/ca-bundle.crt` | Node tools behind the session proxy, if a TLS error appears |

## Hosts for Limited network access

| Host | Why |
|---|---|
| `github.com`, `objects.githubusercontent.com`, `codeload.github.com` | repositories, Typst release download |
| `registry.npmjs.org` | npm packages (covered by "Allow package managers") |
| `nodejs.org` | Node.js 26 download |
| `apt.postgresql.org`, `www.postgresql.org` | PostgreSQL 18 packages and key |
| `dl.k6.io` | k6 packages |
| `release-assets.githubusercontent.com` | gitleaks and Typst release downloads |
| `mirror.gcr.io` | Docker images (registry mirror) |

## Resources (D-442)

Measured 2026-11-27: 4 vCPU, about 15 GB RAM, about 59 GB free disk (a fixed allowance per session, so `df` can mislead). Most of it sits idle, so agents run independent commands side by side and split independent work across parallel sub-agents; `nproc` gives the core count for `xargs -P` and similar options. Only one test run at a time uses `sigrak_test`.

The app's tests use the PostgreSQL and Redis the script starts. Docker (started by the script) runs the server stack for the deploy tasks: each task uses its own Compose project names and host ports (`r3-0N-*`, `18N00`–`18N99`), and `deploy/test/rehearsal.sh` brings up the whole stack with MinIO in place of the S3 stores.

## Ready to paste (Claude account → environment settings)

Copy each block into the matching field of the environment form. The setup script cannot read the environment variables saved in the form, so the versions it needs are passed on the script line itself.

**Name**

```
SIGRAK
```

**Repositories**

```
arumiforge/sigrak
```

An environment that still lists the Fondasi repository from before D-490 may keep it or drop it; nothing reads it.

**Network access**: choose **Limited**, turn on **Allow package managers**, then add these allowed hosts (one per line). Or choose **Full**.

```
github.com
objects.githubusercontent.com
codeload.github.com
release-assets.githubusercontent.com
registry.npmjs.org
nodejs.org
apt.postgresql.org
www.postgresql.org
dl.k6.io
mirror.gcr.io
```

**Environment variables** (`.env` format, no secrets)

```
TZ=Asia/Jakarta
ARUMI_GIT_NAME=Arumi Studios
ARUMI_GIT_EMAIL=arumiforge@gmail.com
ARUMI_ACCOUNT=akun-1
NODE_EXTRA_CA_CERTS=/root/.ccr/ca-bundle.crt
```

Change `ARUMI_ACCOUNT` per Claude account (`akun-1`, `akun-2`, …); never an e-mail or a name.

**Setup script**

```bash
#!/bin/bash
if [ -f sigrak/.claude/cloud/setup.sh ]; then
  SIGRAK_NODE_MAJOR=26 SIGRAK_PG_MAJOR=18 bash sigrak/.claude/cloud/setup.sh
fi
```

After saving, start a **new** session in this environment; existing sessions keep the old settings. Check the first lines of the session log for `setup:` messages (Node 26, PostgreSQL 18, pnpm, `.env`); the log may not keep them, and running `bash .claude/cloud/setup.sh` again is safe and prints them. If one says "could not install", the session still starts; tell the agent which line failed.
