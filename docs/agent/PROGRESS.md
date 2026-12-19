# Progress

Active work only (D-544): tasks `in-progress`, `review` or `blocked`, and the next few. Every other open task is in [`BACKLOG.md`](BACKLOG.md). A claim is the task's early PR with its row here; list the open PRs at session start. A PR that finishes a task deletes its row (D-433).

Status values: `todo` · `in-progress` · `blocked` · `review` · `done`. Owner = branch or session label of whoever claimed the task.

## Current phase

**Phase R — total overhaul** (since 2026-11-27, D-388…D-411): SIGRAK is rebuilt on AdonisJS 7 + Inertia React 19 + PostgreSQL 18, with its own copies of the Fondasi material (D-490); feature freeze, the Phase 5 slices are rebuilt as R5 (D-406); scope SD/MI and SMP/MTs, built in parallel with one joint launch (D-520…D-524).

- **Done:** R0, R1 foundation, R2 staff console, most of R3 (`sigrak-1` live since 2026-12-02), UX-01…UX-05, UX-12b, UX-12c; product docs (phases 0–3).
- **Now:** R3-10; the agent operating model (D-540…D-547): the RS-61 data PRs await the owner's merge (RS-58, RS-45, RS-59 and the pilot RS-60 done). No Codex job open (`ai/JOBS.md`, D-517).
- **After:** RS-134 (SMP/MTs data review after the RS-46 pre-check), R4 (new-stack docs with PDFs), the admin panel follow-up RS-84 (RS-73…RS-77, RS-87 and RS-88 done, D-566), R5 (Phase 5 slices, starting with the console Validator RS-62 and P5-04 content core).
- Repository `arumiforge/sigrak`, clean history since 2026-11-27 (D-423); PR numbers below #94 in older task files refer to the previous repository. Owner's handbook: `docs/handbook/index.html` (update it with every decision that changes it).

## In progress

| ID | Task | Status | Owner | Depends on | Output |
|---|---|---|---|---|---|
| R3-10 | First server trial on the production VPS (owner, D-485) | in-progress (`sigrak-1` live at S9; ops stack and load test remain; GlitchTip 7 from #116 not tried on `sigrak-1` yet) | igi/vigilant-heisenberg-0zayzd | R3-09 | `tasks/R3-00-*.md` |
| RS-76 | Editable templates (D-564): message templates (part a), document and PDF templates (part b), AI content templates (part c, after P5-04) | in-progress (parts a and b merged; part c waits for P5-04) | — | RS-73, RS-75 | `tasks/RS-76-editable-templates.md` |
| RS-82 | Rename the "Global" level to "Nasional" (D-582) in everything people read; part a now (lang, design system, interaction patterns, drafts, decisions), part b (data model, developer handbook) after RS-91 part a, RS-92, RS-113 | in-progress (part a in #229; part b next) | — | RS-75 | `tasks/RS-82-national-level-name.md` |
| R3 | Infrastructure per Fondasi and `docs/server/`: compose, nginx, setup scripts, tunnel and Access, backups, monitoring, DR and standby, supply chain, and the 2026-11-27 ops decisions (D-403…D-432, D-440); proposals still ☐ in `docs/server/rekomendasi-tambahan.md` only after the owner decides | in-progress | r3/r3-00-plan | R2 | split in `tasks/R3-00-infrastructure-plan.md` |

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

- 2026-12-19 (RS-113, PR #227) — Teacher AI chain `gemini-helium` → `gemini-3.8-flash` → `gemini-3.5-flash-lite` per purpose, daily limits 20 / 20 / 500 (D-684, D-117). A daily 429 (`quota_exceeded`) tries the teacher's other keys on the same model, then the next model; a per-minute 429 never changes the model. Review until the owner runs the console checklist in the task file after deploy. Noted: `system_entries.spec.ts` leaves 2 staff users, so `staging_seed.spec.ts` fails after it in one process (not from RS-113; RS-136).
- 2026-12-19 (RS-82 part a, PR #229) — The top level is "Nasional" in the console label (`setting_packages.json` `scope.global`), the design system and interaction patterns with their PDFs, the configuration and admin-panel drafts, and "national level" in the decisions (D-582). Keys, DB values, URL values and code comments keep `global`. Part b (data model, developer handbook and their PDFs) waits for RS-91 part a, RS-92 and RS-113.
- 2026-12-19 (RS-46 part d, PR #222) — D-447 pre-check of the SMP/MTs draft data: six reports in `docs/drafts/data-precheck/` (0 high, 15 medium, 59 low). CP text, JP tables and `cp_text` all match the decrees; open points (SB name next to PKY, KKA `cocurricular` at SMP/MTs, content outside Fase D, safety and consent notes, spelling rule) go to RS-134 for the owner and Tim Validasi; code follow-ups to RS-135. The data stays `draft`.
- 2026-12-19 (RS-130, PR #223) — `document_templates.spec.ts` reads the private storage path from `storagePaths.private`, so test runs with their own `STORAGE_PRIVATE_PATH` (D-442) pass and leave no letterheads in `tmp/test-storage/private`.
- 2026-12-19 (RS-133, PR #221) — Monitoring guide fixes from the `sigrak-1` setup: Netdata webhook check by `docker inspect` (no `printenv`), `-T` on non-interactive `ops exec`, GlitchTip DSN `http://…@glitchtip:8000` and redeploy with the same tag after a `stack.env` change, Portainer admin within 5 minutes, alert test monthly (GlitchTip **⋮ → Send test**). The owner finished the RS-132 Slack migration on `sigrak-1`, so its steps are gone from `pemantauan.md`.
