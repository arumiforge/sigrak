# Backlog

Open tasks that are not active (D-544). [`PROGRESS.md`](PROGRESS.md) lists the active ones: `in-progress`, `review`, `blocked` and the next few. To start a task from here, move its row to `PROGRESS.md` in the task's early PR (`WORKFLOW.md`). Delete a row once its task is done; the task file keeps the result (D-433).

## Phase 4 — add-on designs · on hold

| ID | Task | Status | Owner | Depends on | Output |
|---|---|---|---|---|---|
| P4-06 | Design: assessment and rapor extensions (KKTP, diagnostic, remedial/enrichment, item analysis, kokurikuler assessment, 12-component rapor, catatan wali kelas, reflection, portfolio, kenaikan, kelulusan) | todo | — | D-213, D-214, D-215, P4-05 | Draft feeding P5-08 |
| P4-07 | Design: class and homeroom extensions (absence warning, class agreement, 7 KAIH, parent messages, home visits, health data, ekskul and Pramuka, tabungan, effective weeks) | todo | — | D-214…D-216, D-219 | Draft feeding P5-07 |
| P4-08 | Design: principal, operator, supervisor administration (supervisi PM, bukti kinerja, pembagian tugas and JTM SK, budaya sekolah aman, mutasi, inventaris sekolah, supervisor recap and mentoring) | todo | — | D-212, D-217, D-221…D-225, P4-12 | Draft feeding P5-09 |
| P4-09 | Design: console mapping of core vs add-on per feature | todo | — | D-211 | Draft feeding P5-10 |
| P4-10 | Design: e-Rapor SD and RDM export | todo | — | D-218, P5-08 | Draft |
| P4-11 | Design: Penyusun KSP and evaluasi KSP (after v1) | todo | — | D-209, D-217 | Draft |
| P4-19 | Design: assessment landscape (Peta Asesmen dataset shape, instrument tags, five-questions wizard, D-346 templates, Wave A) | todo | — | D-344…D-351, P4-18 | Draft + `docs/data/assessment/` |
| P4-29 | Curate the SD core subjects (PP, BIN, MTK, IPAS) with the D-364 checklist (CP vs official decree, TP cover CP, ATP order and JP vs 13/2025, fokus linked to TP, known issues closed, references) | todo | — | P4-23, D-364 | `docs/data/curriculum/sigrak-sd-2026-r1-umum.json` |
| P4-30 | Curate the other SD subjects (SB, PJOK, BIG, BJW, KTB, SSD, KKA) with the D-364 checklist (CP vs official decree, TP cover CP, ATP order and JP vs 13/2025, fokus linked to TP, known issues closed, references) | todo | — | P4-23, D-364 | `docs/data/curriculum/sigrak-sd-2026-r1-umum.json` |
| P4-31 | Curate the religion subjects, SD (PAI, PAKR, PAKT, PAH, PAB, PAKH) and MI (QH, AA, FIK, SKI, BAR), with the D-364 checklist; set `curation.status: curated` with reviewer and date | todo | — | P4-23, D-364 | `docs/data/curriculum/sigrak-*.json` |

## Phase R — total overhaul

| ID | Task | Status | Owner | Depends on | Output |
|---|---|---|---|---|---|
| UX-12 | Inertia SSR for public, sign-in and error pages; `ClientOnly`; auth and error pages restyled; sigrak.com home, Fitur, Harga, legal, Kabar/Acara/Cerita in React with studio blocks, cobe globe; Codex briefs 005–008 | partial | ux/ux-12-public-site | UX-01, D-435, D-503 | `tasks/UX-12-public-site.md` |
| R4 | New stack docs replacing the removed ones (architecture, server setup, coding standards, export and localization, monitoring, local setup) + update the developer handbook, with Indonesian PDFs | planned | — | R1, R3 | — |
| R5 | Rebuild the Phase 5 slices on the new stack in D-392 order (content core, templates, Di Kelas, assessment, portals, business, chatbot D-393/D-394, TKA add-on last), each for SD/MI and SMP/MTs at once (D-520); SMP/MTs features of D-522/D-523 inside their slices | planned | — | R1, R2, RS-45 | — |

## Phase R side tasks

