# Progress

Active work only (D-544): tasks `in-progress`, `review` or `blocked`, and the next few. Every other open task is in [`BACKLOG.md`](BACKLOG.md). A claim is the task's early PR with its row here; list the open PRs at session start. A PR that finishes a task deletes its row (D-433).

Status values: `todo` · `in-progress` · `blocked` · `review` · `done`. Owner = branch or session label of whoever claimed the task.

## Current phase

**Phase R — total overhaul** (since 2026-11-27, D-388…D-411): SIGRAK is rebuilt on AdonisJS 7 + Inertia React 19 + PostgreSQL 18, with its own copies of the Fondasi material (D-490); feature freeze, the Phase 5 slices are rebuilt as R5 (D-406); scope SD/MI and SMP/MTs, built in parallel with one joint launch (D-520…D-524).

- **Done:** R0, R1 foundation, R2 staff console, most of R3 (`sigrak-1` live since 2026-12-02), UX-01…UX-05, UX-12b, UX-12c; product docs (phases 0–3).
- **Now:** R3-10; the agent operating model (D-540…D-547): the RS-61 data PRs await the owner's merge (RS-58, RS-45, RS-59 and the pilot RS-60 done). No Codex job open (`ai/JOBS.md`, D-517).
- **After:** RS-134 (SMP/MTs data review after the RS-46 pre-check), R4 (new-stack docs with PDFs), R5 (Phase 5 slices, starting with the console Validator RS-62 and P5-04 content core).
- Repository `arumiforge/sigrak`, clean history since 2026-11-27 (D-423); PR numbers below #94 in older task files refer to the previous repository. Owner's handbook: `docs/handbook/index.html` (update it with every decision that changes it).

## In progress

