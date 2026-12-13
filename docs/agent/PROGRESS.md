# Progress

Active work only (D-544): tasks `in-progress`, `review` or `blocked`, and the next few. Every other open task is in [`BACKLOG.md`](BACKLOG.md). A claim is the task's early PR with its row here; list the open PRs at session start. A PR that finishes a task deletes its row (D-433).

Status values: `todo` · `in-progress` · `blocked` · `review` · `done`. Owner = branch or session label of whoever claimed the task.

## Current phase

**Phase R — total overhaul** (since 2026-11-27, D-388…D-411): SIGRAK is rebuilt on AdonisJS 7 + Inertia React 19 + PostgreSQL 18, with its own copies of the Fondasi material (D-490); feature freeze, the Phase 5 slices are rebuilt as R5 (D-406); scope SD/MI and SMP/MTs, built in parallel with one joint launch (D-520…D-524).

- **Done:** R0, R1 foundation, R2 staff console, most of R3 (`sigrak-1` live since 2026-12-02), UX-01…UX-05, UX-12b, UX-12c; product docs (phases 0–3).
- **Now:** R3-10; the agent operating model (D-540…D-547): RS-61, then RS-59 and the pilots RS-60 and RS-45 (RS-58 done). No Codex job open (`ai/JOBS.md`, D-517).
- **After:** RS-46 (SMP/MTs data), R4 (new-stack docs with PDFs), the configuration system and admin panel RS-73…RS-77 (D-566, before R5), R5 (Phase 5 slices, starting with the console Validator RS-62 and P5-04 content core).
- Repository `arumiforge/sigrak`, clean history since 2026-11-27 (D-423); PR numbers below #94 in older task files refer to the previous repository. Owner's handbook: `docs/handbook/index.html` (update it with every decision that changes it).

## In progress

