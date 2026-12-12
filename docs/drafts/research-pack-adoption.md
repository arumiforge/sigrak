# Research pack adoption check (RS-64)

Is the research pack `sigrak-riset.zip` (received 2026-12-13) adopted in SIGRAK? The pack is a copy of `arumiforge/risetsigrak` at `41f31f9` (2026-12-02) plus `_konteks/` summaries dated 2026-12-12. Three readers (one per research group) checked it, each followed by an adversarial verifier, against decisions, `docs/final/`, `docs/drafts/`, `docs/data/`, the backlog, `app/` and `database/migrations/`. Corrections from the verifiers are folded in.

## Verdict

- **Source level: complete.** `docs/sources/Konteks_SIGRAK_untuk_Agen.md` is the same compilation as the pack's `_konteks/konteks-sigrak-untuk-agen.html` (same commit, same sections). The `_konteks/ringkasan-*.md` summaries of 2026-12-12 add nothing new: a line-by-line comparison finds only heading levels, bracketed status labels, split lists and one renumbered interview item. No new copy goes into `docs/sources/`.
- **Decision level: mostly adopted** through RS-49 (D-526…D-535): positioning, the 14 binding rules, evidence statuses and "game score is not evidence" (D-532), domain events (D-535), offline paths (D-534), supervision on evidence (D-533), pengawas access models A and B as one configurable rule (D-500). Regulations and curriculum data are ahead of the pack: KMA 512/2026 and Kepdirjen 9941/2025 are verified texts in SIGRAK, while the pack still marks them *perlu validasi*.
- **Spec, data and code level: largely missing.** No evidence, review, follow-up, attendance, journal, score or regulation tables exist in `database/migrations/` yet, and `docs/final/data-model.md` has no evidence model. The detailed designs live only in the source digest, which D-362 does not ask agents to read (they read `docs/final/research-digest.md`).
- **Out of scope:** the guide-site system (Cloudflare Worker, D1, R2, Turnstile reader; SIGRAK runs on its own VPS, D-388…D-405, D-435) and the Bendahara/ARKAS flow (D-025, D-219). The 83 title profiles of one IFP game platform are third-party product descriptions and are not imported (`ifp-classroom.md` §1). The field instruments stay in the research repo as the owner's fieldwork.

## Conflicts to settle