| ID | Task | Status | Owner | Depends on | Output |
|---|---|---|---|---|---|
| RS-46 | SMP/MTs curriculum data, draft (D-524): CP phase D, structure and JP, TP/ATP in the SIGRAK format, MTs Kemenag subjects; Profil Jenjang `smp.json` and `mts.json`; D-447 pre-check; TKA SMP framework | todo | — | D-520, D-524 | `docs/data/curriculum/`, `docs/data/profiles/`, `docs/data/tka/` |
| RS-47 | Design drafts for the level features (D-522, D-523): Kehadiran per lesson (daily and QR attendance moved to RS-90…, D-601), poin tata tertib, Bimbingan Konseling with case access, face attendance on the device with the DPIA, consent and deletion flow; scan-table partitioning; RS-64 inputs: [`docs/fondasi/counselling.md`](../fondasi/counselling.md) as the reference (D-549), the cheap attendance paths of D-523, the BK questionnaire (D-549), the BK line in `data-model.md:36` and `developer-handbook.md:173`, D-029 in the docs | todo | — | D-522, D-523 | `docs/drafts/` |
| RS-48 | SMP/MTs in the docs and public site: `docs/final/` product docs (D-520), public pages `/smp` and `/mts`, Codex briefs for their heroes and scenes; check the SMP/MTs scope line in `ifp-classroom.md` (RS-64) | todo | — | D-520 | `docs/final/`, `inertia/pages/public/`, `ai/prompts/` |
| RS-05 | Notes site `note.sigrak.com` (temporarily `*.workers.dev`): Workers static assets in the existing Worker `sigrak-note` (wrangler `name = "sigrak-note"`) with handbook, `docs/server/` guides, runbook; GitHub Action with wrangler on changes to `main`; Actions pinned to SHAs. The owner reports Access on `workers.dev` and preview URLs and both secrets are in place; check before the first deploy (D-436); ideas from the research guide site (offline archive, link check) per D-551 | todo | — | — | `.github/workflows/`, notes site source |
| RS-08 | Impeccable (pbakaus/impeccable) review: move useful checks into SIGRAK's UI rules; Fondasi gaps to `docs/drafts/fondasi-uptake.md` (D-434, D-421) | todo | — | — | UI rules, uptake notes |
| RS-10 | Market and competitor research, part 1: continue `docs/final/research-digest.md` §11 (app benchmarks), SD/MI first; market findings from the research archive as ideas and gaps without product names (D-550, D-551); fix "about 70" in `research-digest.md` §11 to 83 | todo | — | — | research digest |
| RS-11 | Market research, part 2: differentiation, innovation areas, market gaps; how good practice, research and seminars (Bank Praktik Baik, D-439) become features | todo | — | RS-10 | research digest, draft |
| RS-12 | HaKI materials: philosophy, history (without the legacy brand, D-360), background, guidebook; needs an owner interview on the history; filed after the PT exists (D-438) | todo | — | owner interview | `docs/drafts/haki/` |
| RS-13 | Fundamentals handbook for the owner (several sessions), published on the notes site (D-436) | todo | — | RS-05 for publishing | handbook source |
| RS-50 | Product docs on Alur SIGRAK (D-526…D-529): `product-concept.md` (summary, category, principles with laws and guardrails, vision and mission, brand, menus, feature status), `developer-handbook.md`, `design-system.md` voice and terms, `interaction-patterns.md` navigation, PDFs; PR template and `sigrak-ui` checklist with the D-528 laws and guardrails; no programming terms (D-526) | todo | — | RS-49 | `docs/final/`, `docs/pdf/src/`, `.github/`, `.claude/skills/sigrak-ui/` |
| RS-51 | Event flow and domain draft (D-530…D-535): event catalogue with readers and access, `meetings.status` `changed`, plan changes and tags (SIGRAK + school), automatic shift with undo, evidence statuses and understanding map, multigrade sessions, access audit for per-teacher data; columns that touch RS-45 go there; RS-64 inputs: the evidence chain and Ambil bukti (D-172), measurement events, enums and T1–T3 from the research archive (D-551) | todo | — | RS-49 | `docs/drafts/event-flow.md`, `docs/final/data-model.md`, `docs/final/content-engine.md` |
| RS-52 | Public site, sign-in panel and copy on the new line (D-527): tagline, promise, four stages on the home page and Fitur, footer; drop the "prompt" and brand-line exceptions in `tests/unit/translations.spec.ts`; marketing drafts; menu comment in `inertia/lib/navigation.ts`; Codex brief for a four-stage scene if needed | todo | — | RS-50 | `resources/lang/id/`, `inertia/pages/public/`, `docs/drafts/marketing-site/`, `ai/` |
| RS-53 | Fold D-529…D-534 into the deferred designs P4-06 (evidence, understanding map), P4-07 (offline, multigrade, Ubah rencana), P4-08 (supervision on evidence and coaching, Berkas from the flow) | todo | — | RS-51 | P4-06, P4-07, P4-08 drafts |
| RS-54 | Privacy and school agreement text for per-teacher figures and plan-change notes seen by principal and pengawas, and the access log (D-531, UU PDP basis); add to the RS-06 legal drafts | todo | — | RS-49 | legal drafts |
| RS-62 | Console Validator role and data review flow for Tim Validasi SIGRAK (D-547), high tier; at the start of R5, before P5-04, after the configuration tasks (D-566) | todo | — | RS-45, RS-58, RS-59, RS-73…RS-77 | migrations, `app/`, `inertia/`, tests |
| RS-63 | Pilot review (D-540…D-545): the measures in `tasks/RS-56-agent-operating-model.md`, adjustments to agents and rules, CI tier check for high-tier PRs (D-543), workflow against normal session and a D-… entry on when to use dynamic workflows | todo | — | RS-60, RS-45 | agents, rules, `.github/workflows/` |
| RS-18 | Layer model design (D-456): `docs/drafts/regional-layers.md` — data shape for layers, lines, additions and hidden items, resolver order, proposal and approval flow, region from NPSN, UI showing source and layer; first domains: calendar, catalogs, muatan lokal (from Permendikdasmen 22/2026, D-538), supervision instruments, document formats | todo | — | — | `docs/drafts/regional-layers.md` |
| RS-65 | Class handover when a teacher is absent (D-552): owner interview first, then a design draft tied to the timetable and the journal, also for a teacher who accompanies pupils to a competition; medium tier; budget medium | todo | — | owner interview | `docs/drafts/` |
| RS-66 | School pilot plan (D-552): the 90-day pilot in Kudus for SD/MI and SMP/MTs, per-role time, thresholds that unlock marketing claims (attendance targets count present pupils), the evidence pilot, the V-01 interview; Kehadiran harian at SMPN 1 Dawe is part of the pilot, with no parallel paper record (D-600); low tier; budget small | todo | — | — | `docs/drafts/pilot-plan.md` |
| RS-67 | Review of pupil and parent accounts (D-554): one "Murid & orang tua" account per pupil made by the school, parental consent first; rewrite D-010, D-027, D-225 and the pupil-facing parts of D-522/D-217; DPIA under UU PDP and PP 17/2025 for children; high tier; budget large: part a interview and decisions, part b DPIA and legal text, part c design | todo | — | owner interview | decisions, `docs/drafts/`, legal drafts |
| RS-68 | Research catalogs from the archive (D-551, D-550): 120 IFP concepts, 83 game profiles as SIGRAK patterns, 38 KOSP practices into `good_practices` (migration widening `level` to SMP/MTs, new fields), Kudus and Jawa Tengah rules into the registry; fix `regional-layers.md:451–452`; all `status: draft` for Tim Validasi; medium tier; budget large: one part per catalog, sub-agents for the rewriting | todo | — | — | `docs/data/`, migration, `docs/drafts/regional-layers.md` |
| RS-69 | Fondasi data uptake (D-549): `kebiasaan-anak-hebat`, `asesmen-rapor`, `klasifikasi-arsip`, BK `struktur-layanan` and the SKKPD lists as SIGRAK drafts with source blocks; cross-check the school coordinates of `sekolah` 2026-11-27 (F-036); low tier; budget medium | todo | — | — | `docs/data/` |
| RS-73 | Configuration core (D-557, D-558, D-560, D-561, D-562, D-567): setting registry, four-level resolver on `app/layers/`, version history and restore, scheduled start, Pemilik approval queue with the 2FA step, audit with old → new, school settings log, staging export/import package; folds in `app_settings` and the other settings tables; high tier; budget large, split by part | todo | — | RS-71 part b, RS-72 | migrations, `app/`, `inertia/`, tests |
| RS-74 | Feature switches and editable roles (D-559, D-314, D-338): switches by global, plan, level, region, school and gradual rollout, the editable power matrix on "Peran" with the Admin safeguards; high tier; budget large | todo | — | RS-73 | migrations, `app/`, `inertia/`, tests |
| RS-75 | UI text and term overrides (D-563): overrides on top of `resources/lang/id`, the EYD V and plain-copy checks run on save, preview on the real screen, reset, school-replaceable terms; medium tier; budget medium | todo | — | RS-73 | `app/`, `inertia/`, tests |
| RS-76 | Editable templates (D-564): message templates (email, WhatsApp, Kabar), document and PDF templates (Typst parts, school letterhead and signatures), AI content templates (D-013) with preview, history and checks; high tier; budget large, one part per template kind | todo | — | RS-73, RS-75 | `app/`, `inertia/`, Typst templates, tests |
| RS-77 | Console structure and school settings (D-565): service groups, "Semua layanan", favourites, breadcrumbs, context picker, palette over settings and actions, resource detail tabs, central and per-resource logs, approval inbox for Pemilik; "Pengaturan sekolah" in the app with the same patterns; medium tier; budget large | todo | — | RS-71 part b, RS-73 | `inertia/`, `app/`, tests |

