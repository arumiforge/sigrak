# R3-06 — Server layer B: setup script, check-app, hardening, CrowdSec

- **Phase:** R3
- **Status:** todo
- **Owner:** —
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

- [ ] `shellcheck` clean; `sigrak-setup.sh` run twice in an `ubuntu:26.04` container (with a `DRY_RUN`/`NO_SYSTEMD` switch where systemd is missing) changes nothing the second time
- [ ] `check-app` runs against a fake layout (`APPS_ROOT=<dir> OFFLINE=1`, as Fondasi tests `check.sh`) and prints sensible lines
- [ ] CrowdSec config validated (`cscli` in its container) and a test log line from a whitelisted IP is not banned

## Result

Filled in by the agent on finish.
