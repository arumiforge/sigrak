# R3-13 — SIGRAK keeps its own copies of what it takes from Fondasi

- **Phase:** R3
- **Status:** in-progress
- **Owner:** r3/r3-13-own-fondasi-copies
- **Depends on:** D-490
- **Can run in parallel with:** —

## Goal

Owner's rule (D-490): Fondasi is where SIGRAK started, but SIGRAK copies what it needs into this repository and keeps its own copies. No server, script, test, agent workflow or document may need the Fondasi repository to work. Fondasi is opened only when a developer asks to check it for updates (`docs/agent/fondasi-check.md`), and anything taken then is copied in as a normal PR.

## Read first

- `CLAUDE.md` (Fondasi section), `docs/agent/CONTEXT.md`, D-401, D-408, D-421, D-490 in `docs/agent/DECISIONS.md`
- `docs/agent/fondasi-check.md`, `docs/drafts/fondasi-uptake.md`, `docs/fondasi-audit.md`
- Fondasi read-only clone at `/home/user/arumiforge/fondasi` (commit `fe88569`): `server/`, `.claude/skills/`, `docs/`, `LICENSE`

## Work

1. **Server layer A as SIGRAK's own scripts.** Copy Fondasi `server/setup.sh`, `server/check.sh` and `server/templates/` into `deploy/server/base/` (keep behaviour; header notes "copied from Fondasi <commit>, SIGRAK's own copy from here on"). Adjust only what SIGRAK needs and record it (Ubuntu 26.04 is the target, D-413: the 24.04-only OS check becomes 26.04-aware). `check-app` and `sigrak-setup.sh` use the local copy. Remove the Fondasi checkout from the server flow: no `/opt/apps/_fondasi`, no `github-fondasi` deploy key; the `check` alias and every guide point to `/opt/apps/sigrak/src/deploy/server/base/check.sh`. `deploy/server/test/check-app.test.sh` runs against the local copy. `bash -n` and `shellcheck` clean; run Fondasi's own offline test pattern against the copy (`APPS_ROOT=<dir> OFFLINE=1`).
2. **Skills as SIGRAK's own.** Copy the skills SIGRAK follows (`fondasi-server`, `fondasi-data`, `fondasi-web`, `fondasi-ui`, `fondasi-feedback`, `fondasi-visual`, `fondasi-ai`, `fondasi-guides`, `bahasa-indonesia-plain`) into `.claude/skills/` under SIGRAK names (for example `sigrak-server`, …; keep `bahasa-indonesia-plain`). Rewrite them to point at SIGRAK paths and SIGRAK decisions, drop instructions about adopting or writing to Fondasi, keep the rules. `fondasi-adopt` and `fondasi-session` are not copied (`sigrak-session` already covers the session).
3. **Reference docs.** Copy the Fondasi docs those skills and SIGRAK's docs rely on into `docs/fondasi/` (English, as received, with a short header naming the source commit): at least `decisions.md` (so `F-…` references resolve), `app-contract.md`, `server-playbook.md`, `settings.md`, `storage.md`, `web-baseline.md`, `ui.md`, `feedback.md`, `visual-assets.md`, `ai-assistant.md`, `guides.md`, `conventions.md`, `data.md`, `school-data.md`, `servers.md` if referenced. Nothing personal: no IPs, emails or tokens (strip if present and note it). Update references in `docs/`, `deploy/`, `ai/` and code comments that point to Fondasi paths so they point to the copies (comments may still say a rule came from Fondasi `F-…`).
4. **Agent rules.** Rewrite the Fondasi section of `CLAUDE.md` (keep it short): SIGRAK follows its own copies in `docs/fondasi/` and `.claude/skills/`; Fondasi is never attached for normal work; checking it for updates only on request with `fondasi-check.md` (update that file to compare Fondasi against the copies and to bring changes in as copies). Update `sigrak-session` and `AGENTS.md` lines that say to read Fondasi. Update `docs/drafts/fondasi-uptake.md` ("Last checked" = `fe88569`, what was copied) and the license note in `THIRD_PARTY_NOTICES.md` if Fondasi material is now in the repository (same owner, proprietary licence).
5. **Guides (Indonesian, EYD V):** `docs/server/server-setup-flow.md`, `README.md`, `runbook-insiden.md`, `jadwal-perawatan.md`, `akun-admin.md`, `terminal-zsh-neovim.md`, `cloudflare-access.md` where they mention the Fondasi checkout or its scripts.

## Done when

- [ ] `grep -rn "_fondasi\|github-fondasi\|arumiforge/fondasi" -- . ':!docs/agent/DECISIONS.md' ':!docs/agent/archive' ':!docs/sources'` shows only `fondasi-check.md`, `fondasi-uptake.md`, `docs/fondasi-audit.md` and copy headers
- [ ] Server scripts and tests pass against the local copies; shellcheck clean
- [ ] lint, typechecks, prettier, `pnpm test`, `node ace build` pass

## Result

Filled in by the agent on finish.