## Spensada attendance (RS-78)

RS-78 recorded the owner interview (`tasks/RS-78-spensada-attendance.md`, D-600…D-614). The build tasks follow the pack's order, adapted to SIGRAK; all come after the configuration tasks (D-566) and RS-45. SMPN 1 Dawe runs them in the Kudus pilot (RS-66).

| ID | Task | Status | Owner | Depends on | Output |
|---|---|---|---|---|---|
| RS-90 | Attendance design draft from the Spensada pack (D-600…D-614): data model (pupils, dated enrolments, scans partitioned with a unique key per pupil, date and kind, D-520, statuses as a rebuildable copy, recount queue), screens per role, settings list for D-557 with the pack's defaults; `docs/sources/spensada/reference/` as evidence only; medium tier; budget large | todo | — | RS-78 | `docs/drafts/attendance-design.md` |
| RS-91 | Pupil data for attendance (D-614, D-613): `students` and dated `enrollments` migrations with RLS, Excel import that adds and updates, leaving through the D-304 draft with effective date and "Salah input", custom columns (on, max 5, Tim SIGRAK limit per school), parent WhatsApp number, photos behind a switch; high tier; budget large | todo | — | RS-90, RS-73…RS-77, RS-45 | code, tests |
| RS-92 | School roles and accounts (D-610, D-611, D-612): Guru piket and Wakil kepala in the Profil Jenjang with the pack's default powers, username sign-in for every school role, WhatsApp invitation link, initial password changed at first sign-in, allowed-methods setting, session and password defaults; high tier; budget medium | todo | — | RS-90, RS-73…RS-77, RS-45 | code, tests |
| RS-93 | School days and gate times (D-602): grade- and class-scoped holidays, weekly gate pattern per grade, special schedules, substitute school day, "Tidak wajib hadir" events, today's change with reason and principal notice, recount on any layer change; the Jawa Tengah SMP/MTs education calendar as a reference data set before the pilot (sigrak-data), or else the operator enters it (D-380); medium tier; budget medium | todo | — | RS-91 | code, tests |
| RS-94 | Daily status engine (D-601, D-603): six statuses with the pack's priority, "Belum hadir" and Alpa at closing time, early leave and missing check-out events, "Perlu diperiksa" marks, recount queue in the same transaction, percentage formula setting; high tier; budget large | todo | — | RS-93 | code, tests |
| RS-95 | Gate stations and cards (D-605, D-606, D-523): pairing by code confirmed on a staff phone, scan-only device session, revoke, offline queue and batch sync, server-side recalculation, signed QR and transition NISN cards, blocking lost cards, card printing, face and USB scanner as scan methods; high tier, security review; budget large | todo | — | RS-94 | code, tests |
| RS-96 | Manual entry, corrections and emergency mode (D-604): guru piket entry with reason, correction flow setting with optional principal approval, attendance change log, per-class emergency ticking offline like Di Kelas; medium tier; budget medium | todo | — | RS-94 | code, tests |
| RS-97 | Leave and attachments (D-607): izin, sakit and dispensasi entered by staff, future leave, private attachments with school-set access and logged openings; high tier; budget medium | todo | — | RS-94 | code, tests |
| RS-98 | Dashboard, recaps and exports (D-303, D-603): today's board per role, recaps per day, week, month and semester, per-date class lists, Excel and PDF (D-150), early warning, wali kelas history setting; medium tier; budget large | todo | — | RS-94, RS-97 | code, tests |
| RS-99 | Parent messages and printed material (D-608, D-600): wa.me message lists (absent, late, no check-out), flyer and announcements with the school's own logo, timetable link; medium tier; budget medium | todo | — | RS-98 | code, tests |
| RS-100 | Attendance later (D-608, D-609, D-607): WhatsApp gateway as a panel integration with parents' consent, school-total public page behind a switch, pupil and parent requests after RS-67, calendar data for other provinces (sigrak-data); planned after the pilot | planned | — | RS-99, RS-67 | — |

