# Progress

Active work only (D-544): tasks `in-progress`, `review` or `blocked`, and the next few. Every other open task is in [`BACKLOG.md`](BACKLOG.md). A claim is the task's early PR with its row here; list the open PRs at session start. A PR that finishes a task deletes its row (D-433).

Status values: `todo` · `in-progress` · `blocked` · `review` · `done`. Owner = branch or session label of whoever claimed the task.

## Current phase

**Phase R — total overhaul** (since 2026-11-27, D-388…D-411): SIGRAK is rebuilt on AdonisJS 7 + Inertia React 19 + PostgreSQL 18, with its own copies of the Fondasi material (D-490); feature freeze, the Phase 5 slices are rebuilt as R5 (D-406); scope SD/MI and SMP/MTs, built in parallel with one joint launch (D-520…D-524).

- **Done:** R0, R1 foundation, R2 staff console, most of R3 (`sigrak-1` live since 2026-12-02), UX-01…UX-05, UX-12b, UX-12c; product docs (phases 0–3).
- **Now:** R3-10; the agent operating model (D-540…D-547): RS-58, RS-45, RS-59, RS-61 and the pilot RS-60 done. No Codex job open (`ai/JOBS.md`, D-517).
- **After:** RS-134 (SMP/MTs data review after the RS-46 pre-check), R4 (new-stack docs with PDFs), R5 (Phase 5 slices, starting with the console Validator RS-62 and P5-04 content core).
- Repository `arumiforge/sigrak`, clean history since 2026-11-27 (D-423); PR numbers below #94 in older task files refer to the previous repository. Owner's handbook: `docs/handbook/index.html` (update it with every decision that changes it).

## In progress

| ID | Task | Status | Owner | Depends on | Output |
|---|---|---|---|---|---|
| R3-10 | First server trial on the production VPS (owner, D-485) | in-progress (`sigrak-1` live at S9; ops stack and load test remain; GlitchTip 7 from #116 not tried on `sigrak-1` yet; RS-116 Docker address pools to apply there, `aplikasi-lain.md`) | igi/vigilant-heisenberg-0zayzd | R3-09 | `tasks/R3-00-*.md` |
| RS-76 | Editable templates (D-564): message templates (part a), document and PDF templates (part b), AI content templates (part c, after P5-04) | in-progress (parts a and b merged; part c waits for P5-04) | — | RS-73, RS-75 | `tasks/RS-76-editable-templates.md` |
| R3 | Infrastructure per Fondasi and `docs/server/`: compose, nginx, setup scripts, tunnel and Access, backups, monitoring, DR and standby, supply chain, and the 2026-11-27 ops decisions (D-403…D-432, D-440); proposals still ☐ in `docs/server/rekomendasi-tambahan.md` only after the owner decides | in-progress | r3/r3-00-plan | R2 | split in `tasks/R3-00-infrastructure-plan.md` |
| RS-91 | Pupil data for attendance (D-613, D-614, D-615, D-685): `students` and dated `enrollments` with RLS, Excel import, leaving through the D-304 draft with "Salah input", custom columns, parent WhatsApp number, photos behind a switch; high tier | in-progress (part a done in #225, b1 import in #230, b2 pages in #242; c next, starting with the retention interview) | — | RS-90, RS-73…RS-77, RS-45 | `tasks/RS-91-pupil-data.md` |
| RS-62 | Console Validator role and data review flow for Tim Validasi SIGRAK (D-547), high tier; part a: interview, specification, role, data and service; part b: console pages | in-progress (part a in #243; part b next) | pw/busy-carson-bzfye6 | RS-45, RS-58, RS-59, RS-73…RS-77 | `tasks/RS-62-console-validator.md` |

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

- 2026-12-26 (RS-62 part a, PR #243) — Data review by portion with two approvals (D-700…D-706). Curriculum versions are published by portion, no longer by a version sign-off; one that holds JP needs every portion approved until P5-04. After a deploy run `node ace data-review:sync`; name who prepared a file with `--by`. RS-150 comes before anyone gets the Validator role in production. Part b (console pages): *Next session* in the task file.
- 2026-12-25 (RS-91 b2, PR #242) — Pupil list and detail at `/murid`, export and NISN/NIS correction (D-694). A page with pupil data calls `encryptHistory()` and keeps names out of the tab title and the address. The nginx log change works after the next deploy. A school that stores its own `nav.app.menus` gets "Data murid" only after it is added in the console. Follow-ups: RS-148, RS-149; for RS-137, the English toast comes from the missing text `errors.E_UNAUTHORIZED_ACCESS`. Part c starts with the retention interview.
- 2026-12-25 (RS-147, PR #241) — Renovate failed on every run since 2026-12-18: it cannot parse the pnpm override key `@napi-rs/nice:optional`, now `@napi-rs/nice`. After the merge, check that issue #19 refreshes; if not, read the job log in the Mend portal. When `pnpm-workspace.yaml` changes, try a Renovate dry run (`--platform=local --dry-run=lookup`): the config validator does not catch this.
- 2026-12-25 (RS-146, PR #240) — The backup test's point-in-time mismatch was a race in the test, not a loss in the restore: `deploy/backup/test/local-test.sh` now takes the target time and the row count under one short lock. The backup and restore scripts did not change. In a cloud session start `dockerd` and build `r3-05-postgres:18-pgbackrest` behind the proxy first (header of `deploy/backup/postgres/Dockerfile`).
- 2026-12-25 (RS-92, PR #236) — RS-92 done. The principal sees every password reset by the operator and console resets of a Guru BK (D-693); role change records go after 30 days. `/peran-sekolah` is editable: the operator proposes, the principal approves; new code checks `requirePower` (`app/school_roles/access.ts`), and removing a scope from a power needs a data migration (`docs/drafts/school-role-powers.md` §3.3). Notes for the BK and attendance builds: the task file's *For later tasks*.
