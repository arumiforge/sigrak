# R3-13 — SIGRAK keeps its own copies of what it takes from Fondasi

- **Phase:** R3
- **Status:** done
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

- [x] `grep -rn "_fondasi\|github-fondasi\|arumiforge/fondasi" -- . ':!docs/agent/DECISIONS.md' ':!docs/agent/archive' ':!docs/sources'` shows only `fondasi-check.md`, `fondasi-uptake.md`, `docs/fondasi-audit.md` and copy headers
- [x] Server scripts and tests pass against the local copies; shellcheck clean
- [x] lint, typechecks, prettier, `pnpm test`, `node ace build` pass

## Result

Done 2026-11-29 on `r3/r3-13-own-fondasi-copies`, from Fondasi `fe88569`, including the owner's clarification (the copies are SIGRAK's own and may be adapted; conflicts with SIGRAK decisions are adapted in the copy and listed; `docs/fondasi/decisions.md` stays as received; `D-…` wins).

**Copied** (index and SIGRAK changes in [`docs/fondasi/README.md`](../../fondasi/README.md)):

| SIGRAK copy | Fondasi source |
|---|---|
| `deploy/server/base/setup.sh`, `check.sh` | `server/setup.sh`, `server/check.sh` |
| `deploy/server/base/templates/check-app`, `app.compose.yaml` | `server/templates/` |
| `.claude/skills/sigrak-{server,data,web,ui,feedback,visual,ai,guides}/SKILL.md` | `.claude/skills/fondasi-*` (rewritten for SIGRAK paths and decisions) |
| `.claude/skills/bahasa-indonesia-plain/SKILL.md` | same (as received, Indonesian, plus an EYD V note, D-471) |
| `docs/fondasi/` 18 docs: `decisions` (as received), `app-contract`, `server-playbook`, `servers`, `settings`, `storage`, `web-baseline`, `ui`, `feedback`, `visual-assets`, `ai-assistant`, `guides`, `conventions`, `assets`, `data`, `school-data`, `school-admin`, `agent-workflow` | `docs/<same name>` |

Not copied: `fondasi-adopt`, `fondasi-session`, data sets (D-401), `tools/`, `templates/`, and Fondasi's adopting/progress/cloud/data-request/audit docs.

**SIGRAK changes in the copies:**
- Scripts: Ubuntu 26.04 is the target (D-413): `check.sh` says `[ok]` only on 26.04; `setup.sh` accepts 24.04 with a note and warns on others; codename fallback `resolute`. Next steps and usage lines point to `/opt/apps/sigrak/src/deploy/server/base/check.sh` and `sigrak-setup.sh`; no Fondasi clone step; doc links to `docs/fondasi/` and `docs/server/`; SPMB decision numbers labelled "SPMB D-…" so they do not read as SIGRAK's. `app.compose.yaml` reformatted by Prettier (YAML values checked identical). Config file names with "spmb" kept so re-runs update in place.
- Docs (each marked **SIGRAK:** in the text, table in the README): storage per D-484, backups D-404/D-430/D-484, rate limits D-479, forward-only migrations D-085, Hugeicons Pro D-402/D-434, chatbot modes D-393/D-394/D-443, `admin.` host D-010/D-388, `docs/agent/` layout, storage env names with `PRIVATE_`/`PUBLIC_`, no `fondasi-sync` (D-401), no Fondasi checkout on the server (D-490), `servers.md` inventory lists `sigrak-1`/`sigrak-2` instead of another app's servers. The owner's email address removed from `conventions.md` and `agent-workflow.md` (pointer to `CLAUDE.md`). No IPs or tokens found (only `127.0.0.1` loopback in examples).

**References updated:** `deploy/server/sigrak-setup.sh` (next step runs `base/check.sh`), `check-app`, `files/home/zshrc` (`check` alias), `restore-from-backup.sh`, `ops/networks.sh`, compose/nginx/cloudflare/ops comments; `deploy/server/test/check-app.test.sh` now always runs the local `base/check.sh` (empty layout → S0, OS line, marker, adapter under "App: sigrak", no Fondasi path in the base scripts); `CLAUDE.md` Fondasi section, `sigrak-session`, `CONTEXT.md`, `cloud-environment.md` (Fondasi no longer an environment repository), `fondasi-check.md` (compare against the copies, never overwrite SIGRAK changes, never on the server), `fondasi-uptake.md` (Last checked `fe88569`, copied table, Ubuntu 26.04 item resolved), `THIRD_PARTY_NOTICES.md` (same owner, same licence); guides `server-setup-flow`, `README`, `runbook-insiden`, `jadwal-perawatan`, `akun-admin`, `terminal-zsh-neovim`, `cloudflare-access`, `first-ssh-access`, `pemulihan-darurat`, `compose-and-processes`, `backup-dan-pemulihan`, `bitvise`, `rekomendasi-tambahan`, `sekolah-satu-ip`; code comments in `app/`, `config/`, `start/`, `inertia/`, `tests/` and `ai/` briefs now name `docs/fondasi/<doc>.md`; the "Read first" line of the earlier R3 task files.

**Checks:** eslint, both typechecks, prettier, `shellcheck -x` on every `deploy/**/*.sh`, `check-app` and the copies; `deploy/server/test/check-app.test.sh` 37/37 (with Docker), `sigrak-setup.test.sh` 55/55 (ubuntu:26.04), `base/check.sh` run in an ubuntu:26.04 container (`[ok] Ubuntu 26.04.1 LTS`); `pnpm test` 591/591; `node ace build`. The Done-when grep shows only `fondasi-check.md`, `fondasi-uptake.md`, `fondasi-audit.md` and this task file, plus `docs/fondasi/decisions.md` (as received, per the owner) and the `matches_fondasi` field name in `docs/fondasi/data.md` (a Fondasi manifest field, not a path).

**Proposals and open points:**
- D-490 update (coordinator): the copies may be adapted; `docs/fondasi/decisions.md` as received; `D-…` wins.
- Record as `D-…` exceptions what the copies already adapt without one: storage variable names with `PRIVATE_`/`PUBLIC_` (R3-08 proposal), the `admin.` host and the `docs/agent/` layout (R0-02 proposal).
- Not updated (follow-up): `docs/final/developer-handbook.md` §server lines ("Fondasi `setup.sh`/`check.sh`", R4 rewrites the stack docs and the PDF must be regenerated with it) and the owner's `docs/handbook/index.html` (Fondasi section, "skrip masih untuk 24.04").
- A server set up before D-490 would still have a Fondasi checkout and deploy key; none exists yet (first trial is R3-10), so no cleanup step was added.
