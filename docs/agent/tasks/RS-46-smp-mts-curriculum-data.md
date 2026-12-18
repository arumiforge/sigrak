# RS-46 — SMP/MTs curriculum data (draft)

- **Phase:** R (side task)
- **Status:** done (part a #147, part b #186, part c #197, part d #222); the data stays `draft` until RS-134 (D-619, D-547)
- **Tier:** high (curriculum data, D-542)
- **Owner:** igi/confident-fermi-6o65ds (part d)
- **Agents and skills:** orchestrator, business-analyst (extraction and D-447 pre-check), qa and security (review); skills `sigrak-session`, `sigrak-interview`, `sigrak-data`, `sigrak-review` (D-540)
- **Approver:** owner for the profiles; Tim Validasi SIGRAK for curriculum data (D-541, D-547)
- **Approving PR:** one PR per part; part a: #147; part b: #186; part c: #197; part d: #222
- **Depends on:** RS-45 (done, #141), D-520, D-524, D-618, D-619
- **Can run in parallel with:** RS-73 part d (#143; no shared files, `app/configuration` untouched)
- **Context budget:** large overall, so split into parts a–d (D-556); each part medium (100–200K) with extraction and checks in sub-agents

## Goal

Draft SMP/MTs curriculum data from official sources so SMP/MTs can be built in the R5 slices: Profil Jenjang, CP phase D, structure and JP, TP/ATP, MTs Kemenag subjects, TKA SMP framework, then the D-447 pre-check. `offered` for smp/mts stays false (D-619).

## Interview answers

| Round | Question | Answer | Decision |
|---|---|---|---|
| 1 | Sources for SMP CP phase D and structure | Same as SD: BSKAP 046/H/KR/2025, BKPDM 020/2026, Permendikdasmen 13/2025 Tabel 6–7 | D-620 |
| 1 | Sources for MTs | Same as MI: SK Dirjen 9941/2025, KMA 450/2024 as amended by KMA 1503/2025; general subjects borrow SMP | D-620 |
| 1 | Which part first | a, then b, c, d | D-620 |
| 1 | Profil Jenjang defaults | Agent's proposal (Wali kelas, e-Rapor SMP / RDM, AN+TKA, AKMI MTs to_verify, KBC for MTs, D-522 features on) | D-621 |
| 2 (part b) | Confirm the SMP/MTs TP/ATP format | Approved now; Tim Validasi still reviews the data | D-656 |
| 2 (part b) | "AI-assisted draft" method label | Neutral wording, "Draft by the SIGRAK team" | D-667 |
| 2 (part b) | One citation style for `cp_source` | Keep the per-file styles | D-667 |
| 2 (part b) | Foreign words in Informatika titles | Capitalise before the merge (EYD V) | D-471 |
| 3 (part c) | Seni, Budaya, dan Prakarya in `subjects.json` | Two subjects, `SB` and `PKY`, no shared code | D-670 |
| 3 (part c) | Name of `SB` at SMP/MTs | Per level: "Seni, Budaya, dan Prakarya" in SMP and MTs (the same), "Seni dan Budaya" in SD/MI | D-670 |

## Parts

| Part | Scope | Status |
|---|---|---|
| a | `docs/data/profiles/smp.json`, `mts.json`; CP phase D (general, religion SMP, PAI/Arabic MTs); SMP structure and JP; MTs allocation from KMA 1503 | done (#147) |
| b | TP/ATP `SIGRAK-SMP-2026-R1`, `SIGRAK-MTS-2026-R1` | done (#186) |
| c | MTs Kemenag subjects in `subjects.json`; `docs/data/tka/kerangka-tka-smp.json` (Perka BSKAP 047/H/AN/2025) | done (#197) |
| d | D-447 pre-check of parts a–c (business-analyst), flags in `docs/drafts/data-precheck/` | done (#222) |

## Read first

- `docs/agent/decisions/domain.md`: D-520…D-524, D-447, D-452, D-618, D-620, D-621; `product.md`: D-469, D-619
- `.claude/skills/sigrak-data/SKILL.md`
- Shapes to mirror: `docs/data/profiles/sd.json`, `mi.json`; `docs/data/curriculum/cp-umum-sd-bskap-046-2025.json`; `docs/data/regulations/curriculum-structure-permendikdasmen-13-2025.json`; `docs/data/curriculum/mi-allocation-kma-1503-2025.json`

## Output (part a)

- `docs/data/profiles/smp.json`, `docs/data/profiles/mts.json`, `docs/data/profiles/README.md` (rows)
- `docs/data/curriculum/cp-umum-smp-bskap-046-2025.json`, `cp-pendidikan-agama-smp-bkpdm-020-2026.json`, `cp-pai-bahasa-arab-mts-sk-dirjen-9941-2025.json`, `mts-allocation-kma-1503-2025.json`, `README.md` (rows)
- `docs/data/regulations/curriculum-structure-smp-permendikdasmen-13-2025.json`

## Done when (part a)

- [x] Every file has a source block (title, section, pages, SHA-256 of the source PDF) and `status: draft`
- [x] Profiles validate against the `sd.json`/`mi.json` shape and the app's profile loader tests still pass
- [x] qa review in the PR body; data waits for part d before leaving `draft`

## Part b plan

Format per D-656: the shape of `sigrak-mi-2026-r1.json` (and `sigrak-sd-2026-r1-agama.json`), one file per subject group, one business-analyst agent per file. Validator: `validate_tp_atp.py` in the session scratchpad (checks below); the qa review re-runs the same checks.

| File (`docs/data/curriculum/`) | Version | Subjects (code: JP per year VII–VIII / IX) |
|---|---|---|
| `sigrak-smp-2026-r1-bahasa.json` | SMP | BIN 180/160, BIG 108/96 |
| `sigrak-smp-2026-r1-mipa.json` | SMP | MTK 144/128, IPA 144/128 |
| `sigrak-smp-2026-r1-pp-ips-pjok.json` | SMP | PP 72/64, IPS 108/96, PJOK 72/64 |
| `sigrak-smp-2026-r1-informatika-kka.json` | SMP | INF 72/64, KKA 72/64 (elective) |
| `sigrak-smp-2026-r1-seni.json` | SMP | SB: Seni Musik, Seni Rupa, Seni Tari, Seni Teater, 72/64 each |
| `sigrak-smp-2026-r1-prakarya.json` | SMP | PKY: Budi Daya, Kerajinan, Rekayasa, Pengolahan, 72/64 each |
| `sigrak-smp-2026-r1-agama-1.json` | SMP | PAI, PAKR, PAKT 72/64 |
| `sigrak-smp-2026-r1-agama-2.json` | SMP | PAH, PAB, PAKH 72/64 |
| `sigrak-mts-2026-r1.json` | MTs | QH, AA, FIK, SKI 72/64, BAR 108/96 |

Rules every file follows:
- Top level: `dataset: sigrak_curriculum_topics`, `version_code`, `status: draft`, `scope`, `part`, `source` (CP file and version; allocation file and version: SMP `regulations/curriculum-structure-smp-permendikdasmen-13-2025.json` `STRUKTUR-SMP-PERMENDIKDASMEN-13-2025`, MTs `mts-allocation-kma-1503-2025.json` `ALOKASI-MTS-KMA-1503-2025`), `authoring` (method, `drafted_on: 2026-12-15`, `task: RS-46`, `review: {reviewer: null, status: pending, notes}`), `conventions`.
- Subject: `code`, `name`, `cp_version_code`; religions add `religion`, MTs adds `key` (the CP key); `curation: {status: in_review, since: 2026-12-15, note}`; `allocations`; `topics`. KKA allocations carry `status: elective` and `basis`.
- Allocations: one row per grade 7, 8, 9 (SB and PKY: per grade and `art_branch`, D-458): `phase: D`, `jp_per_week`, `intrakurikuler_jp_per_year`, `kokurikuler_jp_per_year` (from the structure file, recorded only), `s1_jp`, `s1_effective_weeks: 18`, `s2_jp`, `s2_effective_weeks` (18; grade 9: 14). Topics use intrakurikuler JP only.
- Topic: `code` `<version>-<seg>-K<grade>-<nn>` (`seg` = subject code; SB and PKY use the CP element prefix: `SB-MUS`, `SB-RUPA`, `SB-TARI`, `SB-TEATER`, `PKY-BUDIDAYA`, `PKY-KERAJINAN`, `PKY-REKAYASA`, `PKY-PENGOLAHAN`), `grade`, `phase`, `semester`, `order_in_semester`, `element` (names joined by `; `), `sub_element`, `element_codes` (SMP general subjects and PAI; null otherwise), `cp_outcome_codes` (SMP general subjects only), `title`, `cp_text` (the CP outcome text copied exactly; several outcomes joined by a blank line), `atp_code` `ATP-<seg>-K<grade>-BAB-<nn>`, `jp_total`, `jp_per_week`, `week_start`, `week_end` (per semester, from 1), `weekly_distribution`, `learning_objectives` (2–5, `Murid mampu …`), `focus_items` (one per week, `estimated_jp` = weekly JP, `allocation_status: sesuai`, `objective_codes`), `references` (`cp_source`, `book` as the official Buku Siswa for the grade, `book_pages: null`, D-622); SB and PKY add `extras.art_branch`.
- Checks: topics of a semester fill its effective weeks exactly; every TP is linked by a fokus; every content CP outcome of phase D is covered by at least one topic across grades 7–9 (process elements IPA-E2, IPS-E2, MTs Keterampilan Proses/Bahasa are worked into TP and fokus, as in MI); Indonesian text in EYD V; no book page numbers, no invented codes.

## Part c plan

Two business-analyst agents in parallel (different files), then backend for the tests that count or resolve subjects.

**c1 — `docs/data/curriculum/subjects.json`** (D-618, D-620, D-670):
- `levels` gains `smp` and `mts` where the subject is in the SMP structure (Permendikdasmen 13/2025 Tabel 6–7) or the MTs allocation (KMA 1503/2025 Tabel 6–8): PP, BIN, MTK, PJOK, BIG, SB, KKA (both); the six religions (SMP only); QH, AA, FIK, SKI, BAR (MTs). IPAS, BJW, KTB, SSD stay SD/MI.
- New codes, levels `smp` and `mts`: `IPA` "Ilmu Pengetahuan Alam", `IPS` "Ilmu Pengetahuan Sosial", `INF` "Informatika" (compulsory), `PKY` "Prakarya" (compulsory; branches Budi Daya, Kerajinan, Rekayasa, Pengolahan, D-458); default teacher `subject_teacher`.
- `SB` gets a per-level name (`level_names`: smp and mts "Seni, Budaya, dan Prakarya", D-670); the importer ignores the field until the code task below.
- Aliases from the structure and allocation keys (`ipa`, `ips`, `informatika`, `koding_kecerdasan_artifisial`, `sejarah_kebudayaan_islam`, …); no alias may match two subjects, so `seni_budaya_prakarya` stays out of the aliases.
- KKA: `grades` add 7–9 and its `delivery.source` cites Tabel 6–7 note c and the MTs tables; BIG's SD/MI transition is untouched.
- Conventions and note updated: levels list, SMP/MTs subjects taught by subject teachers (the profiles' homeroom rules apply), `level_names`.

**c2 — `docs/data/tka/kerangka-tka-smp.json`**: the shape of `kerangka-tka-sd.json` (`dataset: tka_framework_smp`, `version_code: TKA-SMP-PERKA-047-H-AN-2025`, `level: SMP/MTs/sederajat`, `grade: 9`, `status: draft`), every value from Perka BSKAP 047/H/AN/2025 (SMP chapters) and Kepmendikdasmen 56/2026 with section and printed page; official sample questions not copied; `docs/data/tka/README.md` row if the folder has one.

**c3 — tests (backend):** subject counts and SMP/MTs subjects in `tests/functional/curriculum/import.spec.ts`; `policy_profile.spec.ts` stays as is, since `SubjectsForGrade` lists only subjects with imported allocations and SMP/MTs have none yet.

## Output (part c)

- `docs/data/curriculum/subjects.json` and its `README.md` row; `docs/data/tka/kerangka-tka-smp.json`; the SB name in `sigrak-smp-2026-r1-seni.json` (D-670); `tests/functional/curriculum/import.spec.ts`; D-670.

## Done when (part c)

- [x] D-670 recorded before the data.
- [x] `subjects.json` passes the importer's rules, no alias matches two subjects, the curriculum tests pass.
- [x] `kerangka-tka-smp.json` has `status: draft`, a source block with SHA-256 and a section and page on every value; no official sample question copied.
- [x] qa and security reports and the business-analyst pre-check of the diff in the PR body; findings fixed or listed in *Follow-ups*.

## Done when (part b)

- [x] The nine files of the table exist, `status: draft`, subjects `curation.status: in_review` (D-656).
- [x] The validator passes on every file with 0 errors and 0 warnings; qa re-runs the checks independently.
- [x] qa and security reports and a business-analyst data pre-check of the diff are in the PR body; findings fixed or listed below.

## Result

**Part a (#147):** seven draft files — `smp.json`, `mts.json`; CP Fase D for 17 general SMP subjects (71 outcomes, all matched word for word by qa), six SMP religions (32 outcomes, transcribed from page images of the scanned BKPDM 020/2026), five MTs Kemenag subjects (36 outcomes); SMP JP tables (Tabel 6–7, sum checks pass) and MTs allocation (KMA 1503 Tabel 6–8, from page images). Printed source errors are kept as printed and listed in each file (`source_anomalies`, `source_quirks`, `open_points`) for part d. `policy_profile.spec.ts` now resolves SMP/MTs. qa: pass with notes at `3617f99e`; notes 1–3 and 5 fixed or documented.

**Part b (#186):** nine draft files, 600 topics, 1,850 TP, 2,912 fokus.

| File | Topics | TP | Fokus |
|---|---|---|---|
| `sigrak-smp-2026-r1-bahasa.json` (BIN, BIG) | 35 | 122 | 208 |
| `sigrak-smp-2026-r1-mipa.json` (MTK, IPA) | 48 | 161 | 208 |
| `sigrak-smp-2026-r1-pp-ips-pjok.json` | 57 | 202 | 312 |
| `sigrak-smp-2026-r1-informatika-kka.json` | 46 | 138 | 208 |
| `sigrak-smp-2026-r1-seni.json` (four branch tracks) | 72 | 212 | 416 |
| `sigrak-smp-2026-r1-prakarya.json` (four branch tracks) | 96 | 230 | 416 |
| `sigrak-smp-2026-r1-agama-1.json` (PAI, PAKR, PAKT) | 74 | 239 | 312 |
| `sigrak-smp-2026-r1-agama-2.json` (PAH, PAB, PAKH) | 52 | 160 | 312 |
| `sigrak-mts-2026-r1.json` (QH, AA, FIK, SKI, BAR) | 120 | 386 | 520 |

Reviews: qa pass with notes, security pass, data pre-check of the diff pass with notes (6 flags); findings fixed in the PR or listed below. Open points for Tim Validasi and part d (also in the files' `conventions`, `curation.note` or `open_points`):
- Topic order, themes and the spread of CP items over grades are SIGRAK drafts, not yet matched to the Buku Siswa chapters; book titles, publisher (Kemendikbudristek or Kemendikdasmen) and editions are unchecked (D-622).
- Printed CP quirks stay in `cp_text` (e.g. "persaman", "aptis", "siifat-sifat", BAR theme patterns); the religion CP file is `verified: false`, so `cp_text` is rebuilt if part d corrects it.
- Content beyond the CP wording to confirm: IPA (asam-basa-garam, reproduksi, ekskresi, listrik statis), Seni genres and traditional dance under E1/E5, PJOK sport choices (swimming needs a pool), Hindu/Buddha/Khonghucu names and pinyin, SKI scholars (Ayyubiyah), QH tajwid split; safety of PKY Pengolahan and Rekayasa activities.
- Uneven element weight in Seni (Musik E4, Teater E3/E5); grade 9 semester 2 (14 weeks) is dense in BIN, BIG and IPA.
- EYD V: foreign terms that cannot be italicised in JSON (microgreens, PE terms, BIG titles in English); Pali diacritics need one rule; PAI term spellings; "kebinekaan" (KBBI) vs printed "kebhinekaan".
- INF-E3/E4 and KKA-E3/E4 have no Fase D CP text, so those topics link to E1; PP grade 8 cites no law for the hierarchy of regulations (UU 12/2011 amended).
- MTs Akidah Akhlak IX: KMA 1503 Tabel 8 prints 64 intrakurikuler, 32 kokurikuler and a total of 64.

**Part c (#197):** `subjects.json` now 26 subjects for SD, MI, SMP and MTs: new `IPA`, `IPS`, `INF`, `PKY` (SMP and MTs); the six religions add SMP; QH, AA, FIK, SKI, BAR add MTs; PP, BIN, MTK, PJOK, SB, BIG, KKA cover all four levels (KKA grades 5–9); SB `level_names` "Seni, Budaya, dan Prakarya" for SMP/MTs (D-670); aliases for the structure and allocation keys. `kerangka-tka-smp.json` (draft): Bahasa Indonesia (3 competencies, 11 sub-competencies, text rules) and Matematika (4 elements, 10 sub-elements, 24 scope items, 3 cognitive levels), duration, score range and categories, sample metadata only; the decree gives no item count or content split, so those fields of the SD file are left out (noted in the file); printed quirks in `source_quirks`. Reviews: qa pass with notes, security pass with notes, data pre-check of the diff pass with notes (4 low flags); fixes in the PR, the rest in *Follow-ups*.

**Part d (#222):** six business-analyst pre-checks run in parallel (D-447, D-442), reports in `docs/drafts/data-precheck/` with an index row each in its `README.md`. 0 high, 15 medium and 59 low flags; no data file changed. Handling recorded in D-683.

| Report | Data set | High | Medium | Low |
|---|---|---|---|---|
| `smp-cp-structure.md` | SMP CP Fase D (71 outcomes), structure Tabel 6–7 (90 printed values) | 0 | 0 | 8 |
| `smp-religion.md` | SMP religion CP (32 outcomes, scan), TP/ATP `agama-1`, `agama-2` | 0 | 3 | 14 |
| `mts-cp-allocation.md` | MTs CP (SK 9941), allocation (KMA 1503 Tabel 6–8), TP/ATP MTs | 0 | 1 | 9 |
| `smp-topics-bahasa-mipa-sosial.md` | TP/ATP BIN, BIG, MTK, IPA, PP, IPS, PJOK | 0 | 4 | 9 |
| `smp-topics-inf-kka-seni-prakarya.md` | TP/ATP INF, KKA, SB, PKY | 0 | 3 | 7 |
| `smp-mts-profiles-subjects-tka.md` | profiles, `subjects.json` SMP/MTs, TKA SMP, data READMEs | 0 | 4 | 12 |

Every CP outcome matches its decree word for word, every `cp_text` equals its cited outcome, every JP value matches Tabel 6–7 and KMA 1503 Tabel 6–8, and every semester fills its weeks. Verdicts on part a–c open points: the BKPDM 020/2026 SMP transcription matches the scan, so it can be marked verified; MTs Akidah Akhlak IX stays 64 + 32 = 96 (the printed total 64 is the error); IPA asam-basa-garam, reproduksi, ekskresi and listrik statis are inside CP 1.1; grade 9 semester 2 is only slightly dense in BIN (IPA grade 9 semester 1 is the densest); INF-E3/E4 and KKA-E3/E4 have no Fase D text in 046, so linking to E1 stands; the "SMP/MTs" titles of Tabel 6–7 fit D-620 if the reason is written down (KMA 1503 never says MTs general subjects follow the SMP rows; intrakurikuler JP agree, kokurikuler differs).

Open points for the owner and Tim Validasi (RS-134):
- **SB name next to PKY (D-670):** in 13/2025 Tabel 6–7 and KMA 1503, "Seni, Budaya, dan Prakarya" names the whole row of eight choices, so on `SB` alone it suggests SB contains Prakarya. Options in the reports; the agents recommend giving both codes the row name with the branch always shown, or "Seni dan Budaya" for SB with the row name as a group label.
- **KKA `cocurricular` at SMP/MTs:** Kepmendikdasmen 127/P/2025 (D.2, B.3; PDF pp. 5–6) and 13/2025 Pasal 32A allow it at SMP; KMA 1503 treats KKA at MTs only as an elective subject, and whether 127/P applies to madrasah is open. The 127/P extract's `level` and KKA's `delivery.source` say SD/MI only.
- **Content outside Fase D:** Fikih K8-04 wakaf (Fase E in SK 9941, though SMP PAI Fase D 4.4 in BKPDM 020/2026 p. 8 includes wakaf), PAI grade 8 halal/haram animals (Fase C), Katolik grade 7 gender equality (Fase E), PP grade 8 fokus "sumber dari segala sumber hukum" (Fase E) and "Lembaga negara" (Fase F); remove or keep as marked enrichment.
- **Process elements:** IPA-E2 and IPS-E2 (7 outcomes) live only in TP text; link them explicitly, for SMP and MI alike?
- **Safety and consent:** a safety note for PKY Pengolahan and Rekayasa (frying, wax, used oil, food hygiene; REKAYASA-K9-07 has no safety fokus); a consent note when pupils' videos are shared in Seni, INF and KKA; PJOK-K8-06 swimming needs a dry-land default.
- **Spelling:** one rule for religious terms (Pali/Sanskrit diacritics, pinyin, PAI terms), "wihara" or "vihara", asmaulhusna names, "proyek" or "projek"; "kebinekaan" (KBBI) only occurs in the PP file. A teacher of each religion checks the names SIGRAK added (Hindu Nibandha texts, Gandhi as "tokoh pembaru").
- **Profiles:** the SMP KBC default is copied from SD (D-368 covers SD only); RDM, AKMI and the 6 JTM for the MTs homeroom teacher have no official source; Bahasa Jawa is SMP/MTs muatan lokal in the Jawa Tengah calendar but BJW is SD/MI only; the guru wali role (Permendikdasmen 6/2026 Pasal 18) is not modelled.
- **Books and timing:** book titles, publishers and editions are unverified and in three formats (D-622); MTK Transformasi and Peluang (TKA scope) sit in grade 9 semester 2, possibly after the TKA date.

**Follow-ups:**
- **RS-134 (high):** the owner, then Tim Validasi, decide the part d open points in *Result*; a data task applies the correction flags of the six part d reports, the README rows and the stale notes listed here; data leaves `draft` only after that (D-619, D-547).
- **RS-135 (medium):** the code follow-ups below (`level_names`, default teacher per level, allocation row mapping, PKY branches in `artBranchByLabel`, `cp_outcome_codes`, importers for the new datasets, `homeroom_jtm_default` type).
- Code task (medium), with the importer task below: store and show `level_names` (subject name per level, display text only, never an alias); a default teacher per level (at SMP/MTs every subject goes to a guru mapel, while `default_teacher` is `class_teacher` for PP, BIN, MTK, SB, KKA, read by `app/curriculum/subjects_for_grade.ts`); map the allocation rows `seni_budaya_prakarya` to SB+PKY and `pendidikan_agama` to the six religions.
- Outside part b's files: `docs/data/curriculum/README.md` needs rows, counts and SHA-256 for the nine files; `docs/data/profiles/smp.json` and `mts.json` still say the TP/ATP are not written yet (`tp_atp_defaults[].source`).
- Importer code task: `artBranchByLabel` (`app/curriculum/types.ts`) knows only the Seni branches, so the PKY branch labels throw; `cp_outcome_codes` is not stored; SB and PKY tracks against the single `seni_budaya_prakarya` structure row; entries in `defaultCurriculumFiles` only once subjects are `curated` (D-364).
- D-667: the nine part b files say "Draft by the SIGRAK team"; `sigrak-mi-2026-r1.json` and `sigrak-sd-2026-r1-agama.json` still say "AI-assisted draft" (low-tier follow-up, outside part b's files).
- Code task (medium): importers for the new datasets (`cp_umum_smp`-style keys, `curriculum_structure_smp`, `mts_allocation`) and their entries in `defaultCurriculumFiles`; `ProfileVersion.homeroom_jtm_default` typed `number | null`.
- D-522 features (QR and per-lesson attendance, poin tata tertib, BK, face attendance) have no field in the profile shape; they belong in the configuration registry per level (RS-73…RS-77) and RS-47's designs.
- RS-134: write down in the SMP structure file why MTs takes its JP from KMA 1503 although Tabel 6–7 say "SMP/MTs" (part d verdict); Tim Validasi confirms KMA 1503's legal basis and the Akidah Akhlak IX total of 96.

## Next session

None: RS-46 is done. The flags go to RS-134 and the code follow-ups to RS-135.
