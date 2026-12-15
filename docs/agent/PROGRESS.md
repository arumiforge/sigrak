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
| RS-46 | SMP/MTs curriculum data, draft (D-524): CP phase D, structure and JP, TP/ATP in the SIGRAK format, MTs Kemenag subjects; Profil Jenjang `smp.json` and `mts.json`; D-447 pre-check; TKA SMP framework; staff scopes with no level reach SMP/MTs; owner reviews them before SMP/MTs are offered (D-619) | in-progress (part a merged, #147; part b next; parts in the task file, D-620) | rs/rs-46-smp-mts-curriculum-data | D-520, D-524, RS-45 | `docs/data/curriculum/`, `docs/data/profiles/`, `docs/data/tka/`, `tasks/RS-46-smp-mts-curriculum-data.md` |
| RS-76 | Editable templates (D-564): message templates (part a), document and PDF templates (part b), AI content templates (part c, after P5-04) | in-progress (parts a and b merged; part c waits for P5-04) | — | RS-73, RS-75 | `tasks/RS-76-editable-templates.md` |
| RS-81 | Sync the docs with D-654 (Buku Induk and Dapodik sync in v1, replaces D-161), D-651 (trial lengths as settings) and D-574 (exam on a national holiday warns by default): `docs/final/` (product concept, developer handbook, research digest), their Indonesian sources and PDFs, `docs/drafts/` that cite D-161, the feature inventory row and the owner's handbook; tier low; budget small | in-progress | rs/rs-81-docs-sync-d654 | RS-107 | `docs/final/`, `docs/pdf/`, `docs/drafts/`, `docs/agent/feature-inventory.md`, `docs/handbook/`, `tasks/RS-81-docs-sync-d654.md` |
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

- 2026-12-15 (RS-76 part b, PR #182) — Document and PDF templates: one Typst print frame with Nasional footer and signature captions, school letterhead (checked by content, rotation refused, metadata stripped) and 1–3 signers through the change flow, compile on save outside transactions with a bounded queue, server PNG preview, `template_stamp` for reprints, paper and font as school settings, CI installs Typst. D-586 (default, owner to confirm). qa and security: four rounds, all findings fixed. **Next:** RS-77 (part c waits for P5-04).
- 2026-12-15 (RS-76 part a, PR #180) — Template core `template_versions` (RLS: no `ai_content` or creator columns for the school role), 13 message templates (every mail through a `MailWriter`, WhatsApp links with prefilled text), console Templat with checks, preview, versions and reset; only the school invitation and help reply take a Wilayah version. D-585 (default, owner to confirm). qa (changes needed) and security (pass with notes) fixed. **Next:** RS-76 part b.
- 2026-12-15 (RS-75 part c, PR #179; RS-75 done) — Istilah in Pengaturan sekolah (own level's terms, operator proposes, principal approves), 15-minute own-session preview of a school term, mailers and PDFs read texts through `translatorFor` with escaping, activity log subject `text`, docs and PDFs synced. D-584 (owner confirmed). qa and security passed with notes, fixed. **Next:** RS-76.
- 2026-12-15 (RS-75 part b, PR #176) — Console "Teks dan istilah" with checks, preview (console banner, signed site link with marker and activity log), reset, flags, per-account limit, default hash checked at apply, texts in packages and on Ringkasan, Persetujuan and Riwayat. D-583 (owner accepted, link stays shareable). qa and security passed with notes, fixed. Notes for part c in the task file. **Next:** RS-75 part c.
- 2026-12-14 (RS-75 part a, PR #174) — Text core: `text_overrides` with RLS and `texts` stamps, shared copy checker (`copy_checks.ts`, new hidden-character rule), `texts` service with term order school → Global → Profil Jenjang → lang file, `text` items through the change flow, overrides in the `messages` prop and in school terms on app pages. D-581 (default, owner to confirm). qa and security passed; their notes are in part b. **Next:** RS-75 part b.
