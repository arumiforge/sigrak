# R3-00 — Infrastructure plan and split

- **Phase:** R3
- **Status:** done (R3-10 waits for the owner)
- **Owner:** r3/r3-00-plan
- **Depends on:** R2 (done, D-482)

## Goal

Everything needed to run SIGRAK on the production VPS (with staging beside it) and to restore it on the cold standby, per Fondasi (`server/setup.sh`, `check.sh`, app contract, `docs/server-playbook.md`) and SIGRAK's guides in `docs/server/`: the image and process roles, `deploy/compose.yaml` with replicas (D-415) and the two Redis services (D-480), nginx with the real client IP (D-414, D-479), PgBouncer and PostgreSQL tuning (D-429), backups with pgBackRest and restic to R2 (D-404, D-405, D-430), the server layer B scripts (D-416, D-418, D-424, D-427), monitoring and the ops project (D-403, D-425, D-426), the supply chain and releases (D-412, D-420, D-428), Cloudflare (D-417, D-425, D-427, D-429), R2 for non-personal files (D-400), a DR runbook and the standby trial (D-413).

Not in R3: Plane CE `sigrak-plane` (D-440) is R3-11, after the rest and only when the owner wants to try it; SPF/DMARC records are set by the owner in Cloudflare DNS (D-431, steps in R3-07's guide).

## Split and order

| Wave | ID | Task | Depends on |
|---|---|---|---|
| 1 | R3-01 | Production image and process roles (`Dockerfile`, roles, `/healthz` with version, scheduler) | — |
| 1 | R3-02 | CI/CD and supply chain (image to GHCR, Trivy, gitleaks, SHA-pinned Actions, Renovate, CalVer release, deploy flow) | owner answers (deploy mode) |
| 1 | R3-03 | `deploy/compose.yaml`: replicas, two Redis, PostgreSQL + PgBouncer, migrate, staging limits, `stack.env.example`, deploy script | — (uses R3-01's image at integration) |
| 1 | R3-04 | nginx: hosts, real IP and `TRUSTED_PROXIES`, limits for shared IPs, SSE, static cache, maintenance page | — |
| 1 | R3-05 | Backups: pgBackRest WAL to R2, restic files, Backrest config, bucket locks, monthly copies, restore drill, heartbeats | owner answers (buckets, second provider) |
| 1 | R3-06 | Server layer B: `sigrak-setup.sh`, `check-app`, tmux and shell rules, hardening tools, CrowdSec + bouncer + allowlist sync | — |
| 1 | R3-07 | Ops project `sigrak-ops` (GlitchTip, Uptime Kuma, Netdata, Portainer, PgHero) + app error reporting + Cloudflare tunnel, Access, WAF, cache rules guide | — |
| 1 | R3-08 | App files on R2 (non-personal) and VPS volume (personal data), D-400 | — |
| 2 | R3-09 | Integration: whole stack on local Docker, k6 smoke through nginx, local failover rehearsal with RTO/RPO timing, DR runbook | R3-01…R3-08 |
| 3 | R3-10 | Trial on the standby VPS (D-413), run by the owner with the guides; outputs recorded | R3-09, owner |
| later | R3-11 | Plane CE `sigrak-plane` (D-440) | owner |

## Rules for parallel work (D-442)

- Each task owns its files; no two tasks edit the same file. Owners: R3-01 `Dockerfile`, `.dockerignore`, `bin/`, `commands/` it adds, `app/healthz*`; R3-02 `.github/**`, `renovate.json`, `.githooks/pre-commit`, `CHANGELOG.md`; R3-03 `deploy/compose.yaml`, `deploy/stack.env.example`, `deploy/postgres/**`, `deploy/pgbouncer/**`, `deploy/server/deploy.sh`; R3-04 `deploy/nginx/**`; R3-05 `deploy/backup/**`, `deploy/server/restore-drill.sh`, `deploy/server/backup-*`; R3-06 `deploy/server/sigrak-setup.sh`, `deploy/server/check-app`, `deploy/server/files/**`, `deploy/crowdsec/**` (existing `deploy/server/sigrak-ip-allowlist-sync.*` too); R3-07 `deploy/ops/**`, `deploy/cloudflare/**`, app error-reporting provider and config; R3-08 `config/drive.ts`, the storage service.
- Guides: each task writes or updates only its own guide in `docs/server/` (Indonesian, commands in English, D-419): R3-03 `compose-and-processes.md`, R3-04 `sekolah-satu-ip.md`, R3-05 new `backup-dan-pemulihan.md`, R3-06 `server-setup-flow.md`, R3-07 `cloudflare-access.md` and new `pemantauan.md`, R3-09 new `pemulihan-darurat.md` and `README.md`. Compose fragments a task needs from another (for example R3-04's nginx service block, R3-05's pgBackRest sidecar) go into its own folder as a snippet; R3-03 or the integrator wires them in.
- Contracts shared up front (do not change without the integrator): edge subnet production `172.31.250.0/24`, staging `172.31.251.0/24`, nginx `.10`, gateway `.1`; host ports 8199 production, 8198 staging; services `web`, `exam`, `worker-ai`, `worker-exports`, `worker-default`, `scheduler`, `migrate`, `postgres`, `pgbouncer`, `redis`, `redis-cache`, `nginx`; the app listens on `PORT=3333` inside the container; image `ghcr.io/arumiforge/sigrak:<12-char sha>`; `/healthz` answers on every host.
- Migration timestamps, if any: R3-0N uses block `17647N00xxxxx` (R3-01 `1764710000001`…).
- Local Docker in a cloud session: start `dockerd` (root) with `/etc/docker/daemon.json` `{"registry-mirrors":["https://mirror.gcr.io"]}` (Docker Hub answers 429 through the proxy). Each task uses its own Compose project name (`r3-0N-…`) and host ports `18N00…18N99`; tests with `DB_DATABASE=sigrak_test_r30N`, `REDIS_QUEUE_DB`/`REDIS_AI_DB`/`REDIS_CACHE_DB` and `PORT` from the task file. Containers cannot reach the session proxy directly: build with `--network host` and pass the CA (`/root/.ccr/ca-bundle.crt`) as a build secret only for the local build, never into the image.
- Scripts: `bash -n` and `shellcheck` clean; idempotent; no IPs, secrets, tokens, emails in the repository (F-005); English messages, `[ok]`/`[--]`/`[!!]` and `NEXT:` lines as in Fondasi `check.sh`.

## Owner questions (round 1)

Asked 2026-11-28; answers recorded as decisions in `DECISIONS.md` and applied to R3-02, R3-05, R3-10.

## Done when

- [x] R3-01…R3-09 done and merged; CI green
- [ ] R3-10 trial on the standby VPS recorded (owner)

## Result

Wave 1 (R3-01…R3-08) and R3-09 merged on `r3/r3-integration` (2026-11-29). Owner answers: D-483…D-487. Local rehearsal: whole stack healthy with `deploy.sh`, k6 smoke through nginx 0 errors and no shared-IP blocks, failover RPO 34.9 s and technical RTO 45.7 s (D-405 targets 5 min and 1 h). R3-10 (first trial on the production VPS, D-485) is the owner's step with the guides in `docs/server/`.