| # | Research | SIGRAK | Proposed handling |
|---|---|---|---|
| C1 | Game and team scores are never evidence (rule 1, `rancangan-bukti-belajar-game.md`) | D-532 agrees, but D-172 and `docs/final/ifp-classroom.md` (§3.1 diagram, §4 Asesmen row, Decisions table) and `developer-handbook.md:462` still say the class summary feeds Asesmen as formative evidence; so do their Indonesian copies in `docs/pdf/src/` (D-156). RS-53 does not list these files | Rewrite D-172 in place to D-532; add an "Ambil bukti" step (observed turn, paper card, quick rubric) to `ifp-classroom.md` §3.1; Kartu Jawab answers count as individual evidence once the teacher reviews them; update the `docs/pdf/src/` copies |
| C2 | Sumbangan has no per-child target; shared money reports show totals only (rule 11, bab 07; Permendikbud 75/2016 Ps 12, Ombudsman) | D-300 allows an optional agreed amount per student; D-299 lets the wali kelas add per-student detail | Owner decides whether both stay; if they do, record the disagreement in D-300 |
| C3 | Attendance methods: web list → barcode/QR → RFID → face last | D-523 puts face attendance in the first SMP/MTs release (owner's choice; safeguards match) | Keep D-523; add teacher confirmation of false rejects, USB HID scanner and 1D barcode on existing cards to RS-47 |
| C4 | Pengawas sees only aggregates, with the school's permission | D-531 departs on purpose (recorded) | Keep; RS-54 cites the research warning; rewrite the KSP test scenario "Pengawas hanya perlu melihat ringkasan program" before it becomes a P4-11 case |

## Gaps by group

### Evidence and IFP classroom (`research/catalog/`, `research/data/`)

| Topic | Status | Gap | Carrier |
|---|---|---|---|
| Evidence data chain (package and rubric versions, session, evidence per team or pupil with attempt order, hint vs accommodation, review, follow-up); first-attempt accuracy (6/8, retries apart); evidence coverage over all target pupils ("18/24 punya bukti, 3 absen, 3 hadir tanpa bukti"); device-made IDs resent with the same ID; both versions kept on a two-device conflict | partial | Only D-532/D-535 principles; no entity or counting rule | RS-51, RS-53 (main input: `rancangan-bukti-belajar-game.md`) |
| Evidence pilot: one class II SD or MI, two equal individual checks, teacher calibration, re-check after 7–14 days; targets ≥80 % of *present* pupils with individual evidence (a different measure from coverage), median ≤5 min to record, 0 team results copied as individual | missing | Not in `alur-sigrak.md` §5 | Pilot plan (below), one `D-…` for both measures |
| Status definitions (*Belum teramati*, *Dengan bantuan* …) | adopted (labels) | Rubric definitions per status not written | RS-51 |
| Lomba Tim round rules (same question for both teams, answers hidden until close, one point per accepted answer, pause, void round with reason, ties) | partial | No round state machine; nothing rules out speed scoring for grades 4–6 (§7.5 turns it off for 1–3 only); `content-engine.md` has no Lomba Tim section | `ifp-classroom.md` §3.2 and a new template section, before the template is built |
| Teacher's own question set from Excel/CSV/paste (3–60 items, ≤1 MB, row-error preview); "Siap untuk kelas" version lock | partial | No question import into Bank Soal; Game kelas sessions do not reuse the frozen-snapshot pattern that assessments (`assessment_items`) and TKA packages (`exam_items`) already have. The research's participant link maps to the later session code of D-331, not to public links (D-010) | Bank Soal spec, `ifp-classroom.md` |
| IFP activity library: 120 concepts in 7 groups with *bukti* (what to record) and *alih* (transfer check) | missing | No catalogue; `facet-f-content.json` lists the 9 roadmap templates, without concept mapping | Owner decides; if yes, `docs/data/catalogs/ifp-activity-concepts.json` (SIGRAK wording only) via `sigrak-data` |
| 1,447 third-party references (1,466 source links) | missing (by design) | Not stored | Stay in the research repo; in-app only as allowlisted links with credit (D-330) |
| Five more IFP content providers, predict–experiment–observe–conclude lab format, output-to-evidence matrix; studies Habgood & Ainsworth, Shute et al. (grades VIII–IX, now in scope), Imani et al. 2026 | missing | `research-digest.md` §10 benchmarks two IFP sources only; §11 lists one of the five as an app vendor, not its IFP pack | `research-digest.md` §10, `ifp-classroom.md` §1, §7 (template checklist: one observable skill, name the confounders) |
| Mode per activity (IFP / one device / paper), "Jadwalkan cek ulang", claim rule for provider labels | partial | Fixed playlist segments | `ifp-classroom.md` revision |
| IFP game platform title count | stale | "About 70 titles"; the research counted 83 | `ifp-classroom.md` §1.2, `research-digest.md` §10 and their `docs/pdf/src/` copies |

### Chapters and system rules (`research/chapters/`, `research/notes/`)

| Topic | Status | Gap | Carrier |
|---|---|---|---|
| Class handover when a teacher is absent (pilot job 3: handover package, approved backup material, substitute accepts, principal sees unhandled classes) | **missing** | No decision, data or task anywhere | New task with an owner interview |
| Attendance (bab 17): *belum diperiksa*, separate late flag, arrival event apart from lesson attendance, event shape with idempotent id | partial | D-029 and `data-model.md` have four statuses on one daily row and still call per-lesson attendance "later" (D-522 brought it forward) | RS-47; then rewrite D-029 and the data-model row |
| Attendance correction history with approver (rule 4) | missing | No old/new value, approver or reason | RS-47, RS-51 |
| Duty or gate staff see arrival only | partial | D-523 relies on a "duty teacher" as the alternative to face attendance, but no duty role or view exists (D-010, D-339) | RS-47, role model |
| Data portability: export plus one device-switch or exit-service test; CSV/Excel integration tested with transferred pupils, corrected *alpa* and holidays | missing | No exit test | RS-47 acceptance |
| Offline sync status (last sync, pending, conflicts) and "sumber: kertas" marker | partial | Conflicts only reported through Kabar (D-289) | P4-07, RS-53 |
| Pilot acceptance scripts (fictional test with revised key, double marks, essay, absent and make-up pupil) | partial | No acceptance tests; *susulan* is listed in `assessment-landscape.md` (Wave B) but scores have no absent or make-up state, so empty may become 0 | P5-08, RS-60 |
| Rapor export log (target app, format version, siap diperiksa → diekspor → diterima, rejected rows, companion sheet) | partial | Not designed | P4-06, P5-08 |
| Measurement events (time to ready, re-entry, tool switches, evidence coverage, leader use, operator time) | missing | D-535 lists four domain events only; `alur-sigrak.md` §1 names active time across roles, §5 leaves the operator out | RS-51 |
| Per-meeting "Kartu mengajar" on the phone (goal, why this activity, low-resource alternative, opening question, timed steps, remedial step) and a free-text pupil difficulty input | partial | RPM is multi-meeting only | P5-04 |
| Verified-on date and checker on regulations | partial | `regulations.verification` has a level but no date or checker | P5-04 |
| Year-end class handover summary to the next teacher | partial | D-307 covers teacher transfer only | P4-06 |
| Competitions (POPDA, MAPSI, OMI), family invitations and consent, money ledger for activities, collaborative content with credits and AI-use log, private development notes (movement, arts, religious practice) | missing / partial | No entity | Later candidates under D-220 after one owner interview; development notes reuse D-532 statuses |
| Market price ranges from the bab 02 table, without product names (D-550): teacher plans from free to about Rp200.000 a year; school administration packages from free to about Rp460.000 a year for a 220-pupil school; shared AI packages for SD/MI about Rp1.290.000 a semester for up to 10 teachers. Also common market features: teacher journals with mobile supervision, AI document generators, free timetable makers and TKA tryouts; 11 local studies (bab 06); national SD/MI count (≈176k); Renstra 2025–2029 and Inpres 7/2025 | missing in the digest | Only in the source digest; one school administration platform also in `docs/fondasi/school-admin.md` P-01 | `research-digest.md` §2, §7, §11 (RS-10) |
| V-01 lesson-preparation interview | missing | Not referenced in any task | Pilot plan task |

### Curriculum, platforms, fieldwork (`research/curriculum/`, `research/platforms/`, `research/fieldwork/`)

| Topic | Status | Gap | Carrier |
|---|---|---|---|
| 2026/2027 regulation frame, KSP components and five-step cycle | adopted | Evidence columns per component (baseline, target, owner, review date, continue/change/stop) are missing; the starter questions are already in `school-curriculum-guide-2025.json` | P4-11 |
| Document name per school type: KSP (SD/SMP) vs Kurikulum Madrasah (MI/MTs) | missing | SIGRAK says "KSP" everywhere; Profil Jenjang has no label | Profil Jenjang field (D-356), P4-11, RS-46 |
| KSP editor design (versions, Program with baseline/target/review, check results that split rule vs missing data vs suggestion, impact list on rule or CP change, eight test scenarios) | partial | Only the D-209 starter template; P4-11 deferred (D-217) | P4-11 input |
| 38 KOSP practices (SD 8, MI 11, SMP 19; 23 provinces, 7 themes) | missing | Bank Praktik Baik exists as the staff-only `good_practices` table (R2-07), but it has no province, theme, fase/kelas, evidence-status or KSP-link field, and its `level` CHECK allows only `sd`/`mi`, so the 19 SMP cases cannot be stored (D-520) | Owner decides; a migration widening `level` and adding fields, seeded from a draft catalog via `sigrak-data`; map unplugged coding and etnomatematika to D-332 and Market Day to `cocurricular-themes.json` first |
| Six innovation candidates (membaca dengan tujuan, cerita lisan/engklek, air dan sampah, PJOK inklusif …), period/denominator rule, stop rule for form-filling | partial | Not in a catalog or the Program design | P4-11, `good_practices` |
| Portal Praktik Baik index (37 cards) and its structural patterns (theme calendar, post-flood adjustment, evacuation map, peer supervision) | missing | The portal itself is already referenced (`school-curriculum-guide-2025.json`, `policy-innovation-layers.md`) | P4-11 starter template as *Contoh* (D-352) |
| Kudus local rules: Kepgub Jateng 100.3.3.1/5/2026 (Bahasa Jawa textbooks), Perda Kudus 2/2024, EDM for MI | missing | `regional-layers.md:451` says no Jateng decree exists; the Kepgub sets textbooks only. `regulations.json` has no `perda` kind | `sigrak-data`: new kind (or `other`, or a regional kind per D-456); extend the existing madrasah-calendar gap at `regional-layers.md:452` to Kudus |
| 90-day school pilot (1 SD + 1 MI, per-role minutes, thresholds that unlock claims) | partial | No pilot plan; SMP/MTs sites missing (D-520) | New task: `docs/drafts/pilot-plan.md` |
| Field instruments (role interviews, task tests T1–T3, field note sheet) | missing (by design) | SD/MI roles only; field notes already have a home (`problems.source = field_note`, R2-07) | T1–T3 as acceptance scenarios in RS-51, P5-07, P5-08 |

## Inconsistencies found in SIGRAK

| Where | Says | Against | Carrier |
|---|---|---|---|
| D-172, `ifp-classroom.md`, `developer-handbook.md:462`, `docs/pdf/src/` copies | Class summary is formative evidence | D-532 | C1 |
| `product-concept.md:239`, `developer-handbook.md:64`, `docs/pdf/src/product-concept.md:243`, `docs/pdf/src/developer-handbook.md:66`, `docs/drafts/marketing-site/pages/untuk-pengawas.md:51` | Pengawas portal "not sold"; plan named *Sigrak Binaan* | D-500 (buyable, named *Sigrak Pengawas*) | RS-50, RS-52 |
| D-224 | Supervisors never see teacher-level results | D-531 | Rewrite D-224 in place (D-433) |
| D-029, `data-model.md:179` | Per-lesson attendance "later" | D-522 | RS-47 |
| D-018 | SMP/MTs come later | D-520 | Rewrite D-018 in place |
| `data-model.md:36`, `developer-handbook.md:173` | Homeroom teacher sees BK notes | D-522 (summary shared by the Guru BK only) | RS-47 |
| `regional-layers.md:451` | No Jateng decree on Bahasa Jawa | Kepgub 100.3.3.1/5/2026 (textbooks) | `sigrak-data` |
| `good_practices.level`, `problems.level` CHECK | `sd`, `mi` only | D-520 | RS-45 |

## Proposed follow-ups

The owner picks which to open (one interview, `sigrak-interview`):

1. **Fix C1 and the stale decisions now** (small, docs): D-172, D-224, D-018 and `ifp-classroom.md`/`developer-handbook.md` with their Indonesian copies; add the files to RS-53. The SMP/MTs scope line in `ifp-classroom.md` stays with RS-48.
2. **RS-51 input:** evidence chain, counting rules, pilot measures, measurement events, missing status enums (rapor export, handover, family invitation, competition participant), T1–T3 scenarios.
3. **RS-47 input:** attendance events, *belum diperiksa*, late flag, corrections, duty role and view, exit test, cheap scanners, false-reject flow.
4. **New task — class handover** (pilot job 3).
5. **New task — school pilot plan** (Kudus, 90 days, SD/MI + SMP/MTs, evidence pilot).
6. **RS-10:** competitors, studies and market size into `research-digest.md`, an RS-64 row in §17.
7. **Data (owner decides):** IFP activity concepts (120), KOSP practices (38) with the `good_practices` migration, Kudus regulation rows.
8. **Owner decides C2** (sumbangan per child, per-student detail).
