# Decisions — Operations

How SIGRAK runs live: servers and hosting, Docker and nginx, Cloudflare, domains, deploys and releases, backups and recovery, monitoring and alerts, mail, object storage, server hardening and supply-chain checks, staging, ops guides.

Part of the decision log; [`DECISIONS.md`](../DECISIONS.md) is the guide to the area files and keeps *Removed IDs*. Entries in ID order, newest at the bottom; only what applies now, no history notes (D-433).

Format: `D-NNN — Title` · Status (accepted / open) · Date · Decision · Reason.

---

### D-065 — Backups
Accepted · 2026-10-31 · P2-05
Restore test monthly, and off-site restore twice a year. `APP_KEY` stays in the password manager, never in a backup.
Reason: no draft covered backups.

### D-069 — Domain sigrak.com
Accepted · 2026-10-31 · P2-05
The domain is `sigrak.com`, with hostnames `app.sigrak.com`, `ujian.sigrak.com`, and `admin.sigrak.com`.
Reason: owner's decision.

### D-070 — VPS provider: IDCloudHost Jakarta
Accepted · 2026-10-31 · P2-05
Production runs on an IDCloudHost Cloud VPS in Jakarta.
Reason: owner's decision; low latency for schools.

### D-088 — Cloudflare Tunnel
Accepted · 2026-10-31 · P2-05
A locally-managed `cloudflared` tunnel per server routes `app.`, `ujian.`, and `admin.` to localhost. The real client IP comes from `CF-Connecting-IP`, trusted only from 127.0.0.1. UFW denies all incoming. SSH and `admin.` sit behind Cloudflare Access. There is no Origin CA, no Authenticated Origin Pulls, and no Cloudflare IP allow-list. Staging has its own tunnel.
Reason: owner's decision.

### D-110 — Mail through Gmail SMTP
Accepted · 2026-10-31
Mail (invitations, password reset, notifications) goes through the free Gmail SMTP: `smtp.gmail.com:587`, STARTTLS, from a dedicated Google account with 2-step verification and an App Password. Gmail's daily sending limit applies, so mail stays transactional only, and the sender is that Gmail address.
Reason: owner's decision, to save cost; password-reset requests are rare.

### D-129 — Alert channels and recipient
Accepted · 2026-10-31 · P2-08
Server alerts go to the owner only. Urgent alerts may be sent at night; minor alerts go by email only.
Reason: owner's decision.

### D-133 — Cloudflare tunnel notifications
Accepted · 2026-10-31 · P2-08
Cloudflare Tunnel Health and Tunnel Creation/Deletion notifications go out by email.
Reason: first signal when the tunnel drops (D-088).

### D-144 — One alert recipient; report-card export formats
Accepted · 2026-11-01
(1) Alerts go to the owner only, with no second recipient. (2) Report-card data is exported in SIGRAK's own Excel layout; the e-Rapor SD and RDM import layout follows after the Asesmen slice (D-218).
Reason: owner's decision.

### D-391 — Server: one VPS, plus a cold standby
Accepted · 2026-11-27 · R0 · owner's choice
Production VPS, everything in Docker, `cloudflared` (D-088 stays). A **cold standby VPS** of the same spec is restored from backups with `setup.sh`/`check.sh`; one tunnel per VPS, hostnames move between tunnels on failover (F-004, F-008). Secrets follow the Fondasi app contract: `stack.env` on the server plus the password manager, never in git (F-005).
Reason: a standby that can be rebuilt from backups covers provider failure.

### D-396 — Domains: one app for all levels
Accepted · 2026-11-27 · R0 · owner's choice · extends D-069
`app.sigrak.com` is one app for all levels (D-520); `ujian.` and `admin.` stay; no per-level subdomains.
Reason: one codebase and one login for every level.

### D-403 — Error tracking: GlitchTip on the VPS
Accepted · 2026-11-27 · R0 · owner's choice
Errors go to a self-hosted GlitchTip (Sentry-compatible SDKs) on the VPS, with personal data scrubbed before sending.
Reason: error data stays on our server.

### D-404 — Backups: 7 days local
Accepted · 2026-11-27 · R0 · owner's choice · app exception to Fondasi's 14-day local retention
Local backups keep 7 days on the SSD.
Reason: SSD space.

### D-405 — Recovery targets: RPO ≤ 5 minutes, RTO ≤ 1 hour
Accepted · 2026-11-27 · R0 · owner's choice
At most five minutes of data may be lost and service must be back within one hour on the standby VPS. Recovery is rehearsed on a schedule (R3 runbook).
Reason: schools work on live data during lessons.

### D-413 — Ubuntu 26.04 LTS on the production and standby VPS
Accepted · 2026-11-27 · R0-11 · owner's choice ("setuju pakai Ubuntu 26.04")
Both servers are fresh, so they start on Ubuntu 26.04 LTS (support to 2031; 26.04.1 is out). PostgreSQL's apt repository, Docker and cloudflared serve it. SIGRAK's own server notes cover the 26.04 specifics.
Reason: a new server should not start on an LTS that has two fewer years of support.

