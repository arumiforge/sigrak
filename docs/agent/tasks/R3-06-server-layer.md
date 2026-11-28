# R3-06 — Server layer B: setup script, check-app, hardening, CrowdSec

- **Phase:** R3
- **Status:** done
- **Owner:** r3/r3-06-server-layer
- **Depends on:** —
- **Can run in parallel with:** the other wave tasks in `R3-00-infrastructure-plan.md`

## Goal

`deploy/server/sigrak-setup.sh` per D-416 and `docs/server/server-setup-flow.md` B2 (idempotent, after Fondasi `setup.sh`): folders `/opt/apps/sigrak/{production,staging}` with `backups/` (0700), `PORTS` lines (8199, 8198), tmux + `/etc/tmux.conf` with the server label, `TMOUT`, `HISTCONTROL` (D-418, `terminal-safety.md`), tools btop, ncdu, jq, chrony, zram, needrestart, Lynis (quarterly timer), auditd with focused rules (sudo, `/etc`, SSH keys, Docker socket) (D-427), `vm.overcommit_memory=1`, empty pgBackRest/restic config folders, the `sigrak-ops` project folder, `stack.env` per environment only when missing (mode 600, random secrets with `openssl rand -hex 32`, never printed, reminder to copy keys to the password manager), Ubuntu Pro left as a printed manual step (D-424). Check what Ubuntu 26.04 ships by default before installing. CrowdSec (host package or container, decide and record) reading nginx JSON logs from R3-04, the Cloudflare bouncer, scenarios limited to attack patterns, and the existing `deploy/server/sigrak-ip-allowlist-sync.*` installed as a timer (whitelist from the console's school IP list, D-482). `deploy/server/check-app` from Fondasi `server/templates/check-app`: read-only, < 120 s, `[ok]/[--]/[!!]` + `NEXT:`, checks of `server-setup-flow.md` B5.

## Read first

- `CLAUDE.md`, `docs/agent/CONTEXT.md`, `docs/agent/tasks/R3-00-infrastructure-plan.md` (rules for parallel work and shared contracts)
- The decisions named above in `docs/agent/DECISIONS.md` and the guides in `docs/server/` named here
- Fondasi (read-only clone at `/home/user/arumiforge/fondasi`, or `git clone --depth 1 https://github.com/arumiforge/fondasi`): `.claude/skills/fondasi-server/SKILL.md`, `docs/server-playbook.md`, `docs/app-contract.md`, `server/templates/`. Never write to Fondasi.

## Local environment

Tests: `DB_DATABASE=sigrak_test_r306`, a private Redis `redis-server --port 16560 --save '' --appendonly no --daemonize yes` with `REDIS_PORT=16560`, `PORT=3460`. Docker: project names `r3-06-*`, host ports `18600`–`18699`. Stop only what you started, by PID or project name.

## Output

`deploy/server/sigrak-setup.sh`, `deploy/server/check-app`, `deploy/server/files/**`, `deploy/crowdsec/**`, `deploy/server/sigrak-ip-allowlist-sync.*`, `docs/server/server-setup-flow.md`, `docs/server/terminal-safety.md` if it changes

## Done when

- [x] `shellcheck` clean; `sigrak-setup.sh` run twice in an `ubuntu:26.04` container (with a `DRY_RUN`/`NO_SYSTEMD` switch where systemd is missing) changes nothing the second time
- [x] `check-app` runs against a fake layout (`APPS_ROOT=<dir> OFFLINE=1`, as Fondasi tests `check.sh`) and prints sensible lines
- [x] CrowdSec config validated (`cscli` in its container) and a test log line from a whitelisted IP is not banned

## Result

Done 2026-11-28 on branch `r3/r3-06-server-layer`.

**Built**

- `deploy/server/sigrak-setup.sh`: layer B per D-416/D-418/D-424/D-427. Folders `/opt/apps/sigrak/{production,staging}` with `backups/`, `pgbackrest/`, `restic/` (0700), `status/`, `logs/nginx/` (uid 101), `ops/`, `crowdsec/`, the `check-app` link; PORTS lines 8199/8198 (falls back down from the top when taken, written as `APP_PORT`); `stack.env` only when missing (600, `openssl rand -hex 32`, names printed, values never; template `deploy/stack.env.example` when present); tmux + `/etc/tmux.conf` with label/role colour, `TMOUT`/`HISTCONTROL` in `/etc/profile.d/60-sigrak-shell.sh`; btop, ncdu, jq, chrony, systemd-zram-generator (zstd, ≤ 4 GB, priority over the Fondasi swap file), needrestart (list only), Lynis + quarterly timer with comparison (`sigrak-lynis-audit`), auditd focused rules (root commands by logged-in users, `/etc`, SSH keys incl. each account's `~/.ssh`, Docker socket/CLI, the real sudo-rs binary), `vm.overcommit_memory=1`, logrotate for nginx logs; CrowdSec started and both sync timers; Ubuntu Pro printed as a manual step. `DRY_RUN=1`, `NO_SYSTEMD=1` (automatic without systemd), optional `ADMIN_USER` (zsh, Neovim, `~/.zshrc`/`init.lua` only when missing, as `terminal-zsh-neovim.md` promised).
- `deploy/server/check-app` from the Fondasi template: read-only, per-probe timeouts, `[ok]/[--]/[!!]` + deduplicated `NEXT:`, exit 1 only on `[!!]`. Checks: containers healthy per environment (Compose labels, `migrate` ignored), backup < 26 h, WAL waiting < 5 min (oldest `.ready` in `pg_ls_archive_statusdir()`, `archive_mode` required on production), pending migrations (`node ace migration:status`), disk ≥ 25 %, GlitchTip `/_health/` from its PORTS line, restore drill ≤ 35 days, CrowdSec, timers, Cloudflare push, Lynis, Ubuntu Pro.
- `deploy/crowdsec/`: `compose.yaml` (project `sigrak-crowdsec`, `crowdsecurity/crowdsec:v1.8.2` pinned by digest, no published port, online API off), JSON parser `sigrak/nginx-json`, acquisition of the production nginx JSON log, profile (IP only, 1 h first ban, +1 h per repeat, 24 h max), `sigrak-crowdsec-cloudflare-sync` + service/timer, `stack.env.example`, `nginx-log-format.conf` (log contract for R3-04).
- `deploy/server/sigrak-ip-allowlist-sync.*` adapted to the container: whitelist at `/opt/apps/sigrak/crowdsec/whitelists/sigrak-sekolah.yaml`, written in place (single-file bind mount), reload by SIGHUP to the container.
- Guides: `docs/server/server-setup-flow.md` (B rewritten, "Bawaan Ubuntu 26.04", "CrowdSec" with the Cloudflare list, WAF rule and token steps), `docs/server/terminal-safety.md` (colours, files, audit).

**Tests** (all green; containers, volumes and temp dirs removed afterwards)

- `deploy/server/test/sigrak-setup.test.sh`: `ubuntu:26.04`, two runs with `NO_SYSTEMD=1 ADMIN_USER=arumi`: second run `changes: 0` and identical checksums/modes/owners of 100 managed entries, then `DRY_RUN=1` finds 0; secrets 64-hex, never printed, different per environment; template path, `# @generated`, taken-port fallback, standby label (47 checks).
- `deploy/server/test/check-app.test.sh`: fake layouts with `APPS_ROOT=<dir> OFFLINE=1 DOCKER_UP=0`, then real labelled PostgreSQL (archive failing / archive off) and fake `web` containers, then Fondasi `check.sh` showing "App: sigrak" (29 checks, < 2 s per run).
- `deploy/crowdsec/test/run.sh`: `crowdsec -t`, `cscli explain` (parser → `http-logs`), attacker banned for ~1 h, whitelisted IP and IP inside a whitelisted range not banned, a lab of 300 sign-ins / 1,000 requests from one IP not banned, the allowlist sync (in place, reload, idempotent, newly listed IP not banned), the Cloudflare sync against a fake API (only own bans, no private/CGNAT/ULA, IPv6 as /64, no request when unchanged, quiet when not configured) (24 checks).
- `shellcheck`, `bash -n`, `pnpm exec prettier --check .` clean. Lynis wrapper run twice in `ubuntu:26.04` (comparison works).

**Decisions to record (proposals for the integrator)**

1. **CrowdSec runs as a container** (`sigrak-crowdsec`), not the host package: pinned image updated by Renovate (D-412, D-428), no third-party apt repo on 26.04, testable. Hub content (scenarios) still updates at container start.
2. **No official Cloudflare bouncer.** `cs-cloudflare-bouncer` still calls the Firewall Rules/Filters API that Cloudflare retired; the Workers bouncer runs a Worker per request (free plan: 100,000 requests/day, KV 1,000 writes/day). Instead `sigrak-crowdsec-cloudflare-sync` replaces one account IP list (`sigrak_crowdsec`, free plan 1 list/10,000 items) and one WAF custom rule `(ip.src in $sigrak_crowdsec)` → **Managed Challenge** (consistent with D-482). Refines D-427 "Cloudflare bouncer".
3. **CrowdSec online API off**: no community blocklist, no signals; bans only from own logs, no IP leaves the VPS (D-400 spirit). Only `origin crowdsec/cscli` bans are pushed.
4. **Ban profile**: IP scope only (no range bans), 1 h first, +1 h per repeat, 24 h cap; scenarios `nginx-req-limit-exceeded` disabled too (besides the two in `sekolah-satu-ip.md`).
5. **needrestart list-only** (`$nrconf{restart} = 'l'`) so unattended upgrades never restart Docker/containerd.
6. **Ubuntu 26.04 defaults** (checked against the 26.04.1 archive): chrony is the default time daemon (with NTS), needrestart is recommended by `ubuntu-server`, tmux ships with `ubuntu-server`, sudo is sudo-rs; btop, ncdu, Lynis, auditd, zram generator are installed by the script. Answers the D-427 check.

**Hand-offs to other tasks**

- **R3-04 (nginx)**: write the JSON access log of `deploy/crowdsec/nginx-log-format.conf` (field names, all strings) to `/var/log/nginx/sigrak/access.json.log`; keep stdout logging if wanted. `sekolah-satu-ip.md` §4 still shows the old host paths (`/etc/crowdsec/postoverflows/...`, `systemctl reload crowdsec`, manual `install` of the timer, `cscli` on the host, `profiles.yaml` edit): please point it at the container (`docker compose -p sigrak-crowdsec … exec crowdsec cscli …`), the new whitelist path, and `sigrak-setup.sh` installing the timers.
- **R3-03 (compose)**: nginx service mounts `${SIGRAK_APPS_DIR:-/opt/apps}/sigrak/<env>/logs/nginx:/var/log/nginx/sigrak`; the published port uses `APP_PORT` from `stack.env`; mark generated secrets in `deploy/stack.env.example` with a `# @generated` line above the key (the fixed list is `APP_KEY DB_PASSWORD DB_APP_PASSWORD POSTGRES_PASSWORD REDIS_PASSWORD REDIS_CACHE_PASSWORD`); `deploy.sh` is referenced by check-app's NEXT lines.
- **R3-05 (backups)**: write an ISO 8601 time to `/opt/apps/sigrak/<env>/status/backup.last-success` after each good backup and to `/opt/apps/sigrak/production/status/restore-drill.last-success` after a drill; use the empty `<env>/pgbackrest/` and `<env>/restic/` folders (0700) for config; check-app's NEXT names `journalctl -u 'sigrak-backup*'` and `docs/server/backup-dan-pemulihan.md`. WAL lag is read from PostgreSQL directly (needs `POSTGRES_USER` superuser or `pg_monitor`).
- **R3-07 (ops, Cloudflare)**: GlitchTip needs a PORTS line whose name contains `glitchtip` and answers `/_health/`; add the `sigrak_crowdsec` IP list + WAF custom rule + "Account Filter Lists: Edit" token to the Cloudflare checklist (steps already in `server-setup-flow.md`); ops `stack.env` keys stay R3-07's (only the folder `/opt/apps/sigrak/ops` is made).
- **terminal-zsh-neovim.md** (no owner in R3): its "Otomatis di R3" section can now say `ADMIN_USER=<nama>` does it.
- **Fondasi gaps** (for `docs/drafts/fondasi-uptake.md`, owner's work, D-421): `setup.sh`/`check.sh` still expect 24.04; Fondasi installs restic and htop already.

**Not verified here**: a run under real systemd (timers, `augenrules --load`, zram start, `sysctl -p`) and against the real Cloudflare API; both belong to the standby trial (R3-10).