## Phase 5 — v1 build · paused (D-406; rebuilt as R5)

| ID | Task | Status | Owner | Depends on | Output |
|---|---|---|---|---|---|
| P5-04 | Slice 2 — Content core: AI provider engine, template engine, RPM, Dokumen Saya, PDF/DOCX export | todo | — | P5-03 (incl. P5-03i) | App code |
| P5-05 | Slice 3 — More templates: Bank Soal, LKPD, Quiz Battle | todo | — | P5-04 | App code |
| P5-06 | Slice 4 — TKA: package template, exam site, sessions, cards, token, results (target: 2028 season), SD/MI and SMP/MTs frameworks (D-524) | todo | — | P5-05 | App code |
| P5-07 | Slice 5 — Di Kelas with offline sync, Jurnal from RPM | todo | — | P5-03 | App code |
| P5-08 | Slice 6 — Asesmen: plan, scores, analysis per TP, report cards | todo | — | P5-05 | App code |
| P5-09 | Slice 7 — Portals: principal, operator, supervisor; validation and comments | todo | — | P5-03 | App code |
| P5-10 | Slice 8 — Business: trial, subscriptions, add-ons, manual payment, Mode Contoh | todo | — | P5-03 | App code |

## Remaining work (not yet tasks)

- **Owner:** reviews the CP data and the catalogs now (`status: draft`, RS-61, D-547); Tim Validasi SIGRAK re-checks them in the console Validator (RS-62); topics are curated per subject in P4-29…P4-31 (D-364).
- **Docs:** every doc in `docs/final/` has a matching Indonesian PDF, and every translation lives in `docs/pdf/src/` (D-156).
- **Data:** transcribe the special-education religion CP (Lampiran II of BKPDM 020/2026) for the six religions (D-155).
- **Deferred from P5-03i…l (PR #72), each tied to its slice:** the impact preview counts RPM meetings once `meetings` exists (`MeetingImpact` is a no-op, D-261, P5-04); conflict rules for supervision schedules and Agenda & Rapat (D-260, P5-09); Profil Jenjang as a table with console editing and the D-368 switch for SD KBC fields (P5-09); `regulations`, `rule_sets`, `rules` tables, a console for every domain, and Kabar Regulasi (D-354, D-355, P5-09 or own slice); region calendars for other provinces or regencies (data only, D-257); the new `lang/id` keys listed in PR #70 (with their slices).
- **Owner, then Tim Validasi (D-547):** the taxonomy and regulation registry (`docs/data/taxonomy/`), the new regulation extracts, and the calendar data (`docs/data/calendar/`), all `status: draft`.
- **Later candidates:** the Phase 4 designs above, plus a dedicated e-Rapor export (D-144).
- **R5, Game kelas add-on:** Peta konsep with the drawing boards (D-553): a SIGRAK board on the IFP, Excalidraw on the laptop from its next x.1 release after an IFP test; no live collaboration; photos deleted at the end of the school year; PNG in the journal attachment PDF.
- **Feature candidates for Tim Kurikulum & Riset (D-555, D-439):** typing practice, the BK questionnaire filled by pupils, pupil and parent BK and safe-school channels, BOSP/ARKAS (reopens D-219), competitions, family invitations, development notes, collaborative content.

## Open owner questions

- Owner interview on the remaining open points (started 2026-11-27): `docs/drafts/open-questions.md` and the open rows of `docs/drafts/fondasi-uptake.md`. Settled: parents use the public chatbot without AI (D-443); legal checks are handled offline by the developer (D-444); the cloud environment uses the plain `sigrak` setup line (checked 2026-11-27).
