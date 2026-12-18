# Progress

Active work only (D-544): tasks `in-progress`, `review` or `blocked`, and the next few. Every other open task is in [`BACKLOG.md`](BACKLOG.md). A claim is the task's early PR with its row here; list the open PRs at session start. A PR that finishes a task deletes its row (D-433).

Status values: `todo` · `in-progress` · `blocked` · `review` · `done`. Owner = branch or session label of whoever claimed the task.

## Current phase

**Phase R — total overhaul** (since 2026-11-27, D-388…D-411): SIGRAK is rebuilt on AdonisJS 7 + Inertia React 19 + PostgreSQL 18, with its own copies of the Fondasi material (D-490); feature freeze, the Phase 5 slices are rebuilt as R5 (D-406); scope SD/MI and SMP/MTs, built in parallel with one joint launch (D-520…D-524).

- **Done:** R0, R1 foundation, R2 staff console, most of R3 (`sigrak-1` live since 2026-12-02), UX-01…UX-05, UX-12b, UX-12c; product docs (phases 0–3).
- **Now:** R3-10; the agent operating model (D-540…D-547): the RS-61 data PRs await the owner's merge (RS-58, RS-45, RS-59 and the pilot RS-60 done). No Codex job open (`ai/JOBS.md`, D-517).
- **After:** RS-46 (SMP/MTs data), R4 (new-stack docs with PDFs), the admin panel follow-ups RS-84 and RS-87 (RS-73…RS-77 and RS-88 done, D-566), R5 (Phase 5 slices, starting with the console Validator RS-62 and P5-04 content core).
- Repository `arumiforge/sigrak`, clean history since 2026-11-27 (D-423); PR numbers below #94 in older task files refer to the previous repository. Owner's handbook: `docs/handbook/index.html` (update it with every decision that changes it).

## In progress

| ID | Task | Status | Owner | Depends on | Output |
|---|---|---|---|---|---|
| R3-10 | First server trial on the production VPS (owner, D-485) | in-progress (`sigrak-1` live at S9; ops stack and load test remain; GlitchTip 7 from #116 not tried on `sigrak-1` yet) | igi/vigilant-heisenberg-0zayzd | R3-09 | `tasks/R3-00-*.md` |
| RS-46 | SMP/MTs curriculum data, draft (D-524): CP phase D, structure and JP, TP/ATP in the SIGRAK format, MTs Kemenag subjects; Profil Jenjang `smp.json` and `mts.json`; D-447 pre-check; TKA SMP framework; staff scopes with no level reach SMP/MTs; owner reviews them before SMP/MTs are offered (D-619) | in-progress (part a #147, part b #186, part c #197; part d next, free to claim; parts in the task file, D-620) | — | D-520, D-524, RS-45 | `docs/data/curriculum/`, `docs/data/profiles/`, `docs/data/tka/`, `tasks/RS-46-smp-mts-curriculum-data.md` |
| RS-76 | Editable templates (D-564): message templates (part a), document and PDF templates (part b), AI content templates (part c, after P5-04) | in-progress (parts a and b merged; part c waits for P5-04) | — | RS-73, RS-75 | `tasks/RS-76-editable-templates.md` |
| RS-125 | Staff password link follow-ups: RS-123 review notes; a link-set password ends the account's other sessions (D-678); high tier | in-progress | igi/eloquent-edison-loayvb | RS-123 | `tasks/RS-125-staff-reset-password-follow-ups.md` |
| RS-111 | Trial and calendar defaults from RS-81 (D-651, D-574, D-654); Game kelas trial length on the public pages; medium tier | in-progress | igi/eloquent-edison-loayvb | RS-77, RS-104 | `tasks/RS-111-trial-and-calendar-defaults.md` |
| RS-87 | Console resource follow-ups from RS-77 part c; low tier | in-progress | igi/eloquent-edison-loayvb | RS-77 | `tasks/RS-87-console-resource-follow-ups.md` |
| RS-117 | sigrak-ops always loads the Backrest override; low tier | in-progress | igi/eloquent-edison-loayvb | RS-114 | `tasks/RS-117-ops-backrest-override.md` |
| RS-127 | Short commands in the server zshrc template; low tier | in-progress | igi/eloquent-edison-loayvb | RS-126 | `tasks/RS-127-zshrc-short-commands.md` |
| R3 | Infrastructure per Fondasi and `docs/server/`: compose, nginx, setup scripts, tunnel and Access, backups, monitoring, DR and standby, supply chain, and the 2026-11-27 ops decisions (D-403…D-432, D-440); proposals still ☐ in `docs/server/rekomendasi-tambahan.md` only after the owner decides | in-progress | r3/r3-00-plan | R2 | split in `tasks/R3-00-infrastructure-plan.md` |

## Review and blocked

| ID | Task | Status | Owner | Depends on | Output |
|---|---|---|---|---|---|
| RS-15 | Agent pre-check of draft data against official sources: CP, taxonomy and regulation registry, regulation extracts, calendars; flag doubtful items with reason and source location (D-447) | review (82 flags, 9 high; `docs/drafts/data-precheck/README.md`) | igi/dazzling-franklin-5i1w8n | — | flag list per data set |

## Next

| ID | Task | Status | Owner | Depends on | Output |
|---|---|---|---|---|---|
| P4-01 | Buku Induk, file-based Dapodik sync and KGB and kepangkatan history in v1 (D-654, replaces D-161; add-on per D-158): finish the design draft, then the R5 build right after RS-91 | todo (unblocked by the owner 2026-12-14, RS-101) | — | RS-91, RS-105 (samples) | `docs/drafts/buku-induk-dapodik.md`, `tasks/P4-01-buku-induk-dapodik.md` |

## Handoff notes

Newest first, at most five, a few lines each; details go in the task file (D-433).

- 2026-12-18 (RS-126, PR #215) — Short commands on `sigrak-1` in the server guides: `deploy`, `latest-tag`, `reset-password <email>`, `reset-2fa <email>`, and how to list and change them (`terminal-zsh-neovim.md`, "Perintah singkat"). **Owner:** add the block to `~/.zshrc` on `sigrak-1`, then `source ~/.zshrc`. Follow-up RS-127 (the server template).
- 2026-12-18 (RS-123, PR #210) — `node ace staff:reset-password --email <email>` issues a new set-password link and mails it, or prints it once when mail fails; refuses unknown and disabled accounts; logged as `staff.link_server` with no staff member (D-677). Guide in Tahap 7 of `panduan-sigrak-1.md` with `staff:reset-2fa`. qa and security passed. Follow-up RS-125: low review notes and an owner decision on ending other sessions after a link-set password.
- 2026-12-18 (RS-119, PR #211) — App image on Debian `node:26.15.1-trixie-slim`, digest pinned (D-412 updated): apt-get steps, GNU wget for the healthcheck, tini at `/usr/bin/tini`. Same Typst fonts and PDFs; 34 MB larger gzip, healthy about 0.6 s sooner. qa passed with notes. **Owner:** deploy on `sigrak-1` (commands in the PR body).
- 2026-12-18 (RS-124, PR #212) — CI: on a PR whose diff holds only `*.md`, the `app` job keeps its name and runs only install and `format:check` (about 1 min instead of 11); anything else and every push to `main` run in full. qa passed with notes.
- 2026-12-18 (RS-122, PR #213) — pnpm: `@napi-rs/nice` kept out with an `overrides` entry (`:optional` → `-`) instead of the deprecated `ignoredOptionalDependencies`; the `@tanstack/react-table` approval notice is three agent skills, left unapproved; new `CpuPool.close()` test. Low tier, CI only.
