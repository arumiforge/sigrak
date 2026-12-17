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
| RS-46 | SMP/MTs curriculum data, draft (D-524): CP phase D, structure and JP, TP/ATP in the SIGRAK format, MTs Kemenag subjects; Profil Jenjang `smp.json` and `mts.json`; D-447 pre-check; TKA SMP framework; staff scopes with no level reach SMP/MTs; owner reviews them before SMP/MTs are offered (D-619) | in-progress (part a #147, part b #186, part c #197; part d next, free to claim; parts in the task file, D-620) | — | D-520, D-524, RS-45 | `docs/data/curriculum/`, `docs/data/profiles/`, `docs/data/tka/`, `tasks/RS-46-smp-mts-curriculum-data.md` |
| RS-76 | Editable templates (D-564): message templates (part a), document and PDF templates (part b), AI content templates (part c, after P5-04) | in-progress (parts a and b merged; part c waits for P5-04) | — | RS-73, RS-75 | `tasks/RS-76-editable-templates.md` |
| RS-77 | Console structure and school settings (D-565): service groups, "Semua layanan", favourites, breadcrumbs, context picker, palette over settings and actions, resource detail tabs, central and per-resource logs, approval inbox for Pemilik; "Pengaturan sekolah" in the app with the same patterns; medium tier, parts c and d high | in-progress (parts a, b, c and d merged; part e next; parts in the task file) | — | RS-71 part b, RS-73 | `tasks/RS-77-console-structure.md` |
| RS-114 | Other apps beside SIGRAK (D-671): SIGRAK's services get a higher CPU weight than other apps on `sigrak-1`; per-app internal GlitchTip ingest networks (never `sigrak-ops-ingest`/`-probe`); GlitchTip, Uptime Kuma and Netdata kept apart per app; Indonesian guide `docs/server/aplikasi-lain.md`; owner interview first; medium tier with a security review, applied on `sigrak-1` by the owner; budget medium | in-progress (interview done) | claude/rs-114-other-apps-ops-179752373517892 | R3-10 | `deploy/compose.yaml`, `deploy/ops/`, `docs/server/aplikasi-lain.md`, `tasks/RS-114-other-apps-ops-separation.md` |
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

- 2026-12-17 (RS-77 part d, PR #199) — Persetujuan inbox: Menunggu, Terjadwal, Selesai and Usulan saya with type and context, Darurat pinned and mailed to Pemilik (with flood caps), a changed usulan kept waiting and approved over the shown values under the lock, bulk decisions with per-row results, Batalkan jadwal, phone detail page. D-592 (owner confirmed the default). High tier: qa and security passed with notes over six rounds, findings fixed or carried over. **Next:** RS-77 part e (last).
- 2026-12-17 (RS-77 part c, PR #193) — Resource pages with shared tabs, one activity log (central and per resource) with filters, saved views and a detail sheet, log "Pulihkan" only on the newest change, Riwayat versi with "Bandingkan" and "Pulihkan versi ini", read-only Pengaturan tab (owner), secrets never shown or restored. D-591 (owner's choice). High tier: qa and security passed with notes, all fixed; follow-ups in RS-87. **Next:** RS-77 part d.
- 2026-12-17 (RS-46 part c, PR #197) — `subjects.json` covers SMP and MTs (26 subjects; new IPA, IPS, INF, PKY; SB named "Seni, Budaya, dan Prakarya" at SMP/MTs, D-670 from the owner interview); TKA SMP framework `docs/data/tka/kerangka-tka-smp.json` from Perka 047 (draft). qa, security and the data pre-check passed with notes; fixes in the PR. **Next:** RS-46 part d (D-447 pre-check of parts a–c); code follow-ups in the task file.
- 2026-12-16 (RS-83 part b, PR #196) — Teks dan istilah per console context: a Sekolah edits its own level's terms through the change flow (orphaned ones reset-only), Wilayah and other texts read-only; the template editor reads the resolved context; 24-hour time control; edits bar on the cards column. D-590 (default, owner to confirm). qa and security passed with notes over three rounds, all findings fixed. RS-83 done. **Next:** RS-77 part c on PR #193.
- 2026-12-16 (RS-83 part a, PR #195) — `/pengaturan` edits every viewable registry entry at the console context (Nasional, Wilayah, Sekolah) through the change flow: set, reset to inherited, locks; strict context, rights dry run, open requests read-only, locks above refused up to apply. D-589 (default, owner to confirm). qa and security passed after two fix rounds. **Next:** RS-83 part b, then RS-77 part c.
