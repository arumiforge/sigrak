# Progress

Active work only (D-544): tasks `in-progress`, `review` or `blocked`, and the next few. Every other open task is in [`BACKLOG.md`](BACKLOG.md). A claim is the task's early PR with its row here; list the open PRs at session start. A PR that finishes a task deletes its row (D-433).

Status values: `todo` · `in-progress` · `blocked` · `review` · `done`. Owner = branch or session label of whoever claimed the task.

## Current phase

**Phase R — total overhaul** (since 2026-11-27, D-388…D-411): SIGRAK is rebuilt on AdonisJS 7 + Inertia React 19 + PostgreSQL 18, with its own copies of the Fondasi material (D-490); feature freeze, the Phase 5 slices are rebuilt as R5 (D-406); scope SD/MI and SMP/MTs, built in parallel with one joint launch (D-520…D-524).

- **Done:** R0, R1 foundation, R2 staff console, most of R3 (`sigrak-1` live since 2026-12-02), UX-01…UX-05, UX-12b, UX-12c; product docs (phases 0–3).
- **Now:** R3-10; the agent operating model (D-540…D-547): the RS-61 data PRs await the owner's merge (RS-58, RS-45, RS-59 and the pilot RS-60 done). No Codex job open (`ai/JOBS.md`, D-517).
- **After:** RS-46 (SMP/MTs data), R4 (new-stack docs with PDFs), the configuration system and admin panel RS-73…RS-77 (D-566, before R5), R5 (Phase 5 slices, starting with the console Validator RS-62 and P5-04 content core).
- Repository `arumiforge/sigrak`, clean history since 2026-11-27 (D-423); PR numbers below #94 in older task files refer to the previous repository. Owner's handbook: `docs/handbook/index.html` (update it with every decision that changes it).

## In progress

| ID | Task | Status | Owner | Depends on | Output |
|---|---|---|---|---|---|
| R3-10 | First server trial on the production VPS (owner, D-485) | in-progress (`sigrak-1` live at S9; ops stack and load test remain; GlitchTip 7 from #116 not tried on `sigrak-1` yet) | igi/vigilant-heisenberg-0zayzd | R3-09 | `tasks/R3-00-*.md` |
| RS-46 | SMP/MTs curriculum data, draft (D-524): CP phase D, structure and JP, TP/ATP in the SIGRAK format, MTs Kemenag subjects; Profil Jenjang `smp.json` and `mts.json`; D-447 pre-check; TKA SMP framework; staff scopes with no level reach SMP/MTs; owner reviews them before SMP/MTs are offered (D-619) | in-progress (part a #147, part b #186; part c next, free to claim; parts in the task file, D-620) | — | D-520, D-524, RS-45 | `docs/data/curriculum/`, `docs/data/profiles/`, `docs/data/tka/`, `tasks/RS-46-smp-mts-curriculum-data.md` |
| RS-76 | Editable templates (D-564): message templates (part a), document and PDF templates (part b), AI content templates (part c, after P5-04) | in-progress (parts a and b merged; part c waits for P5-04) | — | RS-73, RS-75 | `tasks/RS-76-editable-templates.md` |
| RS-83 | Console settings editor (admin-panel.md §7, D-588, D-589): `/pengaturan` over every registry entry the person may view, per-level edits in the Wilayah or Sekolah context (Atur untuk konteks ini, Kembalikan ke nilai turunan, locks) through the change flow; texts per Sekolah for terms; high tier | in-progress (part a) | rs/rs-83-console-settings-editor | RS-77 part b | `/pengaturan`, `tasks/RS-83-console-settings-editor.md` |
| RS-77 | Console structure and school settings (D-565): service groups, "Semua layanan", favourites, breadcrumbs, context picker, palette over settings and actions, resource detail tabs, central and per-resource logs, approval inbox for Pemilik; "Pengaturan sekolah" in the app with the same patterns; medium tier | in-progress (parts a and b merged; part c paused on PR #193 until RS-83 merges, owner 2026-12-16; parts in the task file) | rs/rs-77-console-structure | RS-71 part b, RS-73 | `tasks/RS-77-console-structure.md` |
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

- 2026-12-15 (RS-77 part b, PR #192) — Console context picker (Nasional/Wilayah/Sekolah, scope-checked, last five per person), settings, switches, texts and templates follow the context (read-only outside Nasional; per-level edits in RS-83), palette groups Pengaturan, Tindakan, Wilayah and Usulan perubahan. D-588 (default, owner to confirm). qa passed with notes, all fixed. **Next:** RS-77 part c.
- 2026-12-15 (RS-103, PR #188) — Quota and price sheet `docs/drafts/owner-review/RS-103-quotas-prices.md` answered by the owner in an interview: D-669 sets SMP/MTs prices (Rp120,000 / 100,000 / 2,000,000), Pengawas Rp240,000, chatbot quotas and a Rp1,000,000 monthly cap, and keeps the running AI, upload and timetable values. **Next:** RS-112 (code caps and price defaults), RS-113 before launch.
- 2026-12-15 (RS-106, PR #191) — Mail from the console: mail and public-bucket settings never travel in packages (`serverSpecific`), empty `MAIL_*`/`SMTP_*` count as unset and the worker sends with the console values (tests), `stack.env` example and compose leave them empty, guides with stage 8 "Email lewat konsol" and the move of `sigrak-1`. qa: round 1 changes needed, fixed; round 2 pass with notes; D-668: Turnstile site key per server, chatbot base URL and model travel; round 3 pass with notes. **Owner:** move `sigrak-1` per the guide after the next release.
- 2026-12-15 (RS-66, PR #189) — Pilot plan draft `docs/drafts/pilot-plan.md`: 90 days in Kudus, eight coded sites incl. SMPN 1 Dawe (Kehadiran harian starts early, paper only in trial weeks), per-role measures, claim thresholds as settings (present pupils), evidence pilot, V-01 interview, stop and exit rules. Owner interview settled all open questions: D-657. Nine follow-ups in the task file. **Next:** backlog tasks to run the pilot.
- 2026-12-15 (RS-46 part b, PR #186) — TP/ATP drafts `SIGRAK-SMP-2026-R1` (eight files per subject group, Seni and Prakarya with four branch tracks each) and `SIGRAK-MTS-2026-R1` (five Kemenag subjects): 600 topics, 1,850 TP, 2,912 fokus, all `draft` / `in_review`, not loaded by the app. D-656 and D-667 (owner confirmed in an interview). qa and data pre-check passed with notes (fixed or listed), security passed. Open points and follow-ups (README rows, importer for PKY branches and `cp_outcome_codes`) in the task file. **Next:** RS-46 part c.