| ID | Task | Status | Owner | Depends on | Output |
|---|---|---|---|---|---|
| R3-10 | First server trial on the production VPS (owner, D-485) | in-progress (`sigrak-1` live at S9; ops stack and load test remain; GlitchTip 7 from #116 not tried on `sigrak-1` yet) | igi/vigilant-heisenberg-0zayzd | R3-09 | `tasks/R3-00-*.md` |
| R3 | Infrastructure per Fondasi and `docs/server/`: compose, nginx, setup scripts, tunnel and Access, backups, monitoring, DR and standby, supply chain, and the 2026-11-27 ops decisions (D-403…D-432, D-440); proposals still ☐ in `docs/server/rekomendasi-tambahan.md` only after the owner decides | in-progress | r3/r3-00-plan | R2 | split in `tasks/R3-00-infrastructure-plan.md` |
| RS-90 | Attendance design draft from the Spensada pack (D-600…D-614): data model with dated enrolments, partitioned scans and recount queue (part a), screens per role and the D-557 settings list (part b); medium tier | in-progress (part a) | rs/rs-90-attendance-design | RS-78 | `tasks/RS-90-attendance-design.md` |

## Review and blocked

| ID | Task | Status | Owner | Depends on | Output |
|---|---|---|---|---|---|
| P2-09 | TP and ATP for five SD religion subjects | review | p2/p2-01-verify-religion-cp | P2-01 | `docs/data/curriculum/tp-atp-pendidikan-agama-sd-2026.json` |
| P2-10 | TP and ATP for five MI Kemenag subjects | review | p2/p2-01-verify-religion-cp | P2-02, P2-09 | `docs/data/curriculum/tp-atp-pai-bahasa-arab-mi-2026.json` |
| P4-22 | Data: `docs/data/taxonomy/` seed (facets A–H, codes, strengths, crosswalks) + regulation registry JSON, Tim Validasi review | review (owner now, Tim Validasi later; RS-61, D-547) | p4/p4-22-taxonomy-seed | P4-21 answers | `docs/data/taxonomy/` |
| RS-42 | `setup.sh` sees the tunnel session behind `sudo` and inside tmux; `sigrak-setup.sh` blocks a built-in balloon driver through the kernel command line; IP allowlist sync waits for the first deploy | review | rs/rs-42-tunnel-session-balloon | RS-41 | `deploy/server/base/setup.sh`, `deploy/server/sigrak-setup.sh`, `deploy/server/files/usr/local/sbin/sigrak-host-resources` |
| RS-06 | Marketing site: sitemap, page drafts and legal drafts (`/syarat-penggunaan`, `/kebijakan-privasi`, `/perlindungan-data-murid` under UU PDP; versioned, "berlaku sejak"); lawyer review before launch, offline by the developer (D-435, D-444) | review (owner answered, D-459, D-460; three small items left in its README) | rs/rs-18-layers-r0-08-gate | — | `docs/drafts/marketing-site.md`, legal drafts |
| RS-07 | Plane integration design: masked worker calls, signed internal webhook endpoint, status back to SIGRAK and the reporter, switch-off and export (D-439, D-440) | review (all owner questions answered, D-453…D-455, D-457, D-461) | rs/rs-18-layers-r0-08-gate | — | `docs/drafts/plane-integration.md` |
| RS-09 | Incident runbook, routine maintenance schedule and status-page guide, in Indonesian in `docs/server/` (D-432) | review (owner values filled, D-465; developer placeholders wait for R3) | rs/rs-18-layers-r0-08-gate | — | `docs/server/` |
| RS-15 | Agent pre-check of draft data against official sources: CP, taxonomy and regulation registry, regulation extracts, calendars; flag doubtful items with reason and source location (D-447) | review (82 flags, 9 high; `docs/drafts/data-precheck/README.md`) | igi/dazzling-franklin-5i1w8n | — | flag list per data set |
| RS-16 | Logo brief for Codex in `ai/`: full colour, single colour, negative, 16 px (D-448); both wordmark cases (D-462); round 1 picked: C, lower case (D-515); round 2 requested in isometric (D-516) | review | igi/dazzling-franklin-5i1w8n | — | `ai/` brief |
| RS-55 | Policy scan 2026 (STEM, uncovered Kemendikdasmen/Kemenag policies); owner answered all but Q13 (D-536…D-539) | review | claude/project-thread-e7ss69 | — | `tasks/RS-55-policy-scan-2026.md` |
| P4-01 | Buku Induk and Dapodik sync design | blocked (upcoming, D-161) | main | D-157, D-158 | `docs/drafts/buku-induk-dapodik.md` |

## Next

| ID | Task | Status | Owner | Depends on | Output |
|---|---|---|---|---|---|
| RS-61 | Owner review round (D-547): a short review sheet per item for P2-09, P2-10, P4-22 and the RS-15 flags (one PR per data set; reviewer `Pemilik SIGRAK`, sets to `active`, subjects `curated`), and RS-06, RS-07, RS-09, RS-16, RS-42, RS-55 | todo | — | RS-56 | data sets in `docs/data/`, the task files |
| RS-59 | Enforcement (D-543): permission rules in `.claude/settings.json` (deny push to `main` and force push, ask before writes under `docs/sources/`, role scopes); `.github/pull_request_template.md` with tier, task, decisions, checks, review section and screenshots (RS-50 adds its lines); owner guide for the GitHub ruleset on `main` | todo | — | RS-58 | `.claude/settings.json`, `.github/`, owner guide |
| RS-60 | Feature inventory (D-546), pilot 1 (medium tier), run as a dynamic workflow (RS-56 plan): `docs/agent/feature-inventory.md` with implementation, verification and requirement status per feature; absorbs RS-43 (the handbook's 72 citations of removed IDs, resolved with *Removed IDs* in `DECISIONS.md`, and old-stack wording: VPS-disk storage, 7-day trial, Typst "after the spike"; the handbook links to the inventory) | todo | — | RS-58 | `docs/agent/feature-inventory.md`, `docs/final/developer-handbook.md`, `docs/pdf/src/` |
| RS-45 | Level-neutral schema and code (D-521): `school_levels` reference with `sd`, `mi`, `smp`, `mts`; replace the `IN ('sd','mi')` checks and two-letter `level` columns; `both` → list of levels; grade range, promotion, graduation and phases from the Profil Jenjang; one shared `SchoolLevel` type; no SMP feature; pilot 2 of the agent model, high tier (D-542, RS-56) | todo | — | D-521, RS-58 | migrations, `app/`, `inertia/`, tests |

## Handoff notes

Newest first, at most five, a few lines each; details go in the task file (D-433).

- 2026-12-13 (RS-90 part a, PR #137) — Attendance data model drafted in `docs/drafts/attendance-design.md` §1–10 (dated enrolments, monthly scan partitions with a date window and RLS on leaves, rebuildable `attendance_days`, recount outbox); D-615 records the developer's choices; owner answers rewrote D-601, D-602, D-604, D-606. Part b (screens per role, D-557 settings list) is the next session: see "Next session" in the task file.
- 2026-12-13 (RS-78, PR #133) — Spensada becomes SIGRAK's Kehadiran harian module (gate QR scans), SMPN 1 Dawe first in the Kudus pilot: mapping `docs/drafts/spensada-mapping.md`, ten interview rounds, D-600…D-614 (nine older decisions rewritten in place). Build tasks RS-90…RS-100 after RS-73…RS-77 and RS-45; RS-90 (design draft) first. RS-47 keeps per-lesson attendance only.
- 2026-12-13 (RS-72, PR #135) — `docs/drafts/settings-inventory.md`: 156 settings in the built code and 77 for planned R5 features, each with key, type, default, levels, who and build task; open points as default D-570 for the owner. Doc sync of editable powers, Pemilik's final layer approval, `--env-staging` and console navigation (five PDFs rebuilt). **Next:** RS-73.
- 2026-12-13 (RS-71 part b, PR #134) — Drafts `docs/drafts/configuration-model.md` (registry, four levels, sakelar fitur, usulan and Persetujuan, history, scheduling, packages, roles, texts, templates, data model) and `docs/drafts/admin-panel.md` (shell, service groups, palette, context picker, detail tabs, editor, Persetujuan, logs, school settings, states); open gaps as defaults D-568, D-569 for the owner; doc sync moved to RS-72. **Next:** RS-72.
- 2026-12-13 (RS-71 part a, PR #131) — Owner interview on configuration and the admin panel: almost everything configurable (D-557), four levels (D-558), feature switches (D-559), change safety (D-560), Pemilik approves every staff change with no emergency exception (D-561), school log (D-562), text and term overrides with EYD checks (D-563), templates (D-564), panel structure (D-565), all before R5 (D-566), staging packages (D-567); D-314, D-318, D-338 rewritten (editable powers, Pemilik changes legal floors). **Next:** RS-71 part b, then RS-72…RS-77.
- 2026-12-13 (RS-70, PR #132) — D-550 and D-551 rewritten to the owner's middle line: only direct competitors carry the archive labels (new ones from AN) and lose their links; general teacher tools keep their names everywhere, archive, Konteks and Fondasi copies included. Research digest and IFP PDFs rebuilt; borderline calls listed in the task file.