| ID | Task | Status | Owner | Depends on | Output |
|---|---|---|---|---|---|
| R3-10 | First server trial on the production VPS (owner, D-485) | in-progress (`sigrak-1` live at S9; ops stack and load test remain; GlitchTip 7 from #116 not tried on `sigrak-1` yet) | igi/vigilant-heisenberg-0zayzd | R3-09 | `tasks/R3-00-*.md` |
| RS-92 | School roles and accounts (D-610, D-611, D-612): Guru piket and Wakil kepala in the Profil Jenjang with the pack's default powers, username sign-in for every school role, WhatsApp invitation link, initial password changed at first sign-in, allowed-methods setting, session and password defaults; high tier; budget medium | in-progress (part a, accounts and sign-in, done in #224; part b, school roles, in progress) | igi/bold-planck-mgt608 | RS-90, RS-73…RS-77, RS-45 | code, tests, `tasks/RS-92-school-roles-accounts.md` |
| RS-76 | Editable templates (D-564): message templates (part a), document and PDF templates (part b), AI content templates (part c, after P5-04) | in-progress (parts a and b merged; part c waits for P5-04) | — | RS-73, RS-75 | `tasks/RS-76-editable-templates.md` |
| RS-82 | Rename the "Global" level to "Nasional" (D-582) in everything people read; part a now (lang, design system, interaction patterns, drafts, decisions), part b (data model, developer handbook) after RS-91 part a, RS-92, RS-113 | in-progress (part a in #229; part b next) | — | RS-75 | `tasks/RS-82-national-level-name.md` |
| R3 | Infrastructure per Fondasi and `docs/server/`: compose, nginx, setup scripts, tunnel and Access, backups, monitoring, DR and standby, supply chain, and the 2026-11-27 ops decisions (D-403…D-432, D-440); proposals still ☐ in `docs/server/rekomendasi-tambahan.md` only after the owner decides | in-progress | r3/r3-00-plan | R2 | split in `tasks/R3-00-infrastructure-plan.md` |
| RS-91 | Pupil data for attendance (D-613, D-614, D-615, D-685): `students` and dated `enrollments` with RLS, Excel import, leaving through the D-304 draft with "Salah input", custom columns, parent WhatsApp number, photos behind a switch; high tier | in-progress (part a done in #225; part b next, then c) | — | RS-90, RS-73…RS-77, RS-45 | `tasks/RS-91-pupil-data.md` |

## Review and blocked

| ID | Task | Status | Owner | Depends on | Output |
|---|---|---|---|---|---|
| RS-15 | Agent pre-check of draft data against official sources: CP, taxonomy and regulation registry, regulation extracts, calendars; flag doubtful items with reason and source location (D-447) | review (82 flags, 9 high; `docs/drafts/data-precheck/README.md`) | igi/dazzling-franklin-5i1w8n | — | flag list per data set |
| RS-113 | Before launch (D-669): re-check the Gemini free-tier limits and set the teacher AI model chain and daily limits (D-684); medium tier | review (code, docs and qa done in #227; the owner sets the production console values after deploy, checklist in the task file) | — | RS-103 | `config/ai.ts`, D-117, `tasks/RS-113-gemini-model-chain.md` |

## Next

| ID | Task | Status | Owner | Depends on | Output |
|---|---|---|---|---|---|
| P4-01 | Buku Induk, file-based Dapodik sync and KGB and kepangkatan history in v1 (D-654, replaces D-161; add-on per D-158): finish the design draft, then the R5 build right after RS-91 | todo (unblocked by the owner 2026-12-14, RS-101) | — | RS-91, RS-105 (samples) | `docs/drafts/buku-induk-dapodik.md`, `tasks/P4-01-buku-induk-dapodik.md` |

## Handoff notes

Newest first, at most five, a few lines each; details go in the task file (D-433).

- 2026-12-19 (RS-92 part a, PR #224) — School accounts: sign-in by email or username, account creation by email invitation, WhatsApp link or username with an initial password (allowed ways per school), first-sign-in password change, operator and console resets with a notice mail, sessions 8 h idle and 7 days at most, common-password check (D-688, D-612, D-183). Unused WhatsApp invitations are deleted 7 days after expiry. Part b (school roles, power matrix) is next; starter in the task file's *Next session*.
- 2026-12-19 (RS-91 part a, PR #225) — Pupil tables with RLS (D-685): `students`, dated `enrollments` (no overlap, dates inside the class's year), custom columns, photos, append-only change log; read-only staff cannot read religion, parent number, address, birth date or free-text columns. `app/students/` holds the enrolment rules with a pupil row lock. Part b (Excel import, pupil pages) starts from the task file's carried notes.
- 2026-12-19 (RS-116, PR #226) — Docker `default-address-pools` 172.24.0.0/14 per /24 from `setup.sh` (D-681), merged into `daemon.json`; Docker restarts while containers run only with `RESTART_DOCKER=1`; `check.sh` shows the pools and flags networks that cover 172.31.230–253. **Owner on `sigrak-1`:** `aplikasi-lain.md` "Menerapkan rentang alamat di `sigrak-1`": step 1 any time, step 2 (restart, `check-app`) in the maintenance window.
- 2026-12-19 (RS-84, PR #228) — Favorit in the console sidebar is reordered by drag and drop. The drop goes through the same optimistic save as Naikkan and Turunkan, which stay in the item menu. The icon rail and the phone sheet keep the menu only. The coloured context line under the top bar is gone (D-588). Follow-ups: RS-136 (dead `contextLine` prop, design-system text) and RS-137 (English sign-in toast).
- 2026-12-19 (RS-113, PR #227) — Teacher AI chain `gemini-helium` → `gemini-3.8-flash` → `gemini-3.5-flash-lite` per purpose, daily limits 20 / 20 / 500 (D-684, D-117). A daily 429 (`quota_exceeded`) tries the teacher's other keys on the same model, then the next model; a per-minute 429 never changes the model. Review until the owner runs the console checklist in the task file after deploy. Noted: `system_entries.spec.ts` leaves 2 staff users, so `staging_seed.spec.ts` fails after it in one process (not from RS-113; RS-138).
