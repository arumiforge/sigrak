# RS-114 — Other apps beside SIGRAK: CPU priority and separation in sigrak-ops

- **Phase:** R (side task)
- **Status:** done
- **Tier:** medium for the repository changes (D-542), with a `security` review of the network separation; applying them on `sigrak-1` is production work the owner runs (D-485)
- **Owner:** claude/rs-114-other-apps-ops-179752373517892
- **Agents and skills:** `devops` (compose files, scripts, tests), `technical-writer` (Indonesian server guide); skills `sigrak-server`, `sigrak-interview` for the open points; reviewers `qa` and `security` via `sigrak-review`
- **Approver:** owner (D-541)
- **Approving PR:** #203
- **Depends on:** R3-10 (sigrak-ops live on `sigrak-1`)
- **Can run in parallel with:** RS-115 (different files)
- **Context budget:** medium (100–200K)

## Goal

Make `sigrak-1` and `sigrak-ops` ready for other apps (D-671): SIGRAK wins CPU under contention, each other app reaches GlitchTip through its own internal network, and the ops panels keep apps apart, with an Indonesian guide for the owner.

## Read first

- `docs/agent/decisions/operations.md`: D-671, D-508, D-403, D-425, D-426, D-487
- `docs/fondasi/app-contract.md`
- `deploy/compose.yaml` (the `deploy:` blocks only), `deploy/ops/compose.yaml` (GlitchTip, Uptime Kuma, Netdata, PgHero, Backrest), `deploy/ops/networks.sh`, `deploy/ops/app-compose.snippet.yaml`
- `docs/server/compose-and-processes.md` ("Memori"), `docs/server/pemantauan.md`, `docs/server/cloudflare-access.md` §3
- `deploy/test/rehearsal.sh` (the `budget` check)

## Interview answers

| Round | Question | Answer | Decision |
|---|---|---|---|
| 1 | CPU weight for SIGRAK under contention | SIGRAK 4×: `cpu_shares: 5793` on SIGRAK's production services (`cpu.weight` about 400 vs 100 under cgroup v2; 4096 would give only about 3×); `sigrak-ops` and other apps set no weight (cgroup v2 `cpu.weight` 100) | D-671 |
| 1 | How another app on `sigrak-1` joins GlitchTip | A list of apps on the server: `deploy/ops/networks.sh` makes `<app>-ops-ingest` (internal) per listed app and a server-side override adds it to GlitchTip; no SIGRAK release per app | D-671 |
| 1 | PgHero and Backrest for other apps | Not shared; SIGRAK only | D-671 |
| 1 | Access bypass for a remote app's GlitchTip ingest | Later, when the first app on another server exists; the guide holds the steps | D-671 |
| 2 | CPU limits on SIGRAK's user-facing services, set now | No CPU limit on web, exam, nginx, PostgreSQL, PgBouncer, Redis (and Redis cache); memory limits stay | D-674 |
| 2 | CPU weight of SIGRAK's background services | Twice a container without a setting (user-facing four times) | D-674 |
| 2 | Where the CPU change is made | In this task and PR #203 (same file) | — |
| 2 | Guards dropped from the light rules for other repositories | The `commit-msg` hook and the GitHub workflows (`commit-policy`, `pr-footer`, the strip script); the push-to-`main` deny and the session-start hook stay | D-673 |

## Plan

- `devops`: `cpu_shares: 5793` on SIGRAK's production services in `deploy/compose.yaml` (staging unchanged unless its file inherits it; the D-508 memory budget stays as is); an `OPS_APPS` list in `deploy/ops/networks.sh` making one internal `<app>-ops-ingest` network per app with a fixed subnet outside SIGRAK's; a server-side override example (`deploy/ops/compose.apps.example.yaml`) that adds those networks to GlitchTip's ingest service with the alias `glitchtip`; tests and `shellcheck -x`.
- `technical-writer`: `docs/server/aplikasi-lain.md` (Indonesian), linked from `docs/server/README.md` and `docs/server/pemantauan.md`.
- Review: `qa` and `security` on the diff (medium tier with a security review of the network separation).

## Output