### D-414 — nginx in front of the app
Accepted · 2026-12-24 · R0-11, RS-140 · owner's choice ("tetap nginx", after comparing Caddy, Traefik, HAProxy, Angie and no proxy) · exception to D-412 (mainline, not stable)
One small nginx container (alpine, mainline branch, now 1.31) per environment, the only published port, on `127.0.0.1` per the Fondasi app contract. Path: Cloudflare → `cloudflared` → nginx → AdonisJS. nginx serves hashed static assets with an immutable cache and gzip/brotli (F-018), routes `app.`/`admin.` to the web role and `ujian.` to the exam role, turns buffering off for SSE locations, restores the real IP from `CF-Connecting-IP`, sets body-size limits and timeouts, and shows a maintenance page. TLS ends at Cloudflare. The config is built in R3.
Reason: proven, small, and good at static files and long-lived connections; the mainline branch is the one nginx develops and it gets every fix first (owner's choice for mainline).

### D-415 — Docker Compose layout and use of the cores
Accepted · 2026-11-27 · R0-11 · owner's choice ("setuju semua"; details in `docs/server/compose-and-processes.md`) · staging first eased by D-692 for now
One `deploy/compose.yaml` for production and staging (projects `sigrak-production` and `sigrak-staging`). Services: nginx (the only published port), `web`, `exam`, `worker-ai`, `worker-exports`, `worker-default`, `scheduler`, a one-off `migrate`, `postgres` (pgvector, pgBackRest WAL archiving) and `redis` 8 with AOF. GlitchTip and monitoring run in a separate `sigrak-ops` project. Every service is non-root, has a healthcheck, logs capped at 10 MB × 5, and a pinned image. Images are tagged with the 12-character commit hash on GHCR; staging gets an image first, then the same image goes to production; web replicas roll. Multi-core comes from replicas, one Node process per container, no PM2 or cluster mode. Starting split: web 4, exam 1–3, worker-exports 2, worker-default 1, scheduler 1, about 4 cores left for PostgreSQL. So the app keeps no state in process memory (Redis instead), Transmit uses its Redis transport, exactly one scheduler runs, and each container sets `--max-old-space-size` and `UV_THREADPOOL_SIZE`.
Reason: Node uses one core per process; replicas use the whole VPS without a process manager inside containers.

### D-416 — Server setup flow
Accepted · 2026-11-27 · R0-11 · owner's choice ("setuju semua"; `docs/server/server-setup-flow.md`)
`check.sh` → `setup.sh` → SIGRAK's `deploy/server/sigrak-setup.sh` (idempotent; creates `stack.env` with random secrets only when missing and never prints them) → `deploy/server/check-app` (read-only, under 120 s, checks backups younger than 26 h and WAL lag under 5 min).
Reason: a repeatable setup that the standby can follow in a disaster.

### D-417 — Server access: SSH keys and Cloudflare Access
Accepted · 2026-11-27 · R0-11 · owner's choice ("setuju semua"; `docs/server/first-ssh-access.md`, `bitvise.md`, `ssh-key.md`, `cloudflare-access.md`) · refines D-088
SSH: a written procedure for the first password-only access, then Bitvise with Ed25519 keys, one person one key; the key list lives in the password manager, not in the repository. Cloudflare Zero Trust with One-time PIN (Google optional). Access applications `Server sigrak` (ssh and console hosts, 12-hour session), `SIGRAK admin` (`admin.`) and `SIGRAK staging`, managed through Access groups.
Reason: no open ports, a clear list of who can reach the servers.

### D-418 — Terminal safety with tmux on the servers
Accepted · 2026-11-27 · R0-11 · owner's choice ("setuju"; `docs/server/terminal-safety.md`)
tmux is installed on the production, standby and staging hosts. Risky long work runs inside a named tmux session (`tmux new -s restore-2026-12-01`): migrations, restores, failover, PostgreSQL major upgrades, image builds. App processes never run in tmux; they stay in Docker Compose with restart policies. No secrets on screen or in shell history (`stack.env`, `HISTCONTROL=ignorespace`, a limited tmux `history-limit`). Idle shells log out (`TMOUT` about 15 minutes outside tmux); root sessions are closed when done. One person, one account; no shared root tmux sessions. Server setup provisions a simple `~/.tmux.conf` that shows the session name and the host label (main, standby, staging). Optional on laptops.
Reason: SSH through Cloudflare Access can drop; work must survive it without risking the wrong server.

### D-420 — App versions follow CalVer
Accepted · 2026-11-27 · R0-11 · owner's choice ("pakai CalVer")
Format `YYYY.M.PATCH`: `2027.1.0` for the first release in January 2027, `2027.1.1` for a fix, `2027.2.0` for the next month's release. Git tag `v2027.1.0`; the Docker image carries the version plus the 12-character commit hash. The version shows in the app footer and in `/healthz`. Two changelogs: `CHANGELOG.md` (English, technical, per release, from Conventional Commits) and an Indonesian in-app "Apa yang baru" page in plain words for teachers and principals, listing only what they notice. Curriculum data keeps its own versions (`SIGRAK-SD-2026-R1`). release-please has no native CalVer, so a small release workflow (a GitHub Action that works out the next version from the date and the last tag, writes the CHANGELOG section and opens a release PR) is built in R3.
Reason: schools think in dates and school years; a date says how current a release is.

### D-424 — Ubuntu Pro (free personal) on production and standby
Accepted · 2026-11-27 · R0-14 · owner's choice · refines D-413
Both VPS are attached to the free personal Ubuntu Pro subscription for Livepatch and ESM. The token lives only in the password manager and is used with `sudo pro attach` on each machine; it never goes into git or `stack.env`. The VPS provider offers Ubuntu 26.04 LTS, which closes the open check in D-413.
Reason: kernel patches without reboots and security fixes for universe packages, at no cost.

### D-425 — Ops panels: Portainer CE, one-level hostnames, one Access application
Accepted · 2026-11-27 · R0-14 · owner's choice · refines D-415, D-417
- **Portainer CE** runs bound to `127.0.0.1` and is reached through the tunnel at `portainer.sigrak.com`, for the owner group only. It is used to view containers, restart them and read logs; deploys stay in Compose and CI. Dozzle and lazydocker are not installed. Risk accepted and recorded: Portainer needs the Docker socket, which is root-equivalent, so Access, the owner-only group and keeping Portainer up to date are the controls.
- **Ops hostnames are one level deep** (`portainer.sigrak.com`, not `portainer.ops.sigrak.com`): Universal SSL covers `*.sigrak.com` only.
- **One Access application, "SIGRAK ops"**, covers Portainer, Netdata, PgHero, Backrest, Uptime Kuma, GlitchTip and Plane. It sits next to `Server sigrak`, `SIGRAK admin` and `SIGRAK staging` (D-417).
Reason: one place to see and restart containers without SSH; one policy to manage instead of seven.

### D-426 — Monitoring and alerts
Accepted · 2026-11-27 · R0-14 · owner's choice; alerts to Slack only 2026-12-18, RS-132 · refines D-403
- **Better Stack (free plan: 10 monitors, 10 heartbeats, 1 status page, 3-minute checks)** for external uptime, the status page for schools at `status.sigrak.com`, and heartbeats as the dead man's switch for backups, WAL archiving, restore drills and `check-app`. Its alerts go to Slack (the owner sets that up).
- **Uptime Kuma** on the VPS for internal checks only (no public status page).
- **Every server alert goes to Slack, one channel per service.** Uptime Kuma, Netdata and GlitchTip each post to their own Slack channel through their own incoming webhook (`UPTIME_KUMA_SLACK_WEBHOOK_URL`, `NETDATA_SLACK_WEBHOOK_URL`, `GLITCHTIP_SLACK_WEBHOOK_URL` in the ops `stack.env`; Netdata reads its own, Uptime Kuma and GlitchTip hold a pasted copy); Better Stack picks its channel in its own Slack integration. No Telegram bot. A webhook needs no server process: only outgoing HTTPS when an alert fires.
- **Netdata now**: local only, telemetry off, retention capped. **Prometheus + Grafana later**, when needed (about 1.5–2.5 GB RAM and 0.5–1 core on one VPS).
Reason: an outside monitor survives a dead VPS; a heartbeat catches jobs that silently stop; one light dashboard is enough for one VPS; alerts are read in Slack, one channel per tool, so each kind is easy to tell apart and to mute.

### D-427 — Server hardening and terminal tools
Accepted · 2026-11-27 · R0-14 · owner's choice
- CrowdSec reading nginx logs.
- Cloudflare WAF custom rules and rate limits, `/masuk` first; the Free plan has few rules, so they are spent where attacks land.
- Lynis audit every quarter, results compared with the last run.
- auditd with focused rules: sudo, `/etc`, SSH keys, Docker socket use.
- needrestart and chrony: R3 checks whether Ubuntu 26.04 ships them by default, then configures them.
- Terminal tools from `sigrak-setup.sh`: btop, ncdu, jq, chrony, zram.
AIDE, AppArmor profiles and rootless Docker are not adopted now.
Reason: cheap layers that stop common attacks early and leave a trail when something happens.

### D-428 — Supply chain: Renovate, Trivy, gitleaks, pinned Actions
Accepted · 2026-11-27 · R0-14 · owner's choice · refines D-412
Renovate (not Dependabot) opens the version PRs of D-412. Trivy scans images and dependencies in CI. gitleaks runs in CI and as a local hook. GitHub Actions are pinned to commit SHAs (Renovate updates them). Branch protection is skipped for now: on a private repository it needs a paid GitHub plan; the ruleset settings wait in D-623.
Reason: updates arrive as reviewable PRs, and secrets or known holes stop before they reach `main` or production.

### D-429 — Database: PgBouncer, query insight, tuning; Cloudflare caching
Accepted · 2026-11-27 · R0-14 · owner's choice · refines D-398, D-415
- **PgBouncer** in transaction pooling between the app containers and PostgreSQL. **R1 design constraint:** the RLS tenant context is set with `SET LOCAL` inside each transaction, never per session or connection, because pooled connections are shared.
- **pg_stat_statements** with **PgHero** behind "SIGRAK ops" (D-425).
- PostgreSQL is tuned with pgtune for its share of the VPS (about 4 cores and the RAM left after the app, D-415).
- Cloudflare Cache Rules and Tiered Cache for static assets.
Reason: many replicas keep the connection count small; slow queries are found before teachers notice.

### D-430 — Backups: Backrest, bucket locks, monthly restore drill
Accepted · 2026-11-27 · R0-14 · owner's choice · refines D-404, D-405
- **Backrest** (restic UI) behind "SIGRAK ops".
- **Object Lock or bucket locks** on the backup buckets, with lock periods matched to the restic prune and pgBackRest expiry schedules so that pruning never fails on a locked object.
- **Monthly automated restore drill**; tooling and guide are built in R3. Until the standby VPS exists, the drill restores into a throwaway PostgreSQL container on the same VPS, checks the data, and removes the container. Each drill pings a Better Stack heartbeat (D-426).
Reason: a backup that is never restored is not proven; locked backups survive a leaked key or ransomware.

### D-431 — Mail and integration settings
Accepted · 2026-12-14 · R0-14, RS-101 · owner's choice (2026-11-27; mail from the console, interview 2026-12-14) · refines D-110, follows Fondasi F-005
- Mail goes through Gmail SMTP from an `@gmail.com` address for now; the mailer code is provider-neutral, so a transactional provider is a settings change.
- **Mail from the console:** every mail setting is managed in the staff console through the change flow (D-571): sender address and name, SMTP host, port, user and the SMTP password as an encrypted secret (D-572). `MAIL_*` in `stack.env` stays empty on the servers; a value set there still wins (D-572).
- **General rule:** integrations are configured in the central admin panel, with as little env editing on the server as possible. Core secrets (database, `APP_KEY`, backup keys) stay in env.
- DNS for `sigrak.com` while no mail is sent from the domain: SPF `v=spf1 -all` and DMARC `p=reject`. If Cloudflare Email Routing is turned on, its MX and SPF records must be reconciled with these.
Reason: no cost now, easy change later; nobody can send mail that looks like it comes from `sigrak.com`.

### D-432 — Operations docs in Indonesian
Accepted · 2026-11-27 · R0-14 · owner's choice · follows D-419
`docs/server/` gets three Indonesian guides: an incident runbook ("situs mati", "disk penuh", "database lambat", "kunci bocor"), a routine maintenance schedule (monthly: restore drill, SSH keys and Access groups; quarterly: Lynis; yearly: major versions), and how the status page for schools works. They are also published on the notes site (D-436).
Reason: steps written down before they are needed.

### D-436 — Private notes site `note.sigrak.com`
Accepted · 2026-11-27 · R0-14 · owner's choice · the one exception to "everything on the VPS"
A private site at `note.sigrak.com` (temporarily on `*.workers.dev`) holds the owner's handbook, the `docs/server/` guides, the incident runbook and a new fundamentals handbook for the owner. It is Cloudflare Workers static assets in the Worker `sigrak-note` (the owner created it by hand; the wrangler config uses exactly `name = "sigrak-note"`), deployed by a GitHub Action with wrangler on changes to `main`, using the secrets `CLOUDFLARE_API_TOKEN` (Workers Scripts: Edit) and `CLOUDFLARE_ACCOUNT_ID`. Cloudflare Access must be on for `workers.dev` **and preview URLs** before the first deploy; without it the content is briefly public.
Reason: the runbook must stay readable when the VPS is down.

### D-440 — Kanban: Plane CE, self-hosted and switchable
Accepted · 2026-11-27 · R0-14 · owner's choice · follows D-393 masking, D-439
- Plane CE runs as its own Compose project `sigrak-plane`, capped at about 4 GB, at `plane.sigrak.com` behind "SIGRAK ops" (D-425), and is backed up.
- It must be possible to switch it off completely (`docker compose down`, nothing left running, data kept or exported); the owner tries it first.
- Integration: SIGRAK has no public API and gets none. A SIGRAK worker calls the Plane API with masked text: role, district and a link to the admin record. Plane webhooks go to one signed endpoint on the internal network only, which updates the status in SIGRAK and notifies the reporter (D-439).
- Columns: Masuk → Ditelaah → Akar masalah → Antre prioritas → Dirancang → Dibangun → Uji coba → Rilis → Dievaluasi.
Reason: the D-439 flow needs a board; self-hosting keeps the data with us and the off switch keeps the trial cheap.

### D-465 — Operations guides: maintenance window, logs, status page, incident levels
Accepted · 2026-11-28 · RS-09 · owner's choice (interview 2026-11-28) · follows D-432
- **Maintenance window:** Saturday 21.00–23.00 WIB, announced on the status page two days ahead.
- **Maintenance log and incident notes:** one "Ops" project in `sigrak-plane` (D-440), one card per maintenance or incident, never with secrets or personal data.
- **Status page:** outage texts link only to `/bantuan`; no email subscription on the status page.
- **Incident levels:** the proposed levels become the rule: Berat at once at any hour; Sedang within 1 hour during school days and hours; Ringan the next working day.
- The list of Better Stack accounts allowed to post reports is kept by the owner outside the repository (no names or emails here).
Reason: owner's choices for the RS-09 placeholders.

### D-467 — R0-08 load results: AI concurrency, starting sizes, measuring again
Accepted · 2026-11-28 · R0-08 · owner's choice (interview 2026-11-28) · refines D-415, D-451, D-463
- `worker-ai` concurrency is a per-environment setting, starting at 50 jobs per process with two processes (restarts never stop all AI work), plus an alert when jobs wait too long in the queue.
- The sizing proposals in `docs/drafts/r0-gate.md` §6 (`UV_THREADPOOL_SIZE` 4 for web, heap limits, replicas per role) are the starting values for R3.
- Load is measured again on the VPS behind nginx and the tunnel in R3. The R1 measure (first real content page with row-level security) gave about 1,350 active teachers per web process, with no change to D-415.
Reason: the spike met every target except AI queue wait, which is a setting.

### D-479 — Schools behind one public IP
Accepted · 2026-11-28 · owner's choice · refines D-183, Fondasi web-baseline §1; applies D-417, D-427
A computer lab of 40–300 pupils usually reaches the internet through one public IP (school NAT), so:
- The app reads the real client IP: nginx takes it from `CF-Connecting-IP` and the app trusts only the nginx hop (`trustProxy`); without this every user would share one IP.
- Failed sign-ins are counted per account and IP (D-183). Limits keyed on IP alone are flood brakes sized for 300 people at once (for example 600 sign-ins per minute per IP); the exam site keys its limits on the exam session, not the IP.
- Cloudflare rate-limit and WAF rules, nginx `limit_req`/`limit_conn` and CrowdSec are tuned so a school's shared IP is never blocked for normal use; sessions are never bound to an IP.
- A k6 check signs in 300 pupils from one IP within a minute without errors.
Reason: a whole lab signing in at the start of a lesson or exam must not be mistaken for an attack.

### D-483 — Deploys are manual
Accepted · 2026-11-28 · R3-00 · owner's choice (interview 2026-11-28) · refines D-417, D-415 · staging first eased by D-692 for now
CI builds the image on every merge to `main`, scans it (Trivy) and pushes it to GHCR, and nothing more. The owner deploys staging and production by hand on the server with `deploy/server/deploy.sh <env> <tag>` (backup → migrate → rolling update); production runs an image that already ran on staging. No CI service token reaches the servers.
Reason: owner's choice; the fewest credentials outside the servers.

### D-484 — Object storage: IDCloudHost for production, R2 for non-personal files, B2 for staging
Accepted · 2026-11-28 · R3-00 · owner's choice (interview 2026-11-28) · refines D-430
- **IDCloudHost Object Storage (Indonesia) is the main production store:** encrypted backups (pgBackRest base and WAL, restic) and files that carry pupils' personal data (evidence, imports, exports with names), which no longer live on the VPS disk. Data stays in Indonesia.
- **Cloudflare R2:** non-personal files only (public Kabar images and other public or generated assets without personal data), and the monthly encrypted second copy of the production backups (alongside the owner's own disk).
- **Staging:** Backblaze B2 for its files and backups; R2 stays a possible alternative. The code is S3-neutral; the provider is only `stack.env`.
- Bucket locks follow D-430 where the provider supports them; the R3-05 guide records what IDCloudHost offers.
Reason: personal data stays in Indonesia on a local provider; a second provider protects against losing one account.

### D-485 — First server trial on the production VPS
Accepted · 2026-11-28 · R3-00 · owner's choice (interview 2026-11-28)
The first run of the setup flow and the stack is on the production VPS, which has no users yet; the owner runs the guide and pastes the `check.sh`/`check-app` output into a session. The standby VPS follows later with the same flow; until it exists the monthly restore drill uses a temporary PostgreSQL container on the production VPS (D-430).
Reason: the production VPS is still empty, so a trial there carries no risk to users.

### D-487 — R3 wave 1 answers: CrowdSec to Cloudflare, staging domain, GlitchTip access, Renovate commits
Accepted · 2026-11-29 · R3 · owner's choice (interview 2026-11-29) · refines D-427, D-425, D-428, D-148
- **CrowdSec to Cloudflare (D-427):** no official bouncer. CrowdSec runs as a pinned container; a small timer script copies its bans into one Cloudflare IP list (`sigrak_blokir`), and one WAF custom rule answers that list with a Managed Challenge. The list's name and its item comments never name CrowdSec: Cloudflare allows lists managed by CrowdSec one bulk update a day (HTTP 429, code 10040), and our list needs one whenever the bans change. After a 429 the script waits before it tries again (RS-143). The classic bouncer calls a retired Cloudflare API and the Workers bouncer runs on every request, beyond the free plan.
- **Staging hostnames:** staging gets its own domain (`app.`, `admin.`, `ujian.` under a separate staging domain the owner registers in Cloudflare), so the app's host scheme stays unchanged.
- **GlitchTip (D-425):** stays in the owner-only "SIGRAK ops" Access application; the owner forwards errors to developers when needed.
- **Renovate (D-428, D-148):** Renovate commits under the owner's GitHub no-reply address, which `commit-policy` accepts; the owner-only author rule stays.
Reason: owner's answers to the questions in the R3-02, R3-06 and R3-07 Results.

### D-496 — New production VPS spec, public IPv4 with SSH only through the Tunnel, server benchmark
Accepted · 2026-11-30 · RS-29 · owner's choice (interview 2026-11-30)
- **Spec (as sold):** 8 cores AMD EPYC (third generation, "v3"), 24 GB RAM, 300 GB SSD, 10 Gbps port, one public IPv4. The real values are verified on the server before R3-10 with the benchmark below, and the report is pasted into a session.
- **Public IPv4:** SIGRAK still enters only through Cloudflare Tunnel; nothing listens publicly. Port 22 is closed in the host firewall once SSH through Cloudflare Access is proven; the provider's VNC console is the emergency way in. `setup.sh` gets an option to close SSH from outside.
- **Benchmark (`deploy/server/bench.sh`):** read-only towards the system and the apps; installs fio, sysbench, stress-ng, iperf3 and similar tools temporarily and removes them at the end; full run of about 20–30 minutes (8 GB disk test file, deleted afterwards). Measures CPU model, cores/threads and steal time against the spec, RAM size and bandwidth, single- and multi-core speed, disk sequential and random 4k/8k/64k read and write with IOPS and latency, and network to servers in Indonesia, to Cloudflare and GitHub Container Registry, and to Singapore. The report carries no IP addresses, hostnames or secrets.
Reason: the owner changed the VPS; the numbers decide the next sizing and the R3-10 trial.

### D-497 — Balloon blocked during the trial; staging on its own VPS at sigrak.web.id
Accepted · 2026-12-14 · RS-29, RS-42 · owner's choice (2026-11-30; balloon kept, interview 2026-12-14)
- **Balloon:** the guest refuses memory ballooning (`virtio_balloon` blocked by `sigrak-setup.sh` through the kernel command line); the owner keeps it blocked. Reversible with `BLOCK_BALLOON=0`.
- **Domains:** production `sigrak.com`; staging `sigrak.web.id` (bought by the owner).
- **Staging server:** staging runs on its own VPS, not as a second stack on the production VPS. `sigrak-setup.sh` prepares one environment per server.
- **Staging data:** staging holds only synthetic sample data that looks like a busy SIGRAK (many schools, roles and records across every feature), so no real data is ever copied to staging.
Reason: owner's choices; a separate staging server keeps trials away from production resources.

### D-508 — Memory budget for sigrak-1; sigrak-ops watches production only; no sigrak-ops on the staging VPS
Accepted · 2026-11-30 · RS-39 · sizing within the task, accepted by the owner (2026-12-01) with the staging VPS spec and staging errors in logs only · follows D-496 and D-497; narrows D-403/D-426 ("sigrak-ops on every VPS") to the production servers
- **Budget:** on `sigrak-1` (24 GB, about 23 GiB visible) the memory limits of production, `sigrak-ops` and CrowdSec add up to at most 21 GiB (now 20.3 GiB: production 16.2, `sigrak-ops` 3.6, CrowdSec 0.5); the rest is for the OS, Docker and page cache. Production services get memory reservations (5.1 GiB in all), `sigrak-ops` none, so the kernel takes memory from monitoring first. `deploy/test/rehearsal.sh budget` checks the sum and that every reservation is below its limit; table in `docs/server/compose-and-processes.md` ("Memori").
- **PostgreSQL:** 6 GB limit, and `production.conf` is pgtune "Web application" for that share (6 GB, 4 cores, SSD, 100 connections: `shared_buffers` 1.5 GB, `effective_cache_size` 4.5 GB), because page cache counts against the container's limit. The limit and the file change together. PgBouncer unchanged (60 server connections at most).
- **Ops:** `sigrak-ops` on `sigrak-1` lists production targets only (Netdata, PgHero, Uptime Kuma). The staging VPS runs no `sigrak-ops`: staging's `SENTRY_DSN` stays empty (errors in container logs), `check-app` is its health check and skips GlitchTip there. Monitoring on the staging VPS later is a new decision.
- **Staging:** the staging VPS is 8 vCPU / 8 GB (owner, 2026-12-01). `compose.staging.yaml` keeps limits of about 5.3 GiB with PostgreSQL 1.5 GB on 4 cores (`staging.conf`); `check-app` expects 8 GB RAM on a staging server. Staging errors stay in the container logs only (owner, 2026-12-01): no GlitchTip route and no monitoring stack on staging.
- The numbers are checked again with the R3-10 load test and a few weeks of Netdata data.
Reason: the old limits were made for 12 vCPU / 32 GB with staging beside production; on 24 GB their sum with `sigrak-ops` passed the RAM.

### D-511 — Server base layer without SPMB names
Accepted · 2026-12-01 · RS-40 · owner's choice (2026-12-01) · refines D-490
- The base layer (`deploy/server/base/setup.sh`, `check.sh`) names its config files `*sigrak-base*`: `/etc/apt/apt.conf.d/52sigrak-base-unattended-upgrades`, `/etc/sysctl.d/60-sigrak-base.conf`, `/etc/systemd/journald.conf.d/60-sigrak-base.conf`, `/etc/ssh/sshd_config.d/00-sigrak-base.conf`. The `-base` part keeps them apart from layer B's `*-sigrak*` files written by `sigrak-setup.sh`.
- `check.sh` reads `APPS_ROOT` only (the `SPMB_ROOT` alias is gone); comments cite F-002 instead of SPMB's decision numbers.
- No server carries the old names: SIGRAK runs only on the new `sigrak-1`, prepared after this change, so nothing migrates old files.
Reason: the names came from the first servers of another app; SIGRAK has its own server now.

### D-512 — Production server: names kept, public IPv4 used like NAT
Accepted · 2026-12-01 · RS-41 · owner's choice (2026-12-01) · refines D-496, D-425
- **Names stay:** the production VPS is `sigrak-1` (`SERVER_NAME`, hostname), reached at `ssh-sigrak-1.sigrak.com` and `konsol-sigrak-1.sigrak.com`. `setup.sh` now defaults Cockpit to `konsol-$SERVER_NAME.$DOMAIN` and prints `ssh-<label>` in its next steps, so `CONSOLE_HOST` need not be given.
- **Public IPv4 takes no inbound traffic:** the server is treated like one behind NAT. Its public IPv4 stays for outgoing connections only (GitHub and ghcr.io have no IPv6, so removing it would break deploys); every app, admin and SSH path goes through Cloudflare Tunnel. Closing SSH from outside (`CLOSE_SSH=1`) is required once SSH through the tunnel is proven, not optional; the provider's VNC console stays the emergency way in. A Cloudflare-proxied public origin was weighed and not chosen: it opens port 443 for about 1 ms and half a core of savings.
- The server runs on `Asia/Jakarta` (`setup.sh`).
Reason: owner's answers after the server benchmark; the tunnel-only design of D-496 is kept with no exception for SSH.

### D-513 — IDCloudHost Object Storage: COMPLIANCE lock, checksums only when required
Accepted · 2026-12-02 · R3-10 · owner's test on `sigrak-1` (2026-12-02) · refines D-430, D-484
- **Tested on IDCloudHost** (owner, from `sigrak-1`): Object Lock and versioning work, but only on a bucket created through the API with `--object-lock-enabled-for-bucket`; a bucket made in the panel cannot get a lock later. Lifecycle (noncurrent versions after 31 days) works. Region `us-east-1` is accepted.
- **Keys are per account:** the panel's Storage access keys have no per-bucket choice, so every key reaches every bucket. Two keys stay separate anyway (`sigrak-1-backup`, `sigrak-1-app`) so each can be revoked alone.
- **COMPLIANCE, not GOVERNANCE, on the production backup bucket:** an account key deleted a GOVERNANCE-locked version with `--bypass-governance-retention`, so GOVERNANCE gives no protection against a leaked key there. The default retention is COMPLIANCE 30 days; prune and expire still work (delete markers), lifecycle removes noncurrent versions after 31 days. Staging on B2 keeps GOVERNANCE: B2 application keys get no `bypassGovernance` unless asked for.
- **Checksums only when required:** since AWS SDK JS v3 (early 2025) and aws-cli 2.23, uploads carry a CRC32 trailer in a chunked body; IDCloudHost's Ceph refuses it (`MissingContentLength`) and wants `Content-MD5` for lifecycle rules. The app's S3 disks set `requestChecksumCalculation` and `responseChecksumValidation` to `WHEN_REQUIRED` (`app/services/storage/storage.ts`), which R2 and B2 accept too. The guide's `aws s3api` commands use aws-cli 2.22.35. pgBackRest and restic use their own S3 clients and are not affected.
Reason: D-430 wants backups to survive a leaked key or a compromised server, and the test showed the GOVERNANCE lock does not do that on IDCloudHost; the checksum default blocked every upload of the app's private disk.

### D-514 — Lynis findings on sigrak-1: what is applied, what is left on purpose
Accepted · 2026-12-02 · R3-10 · team decision from the first audit (index 60, 1 warning, 32 suggestions) · refines D-427
- **Applied by `sigrak-setup.sh`:** `/etc/ssh/sshd_config.d/10-sigrak.conf` (no TCP, agent or X11 forwarding, `LogLevel VERBOSE`, `MaxAuthTries 3`, `ClientAliveInterval 300` with `ClientAliveCountMax 2`), checked with `sshd -t` and reloaded, never restarted; `/etc/modprobe.d/60-sigrak-hardening.conf` stops `dccp`, `sctp`, `rds`, `tipc` and `usb-storage` from loading.
- **Left on purpose** (they come back in every audit; the list with reasons is in `docs/server/jadwal-perawatan.md`): fail2ban (CrowdSec and closed SSH), SSH port and key-only root login, `MaxSessions 2` and `TCPKeepAlive no` (Bitvise opens terminal and SFTP on one connection), a GRUB password (it would block the VNC emergency path), password ageing and strength rules (key-only logins), separate partitions, extra apt helper packages, process accounting, a file-integrity tool and a malware scanner (auditd and Trivy cover the need), remote logging until `sigrak-ops`, and legal banners.
- **Followed up at every audit:** warnings (the first one was PKGS-7392, vulnerable packages: `apt upgrade` at a quiet hour), KRNL-6000 and FILE-7524.
Reason: the server takes no inbound traffic and SSH only comes through the tunnel (D-496, D-512), so many generic suggestions add nothing; writing the choices down keeps later audits short.

### D-567 — Settings per environment, moved as a package
Accepted · 2026-12-13 · RS-71 · owner's choice (interview) · extends D-431
Staging and production keep their own settings. Settings tried on staging can be exported as a package and imported into production, through the change summary and Pemilik's approval (D-560, D-561); secrets never travel in the package. A coloured bar marks the staging console.
Reason: changes are tried safely before they reach schools.

### D-575 — Setting packages, the old settings tables and the theme in the page
Accepted · 2026-12-14 · RS-73 part f · owner confirmed the default · fills gaps in D-567, D-574, `docs/drafts/configuration-model.md` §5, §12
- **What travels:** a package holds settings only (national-level, Wilayah and school values with their lock); switches, texts, templates and powers join when RS-74…RS-76 build them. Person-level values, any entry that holds a secret and any entry with an env name (server-specific, such as mail and storage) never travel. Scopes travel as stable codes: the Kemendagri region code and the school's NPSN.
- **Export:** Pemilik or staff with `config_packages.export` choose the stored values to send, within their power's area; refused on production. Only Pemilik and Admin hold the power today; when RS-74 gives it to other roles, export also checks each entry's own view power. The file is JSON signed with HMAC-SHA256 under `CONFIG_PACKAGE_KEY`, an env value set to the same random value (at least 32 characters) on staging and production; without it, export and import are refused with a plain message.
- **Import:** Pemilik or staff with `config_packages.import` upload the file (at most 1 MB, 500 items); a changed file or another key is refused as a whole. Unknown keys, keys no longer allowed to travel, values that fail their type or rules, and scopes not found are listed and skipped, never guessed, and so are values equal to production's (no change). Entries the importer has no right to change (owner-only, outside their power or area) are skipped as such, not as "cannot travel"; Pemilik can import them. A value under a level that production locks now is skipped too, even if the same package would lift the lock: import the higher level first. The import record keeps only the items that may travel; the rest are listed by key. Ringkasan perubahan shows when and on which server the package was made, so Pemilik sees an old package before approving; there is no age limit. The rest becomes one usulan (`origin = package`) through Ringkasan perubahan that always needs Pemilik's approval with a fresh 2FA code, whatever `approvals.staff_changes_need_owner` says. Both directions are kept in `setting_packages` and the staff audit log (subject `package`).
- **Old tables:** `app_settings`, `user_settings`, `integration_settings` and `ai_purpose_models` stay read-only for one release; RS-79 drops them in the first release after the one that ships RS-73 is live on production, after a check that every row was copied. Their unused models go now.
- **Theme in the page:** the server page writes only the `theme.tokens` values that differ from the code default (the default theme stays exactly `tokens.css`), and sets the person's theme class (`light`, `dark`, none for "device") on `<html>` before the page draws. `radius` takes only a plain length (a number with `rem` or `px`).
Reason: each needs a safe rule so part f can ship; the owner can change any of them later.

### D-652 — Failover to the standby after 15 minutes
Accepted · 2026-12-14 · RS-09, RS-101 · owner's choice (interview 2026-12-14) · follows D-465
When `sigrak-1` is down, the incident runbook waits 15 minutes before moving to the standby `sigrak-2` (`docs/server/runbook-insiden.md`).
Reason: long enough for a short outage to recover on its own, short enough for schools in session.

### D-653 — Secret scanning and CSP reports adopted
Accepted · 2026-12-14 · R3, RS-101 · owner's choice (interview 2026-12-14) · from `docs/server/rekomendasi-tambahan.md`
- **Secret scanning:** GitHub secret scanning with push protection is on for `arumiforge/sigrak`; the owner turns it on in the repository settings.
- **CSP reports:** the app's Content-Security-Policy sends violation reports to GlitchTip, added by the developer once the `sigrak-ops` stack runs on `sigrak-1`.
The other proposals in that file stay open until the owner decides.
Reason: both are free and catch leaked keys and broken or injected scripts early.

### D-668 — Which integration settings stay per server
Accepted · 2026-12-15 · RS-106 · owner's choice (interview) · fills a gap in D-575, D-431
- **Per server, never in a setting package:** the mail settings (SMTP host, port, encryption, username, password, sender address and name), the public bucket settings and the Turnstile site key. Each server fills them in its own console (`serverSpecific` in the registry).
- **Travel in packages:** the Turnstile on/off switch, and the chatbot base URL and model, so what was tried on staging reaches production in one import.
- Secrets (the SMTP password, bucket keys, the Turnstile secret key, chatbot keys) never travel, as D-575 already says.
Reason: the Turnstile site key is bound to a domain and staging uses another domain than production; the chatbot provider and model are the same choice on both servers, while their keys stay per server.

### D-671 — Other apps on SIGRAK's servers and in `sigrak-ops`
Accepted · 2026-12-17 · RS-114 · owner's choice (conversation and interview 2026-12-17) · next to D-508
- **Where:** another Arumi Studios app (for now a Laravel app: Octane with FrankenPHP, PostgreSQL, Redis) may run on `sigrak-1` beside SIGRAK, or on its own VPS. It follows the app contract (`docs/fondasi/app-contract.md`): its own folder, port, compose project, database, Redis and backups, image built in CI and pulled from GHCR. On `sigrak-1` it sits outside the D-508 memory budget; the owner accepts that it competes with SIGRAK for CPU and RAM and moves it to its own VPS when Netdata shows the need.
- **SIGRAK first:** under CPU contention each of SIGRAK's user-facing production containers gets four times the CPU weight of one container without a setting: `cpu_shares: 5793`, which cgroup v2 with runc 1.3.2 or newer turns into `cpu.weight` about 400 against 100; SIGRAK's background services get twice (D-674). Set in SIGRAK's own compose files, so it does not depend on the other app's settings. CrowdSec gets the user-facing weight too (keeping its 1-CPU limit). The host's `cloudflared` service, on SIGRAK's request path, and the Cloudflare ban-sync unit get the same weight through systemd drop-ins (`CPUWeight=400`), so tunnel traffic and bans keep up during a flood. `sigrak-ops` and other apps keep the default. The weight is no cap: idle cores are free for every app (CPU limits per D-674). Other apps keep memory limits.
- **Shared ops panels:** `sigrak-ops` (GlitchTip, Uptime Kuma, Netdata) serves other apps too, kept apart per app: own GlitchTip projects and alert rules, own Uptime Kuma group. Each app gets its own GlitchTip organization, so its people never see SIGRAK's events. Another app never joins any `sigrak-*` network or another container's network namespace (`network_mode: container:`), never mounts SIGRAK's volumes (`sigrak-*`), `volumes_from` a SIGRAK container or bind-mounts anything under `/opt/apps/sigrak`, and never uses the host network, PID, IPC or user namespace, privileged mode, added capabilities, host devices, unconfined seccomp or AppArmor, or the Docker socket. Its error events follow the same personal-data cleaning as SIGRAK's (D-403) before it gets a DSN. On the same server it reaches GlitchTip through an internal network of its own, `<app>-ops-ingest`, that only it and `glitchtip-ingest` join: a small nginx proxy in `sigrak-ops` that passes only `POST /api/<id>/envelope/` and `/store/` to GlitchTip and sets the client address itself, so the app never reaches GlitchTip's login, API or other panels. The proxy reaches GlitchTip web only over the internal network `sigrak-ops_upstream` (172.31.249.0/29, GlitchTip web fixed at `.2`, other members from `.4/30`), by address and not by name, so no app can take over the name with an alias of its own. The apps are listed on the server (not in SIGRAK's files): `deploy/ops/networks.sh --apps` makes each listed app's network and a server-side override adds it to `glitchtip-ingest`, so a new app needs no SIGRAK release. `networks.sh` reports, without changing anything, any container on an app network other than that app and `glitchtip-ingest`, and any container on `sigrak-ops-ingest`, `sigrak-ops-probe` or `sigrak-ops_upstream` that is not SIGRAK's.
- **Ingest limit:** the `glitchtip-ingest` proxy limits each sending container to 10 requests per second per GlitchTip project with a burst of 50 and answers 429 above it, so an app in an error loop loses its own events instead of slowing SIGRAK's error intake or filling the disk.
- **Not shared:** PgHero and Backrest stay SIGRAK's only; other apps keep their own backups and buckets.
- **Remote apps:** an app on another server sends to GlitchTip's public hostname through an Access bypass on that project's ingest paths only. The bypass is added, with a Cloudflare rate-limit rule on those paths, when the first such app exists; until then the guide (`docs/server/aplikasi-lain.md`) holds the steps and nothing is open.
Reason: one server and one set of panels is cheaper for small apps, but SIGRAK must stay first and stay unreachable from the other app.

### D-674 — Users first, background work later
Accepted · 2026-12-17 · RS-114 · owner's choice (conversation and interview 2026-12-17) · refines D-671; memory stays D-508
- **Principle:** what users wait for is served first; background work may take longer as long as it finishes. It holds for SIGRAK and is the advice in the guides for other apps (`docs/server/aplikasi-lain.md`).
- **SIGRAK's user-facing services** (web, exam, nginx, PostgreSQL, PgBouncer, Redis, Redis cache): no CPU limit, CPU weight four times a container without a setting (`cpu_shares: 5793`, D-671). Memory limits stay (D-508).
- **SIGRAK's background services** (worker-default, worker-exports, worker-ai, scheduler): keep their CPU limits and get twice the weight of a container without a setting (`cpu_shares: 2450`, `cpu.weight` 200), so they yield to users but still come before other apps. `migrate`, a one-off during a deploy, keeps the user-facing weight.
- **So "later" never becomes "never":** jobs with a deadline (reminders, notifications, exam processing) run on a queue apart from bulk work; the wait in each queue is watched with an alert; every job has a timeout and retries. RS-118 checks this in the code and fills the gaps, and reviews the numbers after the R3-10 load test.
Reason: on an 8-vCPU server, CPU limits on user-facing services leave idle cores unused, while batch work may wait without users noticing.

### D-680 — No Cloudflare rate limit for sign-in on the Free plan
Accepted · 2026-12-18 · RS-128 · owner's choice (interview 2026-12-18) · refines D-427, D-479, D-482
- **No rate limiting rule for `/masuk`** while the zone is on the Free plan. There a rate limiting rule can only Block (for 10 seconds) and can match only the fields Path and Verified Bot, so it cannot keep to POST on `app.` and `admin.`: a `/masuk` rule would also count page loads and the exam site `ujian.`, and would block a whole school lab behind one IP (D-479).
- **Sign-in is protected by:** the app's own limits (600 per minute per IP, 900 per exam session, admin settings, D-482), nginx `limit_req`/`limit_conn`, and CrowdSec with its WAF custom rule `CrowdSec` (Managed Challenge, which custom rules allow on Free, D-427). The four WAF custom rules stay as they are.
- **The one rate limiting slot stays free** for the GlitchTip ingest paths of a remote app (D-671): those paths are unique, so a path-only Block rule fits there.
- **On Pro or higher** the original rule comes back: POST `/masuk` on `app.` and `admin.`, per IP, 120 per 10 seconds, Managed Challenge.
Reason: on the Free plan the only rule possible would hard-block schools and exams, which D-479 and D-482 forbid; the app already answers first with a friendly message.

### D-681 — Docker address pools clear of SIGRAK's fixed subnets
Accepted · 2026-12-19 · RS-116 · owner's choice (interview 2026-12-19, ranges checked against `sigrak-1`'s networks and routes) · refines D-671
- **Pool:** `deploy/server/base/setup.sh` sets `"default-address-pools": [{"base": "172.24.0.0/14", "size": 24}]` in `/etc/docker/daemon.json` on every server (`sigrak-1`, `sigrak-2`, staging, new ones): 1,024 networks of 254 addresses for every network created without a fixed subnet, SIGRAK's own and other apps'. It stays inside Docker's usual private block 172.16.0.0/12, so rules that allow that block (nginx `SIGRAK_STATUS_ALLOW`) still match, and keeps clear of SIGRAK's fixed subnets 172.31.230–253.0/24, of Docker's earlier default ranges still in use (172.17–22.0.0/16) and of 10.201.0.0/24, which another app on `sigrak-1` fixes.
- **Merge, not replace:** setup.sh merges the key into an existing `daemon.json`; every other key (live-restore, log settings, keys another app set) stays, an existing `default-address-pools` is replaced by SIGRAK's value, invalid JSON is left alone with a warning, and the old file is backed up before any change.
- **Restart only on request:** the pools take effect only after a Docker restart. When the file changed and containers run, setup.sh restarts Docker only with `RESTART_DOCKER=1`; without it, it writes the file and prints that a restart is still needed and the command for it. With no container running it restarts as before. live-restore keeps containers running through the restart, but connections may drop for a few seconds, so `check-app` runs afterwards.
- **`sigrak-1`:** the owner runs setup.sh now without the flag, then restarts Docker in the next maintenance window (`docs/server/jadwal-perawatan.md` hours) and runs `check-app`.
- **Existing networks** keep their range until they are recreated. `check.sh` shows the pools and flags a missing or overlapping pool and any network that is not one of SIGRAK's fixed subnets but covers part of 172.31.230–253.0/24; the guide tells the app's owner to recreate such a network (`docker compose down`, then `up`). Nothing recreates another app's network automatically.
Reason: Docker's default pools hand out 172.17–31.0.0/16 in order; on `sigrak-1` 172.17–22 are taken, so about nine more networks would reach 172.31.0.0/16 and a SIGRAK deploy that recreates a fixed-subnet network would then fail with an overlapping pool.

### D-689 — BlueOak-1.0.0 is an allowed licence
Accepted · 2026-12-19 · RS-91 · owner's choice (interview 2026-12-19) · refines Fondasi F-009
Dependencies under BlueOak-1.0.0 are allowed without asking, like MIT, BSD, Apache-2.0 and ISC (`THIRD_PARTY_NOTICES.md`). GPL, AGPL and commercial licences still need the owner first.
Reason: BlueOak-1.0.0 is a permissive licence; common Node packages (`minimatch`, `graceful-fs`) use it.

### D-692 — Until real users, updates may go straight to production
Accepted · 2026-12-24 · RS-140 · owner's choice (conversation) · eases D-415 and D-483 for now
While the staging VPS does not exist and `sigrak-1` has no real users, a merged change may be deployed to production without a staging run. CI, the backup before each deploy and the rolling update stay. The staging-first rule of D-415 and D-483 applies again as soon as the staging VPS runs, and at the latest before the first real school gets access.
Reason: nobody is harmed by a fault on `sigrak-1` today, and waiting for staging would only hold updates back.