- `deploy/compose.yaml`: `cpu_shares` on SIGRAK's services (production defaults; staging keeps its own file's values unless the owner chooses otherwise), comment citing D-671.
- `deploy/ops/networks.sh` and `deploy/ops/compose.yaml` (or a `compose.apps.yaml` override): per-app internal ingest networks that only GlitchTip and that app join; never `sigrak-ops-ingest` or `sigrak-ops-probe`.
- Tests: `deploy/server/test/` or `deploy/test/` checks that SIGRAK services carry the weight, that another app's network is internal and holds no SIGRAK container; `rehearsal.sh budget` unchanged for SIGRAK.
- `docs/server/aplikasi-lain.md` (Indonesian, D-419): running another app on `sigrak-1` or on its own VPS, its port and tunnel route, GlitchTip projects and alert rules per app, Uptime Kuma group, Netdata view, the Access bypass for a remote app, signs that it is time to move the app off `sigrak-1`, and the move steps; linked from `docs/server/README.md` and `pemantauan.md`.
- `docs/agent/decisions/operations.md`: D-671 refined with the interview answers; D-674. `docs/agent/decisions/process.md`: D-673 (light rules without SIGRAK's guards).
- Added in review: `deploy/server/deploy.sh`, `deploy/server/restore-from-backup.sh`, `deploy/server/base/setup.sh`, `deploy/ops/glitchtip-ingest/`, `docs/fondasi/README.md`, `docs/drafts/repo-rules-light.md`, `deploy/compose.staging.yaml`, `deploy/stack.env.example`, `deploy/ops/stack.env.example`, `deploy/crowdsec/`, `deploy/test/rehearsal.sh`, `deploy/server/sigrak-setup.sh`, `deploy/server/test/sigrak-setup.test.sh`, `deploy/nginx/compose.snippet.yaml`, `docs/server/compose-and-processes.md`.

## Review round 1 fixes (reviewed `3207b854`)

`qa` pass with notes, `security` changes needed. Fixes, by owner of the file:

- `devops` (`deploy/`):
  - `glitchtip-ingest` in `deploy/ops/compose.yaml`: nginx with the production image pin, on the `ops` network only in the base file, listening on 8000, passing only `POST ^/api/[0-9]+/(envelope|store)/$` to `glitchtip-web:8000` (Host `glitchtip`, `X-Forwarded-For` set to `$remote_addr`, never appended), everything else 404; small CPU and memory limits counted in the D-508 budget if ops is counted there. `compose.apps.example.yaml` attaches the app networks to `glitchtip-ingest` (alias `glitchtip`), never to `glitchtip-web`. App DSN unchanged: `http://<key>@glitchtip:8000/<id>`.
  - `networks.sh`: on each `<app>-ops-ingest` report any member other than `sigrak-ops-glitchtip-ingest-*` and `<app>-*`; on `sigrak-ops-ingest` and `sigrak-ops-probe` report any member not named `sigrak-production-*`, `sigrak-staging-*` or `sigrak-ops-*`, in the plain run too, report only (the plain run keeps its exit code, so `deploy.sh` is never stopped by it); `OPS_APPS` parsing drops inline `#` comments and accepts an `export ` prefix; tests for each.
  - As built: the proxy reaches GlitchTip web by its fixed address on the internal `sigrak-ops_upstream` network (172.31.249.0/29), not by name and not over `ops`; `networks.sh` checks that network too.
  - `deploy/server/base/setup.sh`: systemd drop-in `CPUWeight=400` for `cloudflared.service`, idempotent.
  - `compose.apps.example.yaml` step 3 uses `sudo install -m 600`; the `deploy/ops/compose.yaml` header names the two-file start when `compose.apps.yaml` exists.
- `technical-writer` (`docs/server/`):
  - `aplikasi-lain.md`: a "Tidak boleh di `sigrak-1`" list (host network, privileged, `pid: host`, Docker socket, bind mounts under `/opt/apps/sigrak`, any `sigrak-*` network); one GlitchTip organization per app, the app's people never invited to SIGRAK's; 2FA on every GlitchTip account; a Cloudflare rate-limit rule with the Access bypass; on a rebuild run `networks.sh` before any app stack; commands that read `/opt/apps/sigrak/ops` run with `sudo`; `glitchtip-ingest` instead of `glitchtip-web`; EYD for `-nya` after foreign words.
  - `pemantauan.md`: the same `sudo` fix for `stack.env` commands and the `ops` alias.
  - `compose-and-processes.md`: one sentence on the CPU weight linking to `aplikasi-lain.md`.
- Follow-up: the `ops` alias never loads the Backrest override (`deploy/backup/backrest/compose.backrest.yaml`), older than this task, in BACKLOG as RS-117.

## Review round 2 fixes (reviewed `a238d39d`) and D-674

`qa` pass with notes, `security` changes needed. Fixes, by owner of the file:

- `devops` (`deploy/`):
  - D-674: no `cpus` limit on web, exam, nginx, postgres, pgbouncer, redis, redis-cache in `deploy/compose.yaml` (memory limits and reservations stay; remove their `*_CPUS` variables where they no longer apply); worker-default, worker-exports, worker-ai and scheduler keep their `cpus` limits and get the `cpu_shares` that gives `cpu.weight` about 200; staging keeps its own file's values; header and tests updated.
  - `deploy/server/deploy.sh` and `restore-from-backup.sh`: show `networks.sh`'s `[!!]` and `NEXT:` lines as warnings even when it succeeds.
  - `networks.sh`: also compare the `com.docker.compose.project` label (`sigrak-production`, `sigrak-staging`, `sigrak-ops`, or the app's name), not only the container name.
  - `glitchtip-ingest/nginx.conf`: `error_log` at `crit`, so the project key never reaches the logs.
  - `compose.apps.example.yaml`: `sudoedit` instead of `sudo nano`.
- `technical-writer` (`docs/server/`):
  - `aplikasi-lain.md`:
    - personal-data cleaning for the other app's events before it gets a DSN (`SENTRY_SEND_DEFAULT_PII=false`, no request bodies, no SQL bindings, `before_send` removing the same fields as SIGRAK; link `pemantauan.md`);
    - the forbidden list and its check extended to SIGRAK's volumes, `volumes_from`, `network_mode: container:`, `cap_add`, `devices`, unconfined `security_opt`, `userns_mode`/`ipc: host` (D-671);
    - "Menerapkan di `sigrak-1`" steps: `setup.sh` again, deploy outside school hours (the first deploy recreates PostgreSQL and Redis for a few seconds), `ops up -d --wait`, then the checks;
    - an Uptime Kuma Docker monitor for `sigrak-ops-glitchtip-ingest-1` once `OPS_APPS` is used (also `pemantauan.md`);
    - the weight is per container, not per app; no "ia" for things;
    - the remote-app bypass: a WAF rule that allows only POST on the two exact paths, or a route to `glitchtip-ingest`, when the first remote app exists;
    - a short section on D-674 for the other app (web first, workers with lower weight and limits, queues by deadline, queue wait watched, timeouts).
  - `compose-and-processes.md`: CPU limits and weights per D-674.
  - `docs/drafts/repo-rules-light.md` (second writer, D-673): drop the `commit-msg` hook, the `commit-policy` and `pr-footer` workflows and the strip script, and every reference to them.

## Review round 3 fixes (reviewed `f7231cf5`)

`qa` pass with notes, `security` pass with notes. Fixes, by owner of the file:

- `devops` (`deploy/`):
  - CrowdSec `cpu_shares: 5793` (keeps `cpus: '1'`); `CPUWeight=400` in the Cloudflare ban-sync unit (`deploy/crowdsec/`, installed by `sigrak-setup.sh`); both tested.
  - `glitchtip-ingest`: `limit_req` per sending container and GlitchTip project, 10 r/s, burst 50, 429 above it; tested live.
  - `networks.sh`: `sigrak-ops_upstream` checked on its own (only `sigrak-ops` `glitchtip-web` and `glitchtip-ingest`); test-only `OPS_SIGRAK_PROJECTS`, exported by `rehearsal.sh` so rehearsals print no false `[!!]`.
  - Comments: the `deploy/compose.yaml` header memory totals (D-508), the three `OPS_*UPSTREAM*` settings in `deploy/ops/compose.yaml` (local tests only, change together); no `cpus` in `deploy/nginx/compose.snippet.yaml`.
- `technical-writer` (`docs/server/`): the `docker inspect` check also shows `cpu_shares` and the memory limit; the ingest limit in `aplikasi-lain.md` §2; the CrowdSec and ban-sync weights and their server checks; the `sigrak-ops_upstream` member rule.
- Orchestrator: D-671 (CrowdSec and ban-sync weights, ingest limit); RS-118 also covers `docker.service` and `containerd.service` weights. Not changed: the remote-app bypass stays a guide step until the first remote app (D-671); the `cloudflared` drop-in stays in `setup.sh`, listed as a SIGRAK change in `docs/fondasi/README.md`.

## Done when

- [x] Interview answers recorded in D-671 and below, committed before the rest
- [x] SIGRAK services carry the chosen CPU weight; `docker compose config` passes for production and staging
- [x] A new app's ingest network can be added without editing SIGRAK's compose files, and is internal
- [x] Tests and `shellcheck -x` pass; CI green
- [x] Indonesian guide written and linked
- [x] `qa` and `security` reports in the PR body; applying it on `sigrak-1` is the owner's step after the merge (D-485)

## Result

Done in PR #203 (approving PR; the owner's merge approves it, D-541).

- SIGRAK first (D-671, D-674): web, exam, nginx, PostgreSQL, PgBouncer and both Redis have no CPU limit and `cpu_shares: 5793`; the four background services keep their limits at `cpu_shares: 2450`; CrowdSec gets 5793, `cloudflared` and the ban-sync unit `CPUWeight=400`. Memory limits stay (D-508, `sigrak-1` 20.3 GiB).
- Other apps in `sigrak-ops`: `OPS_APPS` on the server, one internal `<app>-ops-ingest` network per app, reaching GlitchTip only through `glitchtip-ingest` (POST envelope and store paths, headers cleaned, 10 r/s burst 50 per sender and project); GlitchTip web on the internal `sigrak-ops_upstream`; `networks.sh` reports wrong members by compose project label, and deploy and restore show its warnings.
- Guide `docs/server/aplikasi-lain.md` (never-list, CPU, personal-data cleaning, GlitchTip per app with its own organization, rollout on `sigrak-1`); `compose-and-processes.md` and `pemantauan.md` updated. Light repo rules for other repositories: `docs/drafts/repo-rules-light.md` (D-673).
- Tests: `other-apps.test.sh` 147/0, `sigrak-setup.test.sh` 84/0, `rehearsal.sh budget` 10/0.
- Owner, after the merge (D-485): run `deploy/server/base/setup.sh` and `sigrak-setup.sh` again on `sigrak-1`, deploy outside school hours (PostgreSQL and Redis restart briefly), then start `sigrak-ops` with `up -d --wait`.
- Follow-ups: RS-116 (address pools), RS-117 (Backrest override), RS-118 (D-674 queues, limits after R3-10, host service weights), RS-119 (`node:26-slim`).
