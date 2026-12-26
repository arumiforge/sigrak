# Decisions — Domain

Education rules and data: curriculum (CP, TP, ATP, JP, subjects and catalogs), religious education, TKA and assessment rules, report cards, calendars, supervision instruments, regulations and the registry, taxonomy and the layer model, Profil Jenjang, reference data and its validation.

Part of the decision log; [`DECISIONS.md`](../DECISIONS.md) is the guide to the area files and keeps *Removed IDs*. Entries in ID order, newest at the bottom; only what applies now, no history notes (D-433).

Format: `D-NNN — Title` · Status (accepted / open) · Date · Decision · Reason.

---

### D-030 — TKA figures and scoring
Accepted · 2026-10-30
Figures come from a bundled set (SVG) chosen by id. Cube stacks are drawn from a height map with three.js, and the view keys are computed by code. There are no AI images. PGK MCMA and PGK Kategori get partial credit, normalised to the TKA SD range 0–100 and shown as a practice estimate.
Reason: owner's choice. AI is unreliable at spatial reasoning and image generation.

### D-032 — Class teachers and special subject teachers
Accepted · 2026-10-30
SD/MI has guru kelas (homeroom) and guru mapel. Guru mapel subjects by default: PJOK, Muatan Lokal (Bahasa Jawa), Bahasa Inggris, Pendidikan Agama. Every other subject defaults to the homeroom teacher. The operator can reassign per class.
Reason: owner's description of SD staffing.

### D-034 — SD religion subjects: six religions in v1
Accepted · 2026-10-30
SD offers Pendidikan Agama dan Budi Pekerti for Islam, Kristen, Katolik, Hindu, Buddha, and Khonghucu as separate subjects. The CP source is Kepka BKPDM No. 020 Tahun 2026, Lampiran I. It was transcribed from the scanned copy, because no text version exists, and must be verified before import. PAI keeps its KM-SD-2026-R2 data, which already follows 020/2026. For the other five religions the team builds topics, TP, ATP, fokus, and JP from the CP: AI-assisted drafts. Allocation is 3 JP per week, as for PAI.
Reason: owner's choice; official decree supplied by the owner.

### D-035 — MI uses the Kemenag PAI subjects and Bahasa Arab
Accepted · 2026-10-30
MI teaches Al-Qur'an Hadis, Akidah Akhlak, Fikih, Sejarah Kebudayaan Islam (grades 3–6), and Bahasa Arab instead of one PAI subject. CP comes from SK Dirjen Pendis No. 9941 Tahun 2025, the latest found. The structure and JP come from KMA 450/2024 as amended by KMA 1503/2025. The team builds topics, TP, ATP, fokus, and JP for these subjects.
Reason: owner's choice; the latest official documents found on 2026-10-30.

### D-037 — Religion scope details
Accepted · 2026-10-30
(1) Pendidikan Kepercayaan terhadap Tuhan YME is not in v1. (2) MI's Kemenag subjects (Al-Qur'an Hadis, Akidah Akhlak, Fikih, SKI, Bahasa Arab) are taught by guru mapel.
Reason: owner's decisions.

### D-038 — MI allocation confirmed from the official KMA 1503/2025
Accepted · 2026-10-30
The MI subject structure and JP come from KMA 1503 Tahun 2025, Lampiran II, BAB III B, Tabel 1–5 (pp. 28–31), read from the official scanned copy supplied by the owner. Data: `docs/data/curriculum/mi-allocation-kma-1503-2025.json` (`ALOKASI-MI-KMA-1503-2025`), `verified: true`. 36 weeks per year (32 in grade VI), 1 JP = 35 minutes. Required intrakurikuler totals: I 1,044 · II 1,116 · III–IV 1,368 · V 1,368 · VI 1,216 JP per year; kokurikuler 108 (I–V) and 96 (VI). Koding dan Kecerdasan Artifisial is an elective in grades V–VI. Muatan lokal is 72–216 JP per year (64–192 in grade VI), and a madrasah may add up to 6 JP per week. Only an official-channel copy of SK 9941/2025 is still open.
Reason: the official decree is now archived in `docs/sources/`; every figure was checked against the scan and the decree's printed totals.

### D-039 — MI CP row shape and Arabic passages
Accepted · 2026-10-31 · P2-02
MI CP rows use the SD shape (`element`, `sub_element`, `text`) plus `lead_in`, `element_intros`, and for Bahasa Arab `arabic_passages[] {pdf_page, text}`. Arabic stays inline in `text`. UIs and PDFs render `text` with bidi isolation, or show `arabic_passages` as separate RTL blocks.
Reason: one import shape for SD and MI CP, and no text is lost.

### D-041 — TKA 2026 categories and the Istimewa predicate
Accepted · 2026-10-31 · P2-03 · refines `content-engine.md`
TKA SD/MI results use three categories (Baik, Memadai, Kurang) and an Istimewa predicate for scores ≥ 95, shown as "Baik-Istimewa" (Kepmendikdasmen 56/2026).
Reason: the 2026 decree changed the rule.

### D-042 — TKA scoring wording
Accepted · 2026-10-31 · P2-03 · keeps D-030
The ministry describes classical scoring on 0–100 (two decimals). PGK partial credit is still unpublished, so D-030's partial credit stays a practice estimate, but the UI may describe official scoring more precisely.
Reason: new official statements since the draft was written.

### D-043 — AN items inside TKA
Accepted · 2026-10-31 · P2-03
From 2026, AN literasi items are part of the Bahasa Indonesia test and AN numerasi items are part of Matematika (Kepmendikdasmen 56/2026 BAB IV D). The data lists their competencies as observed only.
Reason: official 2026 sample sets include these items.

### D-044 — Matematika items are tagged by cognitive level
Accepted · 2026-10-31 · P2-03
A Matematika item stores a scope point (element → sub-element → scope) and a cognitive level (Pengetahuan dan Pemahaman, Aplikasi, Penalaran) with its thinking process.
Reason: that is the framework's own tagging dimension (Perka BSKAP 047/H/AN/2025).

### D-045 — PGK Kategori labels
Accepted · 2026-10-31 · P2-03
Allowed label pairs: Benar/Salah, Sesuai/Tidak Sesuai, Setuju/Tidak Setuju. Mendukung/Tidak Mendukung is dropped, because it was not found in the SD sources.
Reason: follows the decree and the official samples.

### D-046 — TKA duration is configurable
Accepted · 2026-10-31 · P2-03
The default is 75 minutes per subject (2026). It was 60 minutes in 2025, so the duration is stored per framework year.
Reason: the value changes between years.

### D-047 — Default form mix for a 30-item package
Accepted · 2026-10-31 · P2-03
The default form mix follows the official sample sets: Bahasa Indonesia 16 PG / 6 PGK MCMA / 8 PGK Kategori; Matematika 18 PG / 3 MCMA / 9 Kategori. PGK MCMA has 3 statements with 2 correct. This is not an official blueprint.
Reason: the closest official reference available.

### D-089 — TKA in SIGRAK is a practice simulation
Accepted · 2026-10-31 · P2-03 · frames D-041…D-047
TKA in SIGRAK is a practice simulation for student drill, and it does not have to match the official TKA exactly. The official framework (`docs/data/tka/kerangka-tka-sd.json`) is a reference for item style: competencies, forms, stimulus rules, and cognitive levels. It is not a compliance target. Duration (75 min), item count (30), the category limits (50; 76,67), the Istimewa predicate, and scoring are practice defaults that teachers can change. Nobody needs to look for official sources for the `confidence: secondary` values.
Reason: owner's decision ("tka disini hanya simulasi … soal2 nya mirip tka untuk latihan drill siswa").

### D-111 — AN competencies in Paket Soal TKA
Accepted · 2026-10-31
The Paket Soal TKA wizard offers the AN literasi membaca competencies (Bahasa Indonesia) and AN numerasi competencies (Matematika) next to the TKA competencies, as in the 2026 official sample sets.
Reason: owner's decision; practice should cover what students meet (D-089).

### D-112 — Reviewer recorded as Tim Validasi SIGRAK
Accepted · 2026-12-12 · refines D-037 (3)
Curriculum datasets record the reviewer as "Tim Validasi SIGRAK", with the review date, instead of individual teacher names and schools. A set the owner signed off before the Tim Validasi re-check records "Pemilik SIGRAK" (D-547).
Reason: owner's decision.

### D-113 — Tim Validasi SIGRAK reviews religion data
Accepted · 2026-12-12
Tim Validasi SIGRAK reviews and signs off the religion and MI curriculum data. A teacher of the same religion or subject is not required. The dataset records "Tim Validasi SIGRAK" and the review date (D-112). Until the console Validator exists the owner signs off instead, and Tim Validasi re-checks there (D-547).
Reason: owner's decision.

### D-115 — CP source errors
Accepted · 2026-10-31
The Khonghucu "(孔)" in the SD CP stays as printed; the owner confirmed it is fine.
Reason: owner's decision.

### D-126 — Kurikulum Berbasis Cinta in the v1 RPM for MI
Accepted · 2026-10-31
For MI schools, the v1 RPM template adds two fields, following the KBC guide (KMA 512/2026, D-359). *Tema KBC* is one or more of the five Panca Cinta themes. *Materi Insersi* is the values inserted. The AI weaves both into TP, activities, and assessment. The fields appear for every MI subject, because the guide applies to all learning in madrasah, and they do not appear for SD. There is no new subject and no JP change.
Reason: owner's decision.

### D-127 — MI CP shows the printed text, with reviewer notes
Accepted · 2026-10-31 · P2-02
The MI CP outcome text and `arabic_passages` show the decree as printed again, including خَالِيْ, كَمْ السَّاعَةُ, the repeated "berupa kritik sosial", and madarasah, peyelidikan, kongkrit. Each such row carries `review_notes[]` (9 rows) for the reviewers. The notes are never shown to teachers or students. A correction needs the owner's approval. The Khonghucu "(孔)" decision in D-115 is unchanged.
Reason: owner's decision.

### D-140 — Religion TP/ATP in the data-model shape
Accepted · 2026-10-31 · P2-09
The data is stored in the data model's English-keyed shape (`topics`, `learning_objectives`, `focus_items`, `focus_item_objectives`), not in the legacy row shape.
Reason: matches the target schema directly.

### D-141 — Religion allocation follows PAI
Accepted · 2026-10-31 · P2-09 · follows D-034
3 JP per week, 5 topics per semester (54/54 JP, 54/42 in grade 6), and one fokus per week of 3 JP.
Reason: same allocation as PAI.

### D-146 — MI topics count intrakurikuler JP only
Accepted · 2026-11-01 · P2-10 · follows D-038
MI topics use the intrakurikuler JP from KMA 1503/2025: 2 JP per week, 4 topics per semester (36/36 JP, 36/28 in grade 6), and one fokus per week. Kokurikuler JP stay with the Kokurikuler module.
Reason: RPM scheduling counts intrakurikuler JP only.

### D-147 — MI subject codes and JP
Accepted · 2026-11-01
MI subject codes are QH, AA, FIK, SKI and BAR. MI topics carry intrakurikuler JP only.
Reason: owner's decision.

### D-155 — Special-education religion CP in scope
Accepted · 2026-11-01 · changes the v1 scope in `religious-education.md`
Inclusive schools need the special-education CP (Lampiran II of BKPDM 020/2026). It is transcribed for the six religions in the same shape as the SD religion CP and reviewed by Tim Validasi SIGRAK (D-113).
Reason: owner's decision; target schools include inclusive schools.

### D-169 — School directory from the Kemendikdasmen reference site
Accepted · 2026-11-03 · P5-03f · owner's choice
A separate reference table, `school_directory_entries` (NPSN, name, level, address, village, district, region), holds SD and MI from referensi.data.kemendikdasmen.go.id. It starts with Kabupaten Kudus only (`docs/data/schools/kudus.json`, 570 schools). The data is fetched by hand with `scripts/school-directory/fetch.cjs` and loaded with `school-directory:import <file>`, which is idempotent by NPSN. When staff type an NPSN in the console's school form, empty fields are filled from it. Directory rows are not tenants; a school becomes a tenant only when staff create it.
Reason: there is no official public API (2026-11-03 search), and filling a school from its NPSN saves typing and typos. Kudus is the pilot region (D-018); other regencies can be added with the same script.

### D-203 — Official 2025 documents as SD/MI data in `docs/data/regulations/`
Accepted · 2026-11-08 · P4-03 · owner's choice
The eight official documents supplied in `docs/dokumen-resmi/` are moved unchanged to `docs/sources/` under descriptive names, and listed in `docs/sources/README.md`. The JSON files keep the original path in `source.received_as`. Their SD/MI parts (SD, MI, Fase A–C, plus rules shared by all levels) are stored as one JSON file per document in `docs/data/regulations/`. Each file has `status: draft`, source metadata (title, number, year, file, SHA-256), and PDF page references on every item. Tim Validasi SIGRAK checks them before import (D-113). What the final docs need is listed in `docs/drafts/dokumen-resmi-sd-mi.md`. The owner approves those changes before anything in `docs/final/` changes.
Reason: the same draft, source-quoted, page-referenced shape as `docs/data/curriculum/`, kept apart because these are rules and guides rather than CP or allocation rows.

### D-204 — Optional SD content: Bahasa Inggris and IPAS in grades 1–2, Tata Boga
Accepted · 2026-11-08 · P4-03 · owner's choice
Permendikdasmen 13/2025 has no Bahasa Inggris in grades 1–2. SIGRAK keeps the KM-SD-2026-R2 Bahasa Inggris topics for grades 1–2 as content a school can switch on, off by default. IPAS in grades 1–2 (also not in the structure; IPAS starts in grade 3) is optional in the same way. When a school switches either on, it is not a required rapor subject: it carries no rapor grade unless the school chooses to report it. KM-SD-2026-R2 has no IPAS topics for grades 1–2, so they still have to be written. Keterampilan Tata Boga becomes a school-optional muatan lokal. The SD muatan lokal cap of 72 JP per year (64 in grade 6) still applies per school. MI keeps 72–216 JP (KMA 1503/2025).
Reason: schools that teach these keep using them, without making them look compulsory. Resolves C1 and C2 in `docs/drafts/dokumen-resmi-sd-mi.md`.

### D-205 — Rapor v1: ekstrakurikuler row; descriptions from formative highs and lows
Accepted · 2026-11-08 · P4-03 · owner's choice
(1) The v1 rapor shows ekstrakurikuler per student (activity and qualitative description). The Dapodik sync is in v1 as an add-on (D-654). (2) Formative scores never appear as rapor grades. The competency description per subject is drafted from the highest and lowest TP achievement in the formative results.
Reason: Panduan Pembelajaran dan Asesmen lists ekstrakurikuler among the rapor minimum and asks for the highest and lowest achievement in the description; formative stays out of grades.

### D-206 — Written tests in Fase A are optional
Accepted · 2026-11-08 · P4-03 · owner's choice
For grades 1–2, Bank Soal still offers written items as an option. The guide recommends observation and performance in Fase A, but SIGRAK does not block written tests.
Reason: the guide does not recommend written tests in Fase A, but some schools still use them.

### D-207 — 7 KAIH label "Tidur Cepat"
Accepted · 2026-11-08 · P4-03 · owner's choice
The seventh habit of Gerakan 7 KAIH is labelled "Tidur Cepat". "Tidur tepat waktu" is used only as its explanation.
Reason: Panduan Kokurikuler uses both. The label follows the main text.

### D-209 — KSP: free format, with a starter template
Accepted · 2026-11-08 · P4-03 · owner's choice
The KSP format is free (Panduan KSP), so SIGRAK provides a starter KSP template that each school adapts. The template follows the guide's components and five-step cycle, and nothing in it is mandatory.
Reason: gives schools a head start without imposing a uniform format.

### D-210 — The product follows the 2025–2026 rules
Accepted · 2026-11-08 · P4-04 · owner's choice
Every new rule found in P4-04 (`docs/drafts/administration-features.md` §1) is applied to SIGRAK: the rapor has the 12 minimum components of Panduan Pembelajaran dan Asesmen 2025; kokurikuler is assessed on the 8 dimensi profil lulusan (Permendikdasmen 10/2025, 13/2025); ekstrakurikuler with Pramuka or another kepanduan is offered (13/2025 Pasal 22); teacher workload counts JTM under Permendikdasmen 11/2025 and KMA 736/2026; class agreements and positive discipline follow Permendikdasmen 6/2026; teachers reflect at least once a semester; transfers follow Permendikdasmen 3/2025; the UI term for students follows Permendikdasmen 1/2026 ("murid"). The final docs and the glossary are updated in a follow-up task.
Reason: the owner wants the app aligned with the current rules, which every SD/MI is checked against.

### D-212 — Wali kelas JTM default: 2 for SD, 6 for MI
Accepted · 2026-11-08 · P4-04 · owner's choice
The workload calculation counts wali kelas as 2 JTM in SD (Kepmendikdasmen 221/P/2025) and 6 JTM in MI (KMA 736/2026) by default. A school can change these values and the other extra-duty values.
Reason: the two ministries differ, and regional practice varies.

### D-223 — Supervision scales and bands
Accepted · 2026-11-08 · P4-12 · owner's choice
Classroom observation (S-08 and variants) uses the 3 Ruang GTK levels: Belum dilakukan, Dilakukan tetapi belum efektif, Dilakukan dan efektif (Perdirjen GTK 7607/2023). Document reviews (S-02…S-06, S-14) use 1–4 with a short descriptor per item. Checklists (S-01, S-15) keep 0/1/2 from the owner's sample. Final value bands follow the sample (91–100 Sangat Baik, 81–90 Baik, 71–80 Cukup, below 71 Kurang), and a school can change them. Items not applicable or not seen are left out of the total.
Reason: the observation scale carries over to Ruang GTK; descriptors make reviews consistent; the bands match local practice.

### D-227 — Subject catalogue file
Accepted · 2026-11-08 · P5-03c
`docs/data/curriculum/subjects.json` (`status: draft`) is the source of `subjects`: code, name, kind, default teacher, religion, level, and aliases, plus regional local content defaults (Kudus: Bahasa Jawa, 2 JP per week). Other files name subjects by code, name, or alias; matching ignores case, punctuation, and spaces, and an unknown subject makes the file invalid. Codes follow the KM-SD-2026-R2 topic IDs (`PP`, `BIN`, `MTK`, `IPAS`, `PJOK`, `BIG`, `BJW`, `PAI`, `KKA`, `KTB`, `SSD`) and the religion and MI TP/ATP files. Seni dan Budaya is one subject `SB`, and the five codes its topic IDs use (`MUS`, `SM`, `SMU`, `SR`, `SRP`) are aliases. Seni Suara Daerah (`SSD`) is school-optional muatan lokal for SD until the owner decides C5 of `docs/drafts/curriculum-source-check-2026.md`; it is not a region default.
Reason: KM-SD-2026-R2 has no subject code field, and every source names subjects differently.

### D-228 — Subject defaults not covered by D-032
Accepted · 2026-11-08 · P5-03c · extends D-032, D-035, D-452
The MI Kemenag subjects and Bahasa Arab default to a guru mapel, as Pendidikan Agama does for SD. Keterampilan Tata Boga, a muatan lokal (D-204), defaults to a guru mapel like Bahasa Jawa. `subjects.religion` is set only for the six SD religion subjects; the MI subjects are taken by every MI student, so it stays NULL.
Reason: `subjects.default_teacher` and `religion` are NOT NULL or meaningful for every subject; the operator can still reassign (D-032).

### D-230 — A class's subjects
Accepted · 2026-11-08 · P5-03c · implements D-204 and the data model's `region_subjects`/`school_subjects`
A class takes the compulsory subjects with an intrakurikuler allocation for its grade in the level's structure version, plus the region's local content unless the school switches it off, plus anything the school switches on (optional content is off by default and outside the rapor unless `in_report`). A school cannot switch off a compulsory subject. A `school_subjects` row for one grade wins over the every-grade row. The SD structure file's `version_code` was changed to the data model's `STRUKTUR-SD-PERMENDIKDASMEN-13-2025`.
Reason: one rule set for P5-03d (default teaching assignments) and later the timetable and rapor.

### D-231 — Seni Suara Daerah is school-optional muatan lokal
Accepted · 2026-11-08 · P5-03c · owner's choice
Seni Suara Daerah (`SSD`, KM-SD-2026-R2) is imported as optional muatan lokal for SD that a school switches on in `school_subjects`; it is off by default and is not a region default. Its CP and JP stay `draft` until Tim Validasi SIGRAK reviews them (D-113).
Reason: owner's choice; the CP is a system draft marked "PERLU VERIFIKASI".

### D-232 — Muatan lokal cap warns, for now
Accepted · 2026-11-08 · P5-03c · owner's choice · provisional
When a school's muatan lokal (Bahasa Jawa, Tata Boga, Seni Suara Daerah, or other local subjects) goes over the SD cap of 72 JP per year (64 in grade 6, D-204), SIGRAK warns and does not block. The owner will revisit this once field practice is clear. The check itself is built with the operator pages that switch subjects on (P5-03d or later).
Reason: owner's choice; practice in schools is not settled yet and may change.

### D-234 — Tata Boga grade 6 semester 2 trimmed to 28 JP
Accepted · 2026-11-08 · P5-03c · owner's choice
Keterampilan Tata Boga grade 6 semester 2 (`KM-SD-2026-R2-KTB-K6-04`) has 34 JP over weeks 1–17 in the source, but that semester has 14 effective weeks. SIGRAK trims it to 28 JP (14 weeks × 2 JP, weeks 1–14, 14 JP per fokus).
Reason: owner's choice; the source is kept byte-for-byte (P5-03g) and the topic must fit its semester.

### D-253 — National holidays: one central read-only table
Accepted · 2026-11-09 · P5-03i · owner's choice, refines the data model's `calendars`
`national_holidays` (`date`, `name`, `kind` ∈ {`national_holiday`,`joint_leave`}, `decree`, `academic_year`, `is_provisional`) sits outside `calendars` and is merged into every calendar view, even when a school has no calendar yet. Tim SIGRAK updates it in the console each year when the new SKB is out (usually September). Years not yet covered by an SKB get the fixed-date holidays (1 Jan, 1 May, 1 Jun, 17 Aug, 25 Dec), marked "sementara".
Reason: holidays apply nationally and change once a year; one copy keeps every school's effective days right.

### D-254 — Holiday data is checked against the official SKB online
Accepted · 2026-11-09 · P5-03i · owner's choice, applies D-113 to holiday data
Before import, an agent finds the official SKB 3 Menteri for 2026 and 2027 on government sites (Kemenag, KemenPANRB, Kemnaker) and checks every date, name, and kind in `docs/sources/usulan-01/data/libur-nasional-cuti-bersama.json`, including the unchecked 2027 SKB number. It records the source URLs, the check date, and any differences; Tim Validasi SIGRAK signs off. The data stays `draft` until then.
Reason: the file was copied from the legacy app; an online check is quick, and sign-off keeps the D-113 pattern.

### D-255 — Joint leave is a holiday by default
Accepted · 2026-11-09 · P5-03i · owner's choice
Cuti bersama dates are non-effective days by default. A region or school calendar may mark a single joint-leave date as a school day when the dinas calendar differs.
Reason: most kaldik follow the SKB, but some dinas keep school open on some joint-leave days.

### D-257 — Region calendars for Kudus, Jepara, and Pati in v1
Accepted · 2026-11-09 · P5-03i · owner's choice, applies D-018 and D-170
2026/2027 region reference calendars for Kabupaten Kudus, Jepara, and Pati are required before the calendar feature ships. Other regencies are added later as data, with no code change.
Reason: all three are in the school directory (D-170) and are the first market.

### D-258 — Calendar events for one class
Accepted · 2026-11-09 · P5-03i · owner's choice
`calendar_events` gets `class_id` (nullable, FK to `classes` of the calendar's school). When set, the event applies only to that class; a `no_lessons` event for a class means no meetings and no effective day for that class, and its meetings shift (teachers get the D-274 preview).
Reason: a class trip must not remove lessons from other classes.

### D-259 — Effective days and weeks per class
Accepted · 2026-11-09 · P5-03i · owner's choice
`app/Calendar/EffectiveDays` counts per class: days with a lesson slot in the class timetable, minus national holidays, active joint leave, and `holiday`, `exam`, `school_event`, and `no_lessons` events of the school or the class. Effective weeks = effective days ÷ the class's school days per week; the full value is stored and shown to one decimal. The table has Bulan, Hari sekolah, Libur, Asesmen, Kegiatan, Hari efektif, Minggu efektif, with subtotals for semester 1 and 2 (split at `even_semester_starts_on`) and a year total. It feeds S-01.1, Prota/Promes (A11), completeness targets, RPM readiness, the JP balance, and RPM scheduling.
Reason: timetables differ per class (5 or 6 days); one service gives every role the same numbers.

### D-277 — Automatic annual kokurikuler JP target
Accepted · 2026-11-09 · P5-04, P5-07 · owner's choice
The school's annual kokurikuler plan takes its JP target from `subject_allocations` (`cocurricular`): SD 216/216/252/252/252/224 for grades 1–6 (Permendikdasmen 13/2025), MI per KMA 1503/2025. The school may adjust it with a note. Completeness counts held kokurikuler JP against it, and kokurikuler taught by a guru mapel becomes that guru mapel's target.
Reason: follows the 2025 structure and the legacy app's guru mapel rule.

### D-290 — Rapor grade from weighted summative components
Accepted · 2026-11-09 · P5-08 · owner's choice, follows D-205
A subject's rapor grade is the weighted mean of the summative lingkup materi average, STS, and SAS: default 50/25/25, set per school in Pengaturan Asesmen, totalling 100%. A component not held is dropped and the other weights are normalised. A formative assessment can never be a component (server check, tested). Fase A without numbers (`numeric_grades = false`) gives descriptions only.
Reason: transparent weights that follow D-205.

### D-291 — Remedial cap
Accepted · 2026-11-09 · P5-08 · owner's choice
A remedial score replaces the lingkup materi score, capped at the KKTP by default; a school may switch to no cap. When the KKTP is not a number, the cap is a school-wide numeric threshold set in Pengaturan Asesmen. The pre-remedial score is kept.
Reason: matches common practice and keeps the history.

### D-292 — Leger: teacher confirmations, principal sign-off locks it
Accepted · 2026-11-09 · P5-08 · owner's choice, merges usulan-01 U-09 and Part B B-08
Each guru mapel confirms their subject's grades, the wali kelas confirms the class leger, then the principal signs off and the leger locks. Rapor prints and exports (including e-Rapor/RDM, D-218) always come from the locked version. Only the principal can unlock, with a required reason that is logged; teachers can ask for an unlock; after unlocking, the leger is confirmed and signed off again. "Cek kesiapan rapor" (12 components per student, with links to fix each gap) warns but does not block: the wali kelas confirms after ticking "tetap lanjutkan".
Reason: teachers own their numbers, the principal owns the final version.

### D-317 — Curriculum console: compare, publish, roll back, impact, JP audit
Accepted · 2026-11-09 · console · owner's choice, extends D-229
Staff compare a draft curriculum version with the active one, publish it, roll it back to the previous version, and see an impact report (schools and RPMs affected). A JP audit flags RPMs whose JP no longer match the latest ATP; the teacher gets a Kabar and decides. No AI draft from Buku Guru (SIBI licence; books are references only).
Reason: curriculum files change between years, and publishing must be safe and visible.

### D-323 — One Jawa Tengah reference calendar, 6-day version, for Kudus, Pati, and Jepara
Accepted · 2026-11-09 · P5-03i · owner's choice, refines D-254 and D-257
Kudus, Pati, and Jepara follow the provincial kaldik (Peraturan Kepala Dinas Pendidikan Provinsi Jawa Tengah 400.3/23862/2026, in `docs/sources/`), and their schools use a 6-day week. Tim SIGRAK builds one Jawa Tengah reference calendar from the guide's **6-day** dates, owned by a province-level region; every regency of the province uses it unless that regency gets its own calendar. The 5-day dates are not imported. Where the guide disagrees with itself, the owner's reading applies: Maulid Nabi Muhammad SAW is on 25 August 2026. The guide is the initial data. When the government publishes newer holiday or cuti bersama dates (for 2027 the guide lists estimates), an admin replaces them in the console (D-253). Each school still adds its own events. Acceptance check for `EffectiveDays` (D-259), SD/MI with a 6-day week: 254 effective days (134 in semester 1, 120 in semester 2), as in Lampiran XIII.
Reason: the three regencies use the provincial guide with a 6-day week; one calendar is kept once, and schools keep their own context.

### D-324 — PKKS instruments from the rules now, regional variants later
Accepted · 2026-11-09 · P4-08 · owner's choice, refines D-308
The PKKS / supervisi manajerial instruments are drafted from current rules only; no local sample is awaited. They are kept as templates (D-221) that can have a variant per region (for example Kudus, Pati, Jepara) when a local sample or a regional rule differs; a school uses its region's variant, or the default.
Reason: the rules are enough for a first draft, and regional formats can be added as data later.

### D-327 — Kudus supervision instruments as a regional variant
Accepted · 2026-11-09 · P4-08, P5-09 · owner's choice, applies D-324, extends D-221…D-223
The owner's Kudus instrument set (`docs/sources/Instrumen_Supervisi_Kudus_Pra_Observasi_Pasca.docx`) becomes the Kudus variant of these instruments; the standard SIGRAK instruments (D-222, D-223) stay the default elsewhere:
- Telaah administrasi pembelajaran (S-01): 24 components for guru kelas, 18 for guru mapel; this is also the Format Kudus profile of Berkas Administrasi (D-278).
- Telaah perencanaan pembelajaran (S-04 and S-07): 20 items, Ya/Tidak.
- Observasi (S-08): 27 items in parts A–F, scored 1–4 with an evidence column.
- Pasca-observasi (S-09): 5 reflection questions, feedback on 5 aspects, and an RTL table.
- Telaah administrasi kepala sekolah: 24 components, filled by the pengawas (D-308, D-328).

Item order and scales stay as in the source (1–5, Ya/Tidak, 1–4), with final score = score ÷ maximum × 100 and the bands 91–100 Sangat Baik, 81–90 Baik, 71–80 Cukup, below 71 Kurang. The maximum is always computed as items × top score: the source's "Skor Maksimal (24)" for guru mapel becomes 90. Labels use SIGRAK terms (RPM for RPP/MA, kokurikuler for P5, jurnal mengajar for agenda harian, kehadiran for absensi), with the content of each item unchanged.
Reason: Kudus schools and supervisors already use these forms; the regional-variant model keeps the national default clean.

### D-328 — Principal administration items without SIGRAK data
Accepted · 2026-11-09 · P5-09 · owner's choice, keeps D-220
In the principal's administration review, items SIGRAK does not produce are scored by hand by the pengawas, and the school may upload an evidence file for each (optional). This covers dokumen pendirian, RKAS, SPJ BOS, surat masuk/keluar, buku klaper, buku induk guru, buku tamu, and similar. SIGRAK builds no RKAS, BOS, or letter module for this (D-220; O3 stays deferred). Items backed by SIGRAK data get a suggested score that the pengawas confirms, as in D-312: kalender pendidikan, KSP, 7 KAIH, supervision documents, school inventory, mutasi, ekstrakurikuler, new intake and graduation.
Reason: the pengawas can review everything on the form without SIGRAK taking on finance or correspondence.

### D-344 — Peta Asesmen is one curated dataset
Accepted · 2026-11-09 · P4-18 · owner's choice (AQ1)
The assessment taxonomy (domains, purposes, methods, media, scoring, uses) lives in `docs/data/assessment/` with `status: draft` until Tim Validasi review, plus `docs/drafts/assessment-landscape.md`. The owner's MAP-01…MAP-08 codes are kept as section references, not separate documents. Every instrument carries its tags.
Reason: one source; tags let one instrument serve several purposes.

### D-346 — New assessment instrument templates
Accepted · 2026-11-09 · P4-18 · owner's choice (AQ3), follows D-024
New templates, one per kind: Rubrik Kinerja (practice, demonstration, project, product, MI ibadah practice), Observasi DPL (behaviour indicators per dimensi profil lulusan, observed several times, shown as trends), Cek Kesiapan Awal (grade 1 and new students; result is a profile, not a score), Akomodasi Murid (per-student accommodations), and self and peer assessment cards.
Reason: covers what written tests cannot measure.

### D-353 — Rule strength decides how the app reacts
Accepted · 2026-11-09 · P4-21 · owner's choice (PQ2), extends the `force` tags of D-203
Every rule carries a strength: `mandatory`, `minimum`, `maximum`, `recommended`, `not_recommended`, `example`, `school_discretion`, `teacher_discretion`, `free`. The app blocks only clear L1/L2 mandatory rules, warns below a minimum or above a maximum (as D-232), shows a hint for recommended and not recommended (as D-206), and leaves the rest free. Defaults that are only examples are labelled "Contoh". Layers L0–L6 follow §2 of the P4-21 draft.
Reason: a guardrail, not a gate; schools that innovate are never stopped.

### D-354 — Regulations and rule sets are versioned data
Accepted · 2026-11-09 · P4-21 · owner's choice (PQ3), extends D-229 and D-317
Target model: `regulations` (legal documents with issue, promulgation, and effective dates, status, verification level), `regulation_relations` (amends, revokes, implements, references), `rule_sets` (a versioned package per domain with `applies_from_school_year`, level and region scope, transition, supersedes), and `rules` (key, strength, value, source reference). `curriculum_versions` becomes the curriculum kind of rule set by adding columns. The policy in force is resolved from school year, level, and region. A document stores the rule-set codes it was made under and never changes silently. Rules published mid-year apply from the next school year unless the regulation says otherwise.
Reason: rules change every year; schools and documents must stay traceable.

### D-355 — Minimal versioning before P5-04
Accepted · 2026-11-09 · P4-21 · owner's choice (PQ4)
Before P5-04 (content core): `curriculum_versions` gets `effective_on`, `applies_from_school_year`, and `supersedes_id`; a policy-profile resolver exists (D-230 behaviour unchanged); the Profil Jenjang data (D-356) exists. The full `regulations` and `rules` tables, the console for every domain, and Kabar Regulasi come with P5-09 or their own slice.
Reason: an RPM must record its rule set from the first one made.

### D-356 — Profil Jenjang: SD and MI as data over one core
Accepted · 2026-11-09 · P4-21 · owner's choice (PQ5)
One codebase with a shared core. Each level (`sd`, `mi`) has a versioned Profil Jenjang record: ministry, rule-set codes per domain, character frameworks on (MI adds KBC), RPM extra fields, rapor export target (e-Rapor or RDM), wali kelas JTM defaults (D-212), external assessments. Code reads the profile and never branches on `level == mi`. New levels become new profiles.
Reason: SD and MI share the national standards and differ in a few domains; data keeps that cheap and safe.

### D-357 — Master taxonomy
Accepted · 2026-11-09 · P4-21 · owner's choice (PQ6)
One master taxonomy in `docs/data/taxonomy/` (`active` since the owner's sign-off on 2026-12-14, D-547; Tim Validasi re-checks it later, RS-62) with facets A Policy, B Curriculum structure, C Profile and character, D Learning, E Assessment (Peta Asesmen, D-344), F Content, G Context, H Administration. Each node has a stable code, Indonesian label, parent, level scope, source, strength, status, and version, plus crosswalks between versions (e.g. Profil Pelajar Pancasila → 8 DPL, P5 → kokurikuler). Closed lists only where a rule fixes them; schools may add local items to open lists. Seed data is task P4-22; it joins the legacy app catalogs (P4-15) instead of duplicating them.
Reason: one name and code per concept lets features tag content and show which standard an innovation serves.

### D-359 — KMA 512/2026 is the KBC source
Accepted · 2026-11-09 · P4-21 · owner's choice (PQ8)
Keputusan Menteri Agama No. 512 Tahun 2026 (Pedoman Kurikulum Berbasis Cinta, set 31 March 2026, in force on that date; official PDF supplied by the owner, `docs/sources/KMA_No_512_Tahun_2026_Pedoman_Kurikulum_Berbasis_Cinta.pdf`) is the KBC source. It keeps Panca Cinta (cinta Tuhan, cinta diri dan sesama manusia, cinta lingkungan, cinta ilmu, cinta tanah air) and adds six nilai dasar (spiritual, personal, sosial, ekologis, kebangsaan, intelektual), six principles, 12 suggested methods, 10 assessment instruments, and three levels of practice (merintis, berkembang, mekar). KBC is not a subject; results are reported through Akhlak or Budi Pekerti and the attitude notes, never as labels or rankings. D-126 stays as it is (MI only). The KMA also covers religion teachers in general schools, SD included.
Reason: the official KMA is the current KBC guide.

### D-363 — One SIGRAK curriculum format
Accepted · 2026-11-09 · P4-28 · owner's choice (interview 2026-11-09)
All topics, TP, ATP, and fokus use the D-140 shape in SIGRAK files, one version per level and year: `SIGRAK-SD-2026-R1` (`sigrak-sd-2026-r1-umum.json`, `sigrak-sd-2026-r1-agama.json`) and `SIGRAK-MI-2026-R1` (`sigrak-mi-2026-r1.json`). Codes: topic `SIGRAK-SD-2026-R1-PP-K1-01`, TP `…-TP01`, fokus `…-FM01`. Official CP versions and structure versions stay separate. The importer reads only the SIGRAK format and refuses the legacy app format. Earlier decision entries and archived drafts keep old version codes as history; active docs, code, and data use the new names.
Reason: one curriculum view curated by SIGRAK, with nothing that looks like the legacy app.

### D-364 — Curation per subject
Accepted · 2026-11-09 · P4-28 · owner's choice
Each subject in a SIGRAK file has `curation.status` ∈ {`converted`, `in_review`, `curated`} with `since`, `reviewed_by`, `reviewed_on`, and `note`; the import keeps it in the version's file meta. Only `curated` subjects are active for teachers (enforced from P5-04). Checklist: CP matches the official decree; TP cover the CP; ATP order and JP match Permendikdasmen 13/2025 or KMA 1503/2025; fokus linked to TP; known issues closed; references recorded. Tasks P4-29…P4-31.
Reason: subjects can go live one by one as they are checked, instead of waiting for the whole dataset.

### D-365 — Old codes only in a crosswalk
Accepted · 2026-11-09 · P4-28 · owner's choice
`docs/data/curriculum/crosswalk-legacy-2026.json` maps old topic, TP, and fokus codes (legacy IDs, aliases, earlier draft codes) to SIGRAK codes, with retired IDs. It is for the team and never imported.
Reason: old codes stay traceable without leaking into the product.

### D-366 — SD allocation only from the official structure
Accepted · 2026-11-09 · P4-28 · owner's choice, refines D-234
The legacy SD allocation file is removed; `subject_allocations` for SD come only from Permendikdasmen 13/2025. Semester JP targets the topics are checked against live in the SIGRAK files (`subjects[].allocations`); weekly distribution stays a default until the school calendar computes it (P5-03i).
Reason: one source of truth for allocation, and data fixes live in the data.

### D-367 — SIGRAK catalogs
Accepted · 2026-11-09 · P4-15 · owner's choice
The usulan-01 catalogs are curated into `docs/data/catalogs/` (`cocurricular-themes.json`, `extracurriculars.json`, `class-inventory.json`, `form-options.json`, `admin-document-components.json`) with English keys, Indonesian labels, `SIGRAK-KAT-…` codes, `source_ref`, and `status: draft` (D-113). Print/progress rules and holidays are not catalogs (D-280…D-283, D-263, P5-03i).
Reason: one reviewed place for the option lists, under SIGRAK names.

### D-368 — KBC fields for SD are off by default, admin can switch them on
Accepted · 2026-11-10 · owner's choice
SD religion teachers do not see the KBC fields (Tema KBC, Materi Insersi, nilai dasar) by default. A SIGRAK admin can switch them on when needed, as a Profil Jenjang (D-356) or console setting. D-126 stays: KBC fields for every MI subject.
Reason: KMA 512/2026 covers SD religion teachers, but SD schools follow Kemendikdasmen; keep it optional.

### D-371 — TKA results: four levels shown, official category and predicate stored
Accepted · 2026-11-10 · owner's choice, completes D-041
Teachers and students see four levels: Istimewa, Baik, Memadai, Kurang. Data and exports store the official category (Baik, Memadai, Kurang) plus the Istimewa predicate for scores of 95,00 or more (Kepmendikdasmen 56/2026), so they match the SHTKA. The scale is 0–100. Level texts: Istimewa, the top predicate; Baik, good command of the tested competencies; Memadai, basic command with material to improve; Kurang, needs further improvement. SIGRAK results are practice results; the UI notes that official TKA results (SHTKA) complement and validate rapor scores in jalur prestasi and SPMB. `exam_results` stores category and predicate separately.
Reason: the owner's four-level view, kept consistent with the 2026 decree.

### D-378 — Profil Jenjang lives in versioned data files; the resolver picks rule sets per school year
Accepted · 2026-11-11 · P5-03k, P5-03l · implements D-355 and D-356
The Profil Jenjang is `docs/data/profiles/<level>.json`; each file holds versions with `applies_from_school_year`. A database table and console editing come with the full rule-set model (P5-09). `curriculum:import` copies each rule set's `effective_on`, `applies_from_school_year`, and predecessor onto `curriculum_versions`. `PolicyProfileResolver` picks, per domain, the listed version that is not retired and has started by the school year (a province entry beats a national one); when none has started it uses the earliest listed one; results are cached per school year and refreshed by every import.
Reason: data first, with no second source to drift; a table can come once the console edits profiles.

### D-379 — STS and SAS days are not effective days
Accepted · 2026-11-11 · P5-03i · owner's choice
Days of an STS or SAS (`exam` events) count as non-effective days, as D-259 says, even where a provincial kaldik counts assessment weeks as effective. The Jawa Tengah reference calendar keeps its SAS windows as notes; a school enters its own STS and SAS dates, and its effective days drop accordingly.
Reason: no lessons run on assessment days, so they cannot hold RPM meetings.

### D-401 — Reference data: SIGRAK keeps its own copies; Fondasi checked on request
Accepted · 2026-11-27 · R0 · owner's choice · app exception to F-003
SIGRAK adapts Fondasi but keeps its **own copies and adjustments** of reference data in `docs/data/` (curriculum, calendars, regions, schools, TKA framework). No automatic `fondasi-sync`. When a developer asks, an agent checks Fondasi for newer data and decisions with `docs/agent/fondasi-check.md` and brings the changes in as a normal reviewed change; `docs/drafts/fondasi-uptake.md` records what was taken.
Reason: SIGRAK's curated data has its own codes and fixes; updates stay deliberate.

### D-410 — SD/MI Bahasa Inggris follows Fondasi F-031
Accepted · 2026-11-27 · R0 · owner's choice
For SD/MI grades 3–6, Bahasa Inggris follows the transition of Permendikbudristek 12/2024 Pasal 33 huruf a, as Fondasi `mapel` records it: elective by school readiness until 2026/2027, compulsory from 2027/2028. Grades 1–2 stay optional. Curriculum data and docs are updated in R0-04.
Reason: owner's choice to follow the shared data set.

### D-447 — Agents pre-check draft data before human validation
Accepted · 2026-11-27 · R0 · owner's choice · refines D-113
Draft data sets (CP, taxonomy and regulation registry, regulation extracts, calendars) are first checked by agents against their official sources: every item is compared, and doubtful items are flagged with the reason and the source location. People (the owner, later a validation team) review only the flagged items, then the set moves from `draft` to `active`. Calendar defaults listed in `docs/drafts/open-questions.md` stay in use until that review.
Reason: shortens human review to the items that need judgement.

### D-452 — Data decisions from the RS-15 pre-check
Accepted · 2026-11-28 · RS-15 · owner's choice (interview 2026-11-28) · refines D-210, D-216; reports in `docs/drafts/data-precheck/`
- **CP text:** the official CP text of Kepka BSKAP 046/2025 (and its amendments) is stored per subject, phase and element and is the reference. Each topic links to its element; the existing per-topic text stays as a teacher-friendly explanation labelled "ringkasan SIGRAK", never shown as the official CP.
- **KKA:** Koding dan Kecerdasan Artifisial follows Permendikdasmen 13/2025: an optional subject in grades 5–6 (72 and 64 JP a year). Each school chooses to run it as a regular subject or through kokurikuler (Kepmendikdasmen 127/P/2025).
- **Kepanduan:** Pramuka is set up by default; a school may replace it with another kepanduan, but one must stay (Permendikdasmen 13/2025 Pasal 22 ayat (2)).
- **Kokurikuler themes:** "Gaya Hidup Berkelanjutan" is offered again, as in Panduan Kokurikuler 2025.
- **Supervision:** the two "telaah" instruments (administrasi, perencanaan) are optional SIGRAK instruments, sourced to the regional sample and SIGRAK's own set, not to Perdirjen GTK 7607/2023.
- **MI profile:** includes Asesmen Nasional for final-year pupils (Permendikdasmen 9/2026 Pasal 5–6), next to TKA and AKMI.
- **Content outside the decrees** (PAI tajwid items, Bahasa Inggris topics for grades 1–2, older PJOK element names, content in a later phase): left in the data unchanged, marked `outside_cp` with the reason, and shown to teachers with the label "Di luar CP" and that reason; Tim Validasi SIGRAK decides per topic later (owner, RS-61 part c, 2026-12-14).
- Smaller corrections listed in the reports (quote wording, article references, stale notes, fokus→TP links, unannotated harakat changes) are fixed; every set stays `draft` until the owner signs it off (D-447).
Reason: align the data with the 2025–2026 rules where the pre-check found SIGRAK deviating, while keeping teacher-friendly summaries.

### D-456 — One layer model for national, regional and school rules
Accepted · 2026-11-28 · owner's choice (discussion 2026-11-28) · extends D-354, D-378, D-380
- **One model for every kind of data** that varies in the field: calendars, extracurricular and kokurikuler catalogs, muatan lokal, supervision instruments, document formats, and later domains the same way.
- **Layers:** national → province → kabupaten/kota → kecamatan → school. Kecamatan is the only layer between kabupaten/kota and the school (no separate gugus/KKG layer). Every item records its line (Kemendikdasmen or Kemenag) next to its layer.
- **National stays:** what is set nationally is never changed or removed by a lower layer, and nobody proposes removing it. A lower layer may add its own items and may choose not to use a national item that is not mandatory (hide it for its region or school). Mandatory national items (for example the official CP text, national holidays, TKA and AN dates, at least one kepanduan) always apply.
- **Lower layers store only their differences** (additions and items not used), so changes in a higher layer flow down.
- **Official regional rules** (a province or kabupaten calendar, a regional decree) apply automatically to the schools in that region. **Local agreements** (for example a kecamatan agreement) are opt-in per school.
- **Proposals:** school users propose for their school (the operator approves, D-380). The team proposes additions or changes for kecamatan, kabupaten/kota and province; the regional lead (Koordinator Wilayah) or a validator approves, with evidence attached for official rules, then Pemilik gives the final approval (D-561).
- A school's region comes from its NPSN/Dapodik data; users do not pick a region freely, they pick the optional local packages they follow.
- Every value shown names its source and layer.
Reason: rules in the field differ by province, kabupaten/kota, kecamatan and school; national rules must stay intact while regions and schools add what they need.

### D-458 — Curriculum data choices: Tata Boga, Seni dan Budaya, MTK Fase C, CP start year
Accepted · 2026-11-28 · owner's choice (interview 2026-11-28) · RS-15 flags 16 and 17, open curriculum points of the 2026-11-28 handoff; refines D-234, D-452
- **Keterampilan Tata Boga (muatan lokal):** SIGRAK sets no JP target. The school sets the JP for this muatan lokal; the data keeps the topic order and TP/ATP, and the existing JP numbers stay only as a marked SIGRAK suggestion ("perkiraan SIGRAK"), never as a target.
- **Seni dan Budaya:** one art branch per pupil, as in Permendikdasmen 13/2025: each branch (Seni Musik, Seni Rupa, Seni Tari, Seni Teater) gets its own full allocation track (108 JP a year, 96 in grade 6); the school picks the branch per class. Tari and Teater have no topics yet and are recorded as a data gap.
- **Matematika Fase C:** the "Rasio" topic moves to the Aljabar element, following CP 046/2025; the team checks whether Aljabar needs more topics (patterns, unknown values) during curation (P4-29).
- **CP umum start year:** the CP of Kepka BSKAP 046/H/KR/2025 applies from school year 2025/2026 (`applies_from_school_year`).
Reason: follow 13/2025 and the official CP where SIGRAK's data deviated; muatan lokal JP is a school matter.

### D-464 — Seni dan Budaya tracks: JP rescaling in P4-30, Tari and Teater selectable without topics
Accepted · 2026-11-28 · owner's choice (interview 2026-11-28) · follows D-458
- The existing Seni Musik and Seni Rupa topics keep their JP for now, marked "JP belum disesuaikan"; P4-30 rescales JP, weeks and fokus estimates to the 54 JP semester tracks.
- Seni Tari and Seni Teater tracks are imported and a school may choose them although they have no topics yet; teachers then write their own topics until SIGRAK adds them.
Reason: rescaling belongs to curation; schools that teach dance or theatre should not wait for SIGRAK's topics.

### D-466 — Layer model details from the RS-18 draft
Accepted · 2026-12-13 · RS-18, RS-71 · owner's choice (interviews 2026-11-28, 2026-12-13) · refines D-456 · from the defaults in `docs/drafts/regional-layers.md`
- **Calendars:** official regional changes apply once approved (area staff, then Pemilik, D-561); the operator gets an impact notice and teachers get the D-274 shift preview. Official regional calendar dates are mandatory for the region's schools, except the school's own STS/SAS. A school may hide only non-mandatory items of an official provincial or kabupaten package. The Jawa Tengah calendar also applies to MI (line `all`) until a Kanwil Kemenag calendar exists; a Kemenag package then wins for MI.
- **Regions:** keyed by Kemendagri codes, with the Kemendikdasmen/Dapodik codes stored alongside. A region change from a directory re-import applies after staff accept it, from the next day or the next school year (staff choose).
- **Kecamatan** has only local agreements, never official rules. A local agreement needs a document (photo or PDF) checked by the approver.
- **Labels:** SIGRAK's own defaults are labelled "Bawaan SIGRAK", not "Nasional".
- **Muatan lokal and Kudus material:** Bahasa Jawa is a default per kabupaten (Kudus, Jepara, Pati) until a provincial rule is registered. The Kudus supervision instruments and the Format Kudus Berkas are local agreements (opt-in) until a Dinas document is supplied. No cross-region opt-in: the team proposes a variant per region with evidence.
- **Who chooses:** the operator chooses the school's local agreements and the principal is notified. School users do not propose kecamatan or kabupaten items; they use Kirim Masukan and the team proposes.
Reason: the owner accepted the draft's defaults.

### D-492 — Regions down to villages for all of Indonesia; postal codes; maps Jawa Tengah first
Accepted · 2026-11-29 · RS-21 · owner's choice (interview 2026-11-29) · refines D-169, D-170, D-437; applies D-490
- The `regions` table gets a village (desa/kelurahan) level and the importer goes down to villages.
- The import covers all of Indonesia from SIGRAK's copy of Fondasi's `wilayah` set in `docs/data/wilayah/` (38 provinces, 514 regencies, 7,285 districts, 83,762 villages; about 650 KB gzipped), so schools from any province find their address without a new import. SIGRAK's own `docs/data/regions/` keeps the SIGRAK-specific fields on top.
- Postal codes per village come from SIGRAK's copy of Fondasi's `kodepos` set in `docs/data/kodepos/`.
- Maps (RS-14) show Jawa Tengah only for now, matching the boundary data copied in RS-20.
Reason: village addresses and the D-437 maps need the village level; the national list is small enough to keep whole.

### D-524 — SMP/MTs: prices, curriculum data and TKA
Accepted · 2026-12-07 · RS-44 · owner's choice · refines D-157; extends D-363, D-364, D-447
- **Prices:** the plan structure stays (Sigrak Guru, Sigrak Sekolah, Sigrak Pengawas, add-ons); SMP/MTs plans cost more than SD/MI. The amounts are decided when subscriptions are built (P5-10).
- **Curriculum data:** agents start now on SMP/MTs data (CP phase D, structure and JP, TP/ATP in the SIGRAK format, MTs Kemenag subjects) from official sources, `status: draft`, with the D-447 pre-check and Tim Validasi review; only curated subjects are active for teachers (D-364).
- **TKA:** the Simulasi TKA add-on (P5-06) covers SD/MI and SMP/MTs at once, from the frameworks of Perka BSKAP 047/H/AN/2025.
Reason: owner's answers.

### D-532 — Learning evidence statuses and the understanding map
Accepted · 2026-12-08 · RS-49 · owner's choice (interview 2026-12-08) · feeds P4-06 and P5-08
Evidence per pupil per TP has the statuses Mandiri · Dengan bantuan · Perlu penguatan · Belum teramati, with absen kept apart. Empty is never zero, also in exports. "Mandiri konsisten" follows two comparable individual pieces of evidence on different days without help; the school may change this threshold. Only reviewed individual evidence sets a status; game scores and team scores are session summaries, never evidence. These statuses build the class's understanding map and the differentiation groups; numeric scores stay for the rapor.
Reason: owner's choice; follows the research rules on evidence (bab 05, IFP catalogue).

### D-537 — STEM is an optional plan, not a subject
Accepted · 2026-12-10 · RS-55 · owner's choice (Q3, Q4) · from Panduan Pembelajaran STEM (BSKAP 2025); strength `example` (D-353)
- RPM and kokurikuler plans offer an optional "Rencana STEM" with the guide's extra fields: Topik Proyek STEM, Konten Masalah, Kriteria, Batasan, Integrasi Komponen STEM (tujuan pembelajaran from each related subject). It is labelled "Contoh" and names the guide. One STEM plan can stand for the plans of the subjects it covers; in SD/MI the class teacher assesses it as a whole.
- SIGRAK offers no STEM subject: the guide keeps that for well-equipped schools, and a muatan lokal may not repeat compulsory subject content (Permendikdasmen 22/2026 Pasal 4 ayat 2, D-538).
- The pilot plan asks the Kudus education office whether the pilot schools are also STEM pilot schools, so the measures are not mixed.
Reason: the guide is written as inspiration, not a rule; the national STEM program started in Kudus.

### D-538 — Muatan lokal follows Permendikdasmen 22/2026
Accepted · 2026-12-10 · RS-55 · owner's choice (Q5, Q14) · refines D-456, D-466 for muatan lokal; D-231, D-232 and D-458 stand
- An official muatan lokal is set by the kepala daerah (Pasal 5, 9), so it lives in the province or kabupaten/kota layer with the regional decision as evidence. A school does not set official muatan lokal.
- Each muatan lokal item records its form (own subject, integrated into other subjects, integrated into kokurikuler; Pasal 4 ayat 3), the subjects or kokurikuler it is mapped into when integrated (Pasal 10), and the four curriculum parts: tujuan, isi, strategi dan metode, evaluasi (Pasal 6).
- SIGRAK's defaults Keterampilan Tata Boga and Seni Suara Daerah stay switchable by the school, with a note that an official muatan lokal needs a regional decision.
- The JP cap of 13/2025 stays a warning (Pasal 13, D-232). MI/MTs follow Kemenag rules.
- RS-18 designs the muatan lokal domain from this text; extract `docs/data/regulations/local-content-permendikdasmen-22-2026.json`.
Reason: the regulation puts the decision with the region; the owner keeps SIGRAK's own defaults usable.

### D-539 — Policy scan 2026 follow-ups
Accepted · 2026-12-10 · RS-55 · owner's choice (Q6–Q12) · uses D-353 strengths
- **Disaster periods (SE 1/2026):** a school may mark a period as "terdampak bencana"; Cek Keselarasan then softens CP and JP coverage warnings for it. Optional, low priority.
- **Promotion 2027/2028:** promotion criteria stay fully school-set in P4-06 until the announced Permendikdasmen is issued.
- **SPMI (Permendikdasmen 21/2026 Pasal 8):** the principal's Refleksi & Tindak Lanjut follows the six steps menetapkan, memetakan, merencanakan, melaksanakan, mengevaluasi, mengendalikan, at least once a year.
- **Rapor Pendidikan (Kepmendikdasmen 63/2026, SE Sekjen 6/2026):** Refleksi shows the new indicators D.18 Kesiapsiagaan Bencana dan Perubahan Iklim, D.19 Tujuh Kebiasaan Anak Indonesia Hebat and E.6 Ketersediaan Buku Pendidikan next to SIGRAK's own evidence, read only; the 7 KAIH journal is the evidence for D.19.
- **RDM export (P4-10):** waits for the RDM v4 format, where kokurikuler is part of the main rapor.
- **Teacher–subject fit (Kepmendikdasmen 222/O/2025, KMA 737/2026, 22/2026 Pasal 8):** pembagian tugas warns when a subject is outside the teacher's certificate and still saves.
- **Registry:** the new instruments go into `regulations.json` after Tim Validasi closes P4-22.
Reason: owner accepted the recommendations of the policy scan.

### D-551 — Research pack data in SIGRAK
Accepted · 2026-12-13 · RS-64 · owner's choice (interview) · source `arumiforge/risetsigrak` at `41f31f9`
- The research manuscripts and data are kept in `docs/sources/risetsigrak-41f31f9/` with the names of direct competitors replaced by neutral labels and their links removed, while general teacher tools keep their names (D-550); official, academic and journal links stay. The research digest `docs/sources/Konteks_SIGRAK_untuk_Agen.md` and the Fondasi copies in `docs/fondasi/` (`decisions.md` included) follow the same line. This edit is an exception to "kept as received", like D-360. The guide-site code is not kept; RS-05 may borrow its offline archive and build-time link check.
- SIGRAK draft catalogs are made from it, in SIGRAK's own form without references (D-550), with owner review (D-547): the 120 IFP activity concepts with what to record and the transfer check; the 83 game title profiles rewritten as SIGRAK activity patterns; the 38 KOSP practices into Bank Praktik Baik (`good_practices`, widened to SMP/MTs with province, theme, phase and evidence-status fields); the Kudus and Jawa Tengah local rules (Kepgub 100.3.3.1/5/2026, Perda Kudus 2/2024, EDM for MI) into the regulation registry (RS-68).
- Market findings (common features, price ranges, gaps), the 11 school studies and the national school count go into `research-digest.md` through RS-10, without naming direct competitors.
Reason: owner's answers in the RS-64 interview.

### D-620 — SMP/MTs curriculum data: sources, files and order
Accepted · 2026-12-13 · RS-46 · owner's choice (interview)
- **SMP sources (same as SD):** general-subject CP phase D from Kepka BSKAP 046/H/KR/2025 Lampiran II; religion CP phase D from Kepka BKPDM 020/2026 Lampiran I; structure and JP from Permendikdasmen 13/2025 Lampiran II C, Tabel 6–7.
- **MTs sources (same as MI):** PAI and Bahasa Arab CP phase D from SK Dirjen Pendis 9941/2025; structure and JP from KMA 450/2024 as amended by KMA 1503/2025 (scanned, so read from page images and pre-checked against them, D-447). MTs general subjects borrow the SMP rule sets with `borrowed_from: "smp"`, as MI borrows SD (D-469); no separate MTs copy.
- **Files:** one new file per set, next to the SD/MI files and in their shape (`cp-umum-smp-bskap-046-2025.json`, `cp-pendidikan-agama-smp-bkpdm-020-2026.json`, `cp-pai-bahasa-arab-mts-sk-dirjen-9941-2025.json`, `regulations/curriculum-structure-smp-permendikdasmen-13-2025.json`, `mts-allocation-kma-1503-2025.json`); the reviewed SD/MI files stay untouched. All are `status: draft` until the D-447 pre-check and Tim Validasi review.
- **Order:** RS-46 runs in parts — a: Profil Jenjang `smp.json`/`mts.json`, CP phase D, structure and JP; b: TP/ATP in the SIGRAK format; c: MTs Kemenag subjects and the TKA SMP framework; d: D-447 pre-check.
Reason: owner accepted the recommended sources and order; mirrors the reviewed SD/MI pattern.

### D-621 — Profil Jenjang SMP and MTs defaults
Accepted · 2026-12-13 · RS-46 · owner's choice (interview)
- `PROFIL-SMP-2026` (Kemendikdasmen) and `PROFIL-MTS-2026` (Kemenag) apply from school year 2026/2027; `offered` in `levels.json` stays false until the owner's review (D-619).
- Homeroom term "Wali kelas" for both; report export target e-Rapor SMP for SMP and RDM for MTs; external assessments AN and TKA active, AKMI for MTs `to_verify`; KBC (KMA 512/2026) on for MTs; QR attendance, per-lesson attendance, poin tata tertib, BK with Guru BK, and face attendance on by default (D-522, D-523).
- Every default without an official source is flagged in the pre-check (D-447) rather than guessed silently.
Reason: owner accepted the recommended defaults.

### D-622 — Curated subjects may wait for book page numbers
Accepted · 2026-12-13 · RS-61 · owner's choice (interview) · refines D-364, D-547
- A subject may move to `curated` while `references.book_pages` is still `null`: "references recorded" in the D-364 checklist means the book title per grade is named. Tim Validasi SIGRAK fills the page numbers when it re-checks the set with the book edition (RS-62).
- An owner sign-off of a topic set also signs off the CP file it is built on when the pre-check (D-447) matched that CP with its decree: the CP file records `Pemilik SIGRAK` and the date until Tim Validasi re-checks it.
Reason: the book editions are not in `docs/sources/`, and teachers need the checked sets now; production holds no real school data yet (D-547).

### D-656 — SMP/MTs TP/ATP format
Accepted · 2026-12-15 · RS-46 part b · owner's choice (interview), on D-363, D-620 and the MI precedent; Tim Validasi SIGRAK reviews the data (D-547)
- `SIGRAK-SMP-2026-R1` and `SIGRAK-MTS-2026-R1` use the shape of `sigrak-mi-2026-r1.json`: topics, TP, ATP and fokus drafted from the part a CP text, one fokus per week, intrakurikuler JP only (kokurikuler JP recorded in `allocations`, delivered by the Kokurikuler module).
- SMP is split into files per subject group (`sigrak-smp-2026-r1-<group>.json`), as SD is split into `umum` and `agama`; MTs holds only its five Kemenag subjects (`sigrak-mts-2026-r1.json`) and takes the general subjects from the SMP set (D-620).
- SMP general topics link to the official CP with `element_codes` and `cp_outcome_codes` (outcome codes of `cp-umum-smp-bskap-046-2025.json`); PAI links with `element_codes` only (PAI-E1…E5), since its outcomes in the BKPDM 020 file carry no codes. Every topic copies the outcome text into `cp_text` (D-452). Seni and Prakarya keep one track per branch (D-458), with topic codes on the CP element prefix (`SB-MUS`, `PKY-BUDIDAYA`).
- All files stay `status: draft` with `curation.status: in_review` until the D-447 pre-check (part d) and Tim Validasi review.
Reason: one format for every level, built only from checked CP and JP data, and small files that parallel agents can write without touching each other.

### D-661 — 7 KAIH monthly recap rule chosen per school
Accepted · 2026-12-15 · RS-69 · owner's choice (interview)
- Both recap rules from the Fondasi set are kept: the guides' 2 categories (habituated when done on at least 2/3 of the month's days) and the RCHK workbook's 3 categories (≥21 / 11–20 / ≤10 days). The school picks one in its settings; the guides' rule is the default.
- Labels follow the guides; the form wording ("Taat Beribadah", "Aktif Bermasyarakat") stays as `label_recap`.
Reason: schools already use either form; the choice belongs to the school.

### D-662 — Archive code for the SK pembagian tugas mengajar
Accepted · 2026-12-15 · RS-69 · owner's choice (interview)
- Kemendagri schools: default code `400.3.5.1` (Kurikulum, bahan ajar). Madrasah: `PP.00.4` (MI), `PP.00.5` (MTs). The school may change the code in its settings, for example when a regency Perbup sets another one.
Reason: the SK is filed with the curriculum documents of the school year.

### D-663 — Signed KMA 1503/2025 scan is authoritative for madrasah assessment
Accepted · 2026-12-15 · RS-69 · owner's choice (interview)
- Where the Ditjen Pendis circulation copy and SIGRAK's signed KMA 1503/2025 scan differ, the data follows the scan; the circulation wording is kept as a secondary note.
Reason: the signed decree is the legal text.

### D-664 — Screen time for children aged 6 and over is the printed range
Accepted · 2026-12-15 · RS-69 · owner's choice (interview)
- The 7 KAIH data stores the printed "2-3 jam" per day as a range (min 2, max 3 hours); the app shows the range and flags days above 3 hours.
Reason: keeps the guide's wording without picking a stricter or looser number.

### D-665 — Printed and recomputed worked examples both kept
Accepted · 2026-12-15 · RS-69 · owner's choice (interview)
- Assessment worked examples keep the printed numbers and SIGRAK's `recomputed` blocks. The recomputed values are the reference for app tests (Edo 74,75; the p. 66 erratum value 75).
Reason: the printed text stays traceable, while tests use correct arithmetic.

### D-666 — School coordinates stay as SIGRAK holds them
Accepted · 2026-12-15 · RS-69 · owner's choice (interview)
- A refresh from Fondasi `sekolah` does not replace a SIGRAK school point that differs, is printed as 0 or lies outside its regency (`docs/data/schools/coordinate-check-2026-12.md`). The school corrects its own point in the school settings when it starts using SIGRAK.
Reason: no difference was a clear error, and the school knows its own location best.

### D-667 — Method label of curriculum data names no AI
Accepted · 2026-12-15 · RS-46 part b · owner's choice (interview)
- The `method` label in the `authoring` or source block of SIGRAK curriculum data files states that the set is a draft by the SIGRAK team and how it was built from the source text, without naming AI or any tool ("Draft by the SIGRAK team from …"). It stays `status: draft` until Tim Validasi SIGRAK reviews it (D-547).
- `cp_source` citations may keep their per-file style ("butir …", "hlm. …"); one pattern is not required as long as each points to the right item.
Reason: the repository carries no AI attribution (`CLAUDE.md`); the draft status, not the tool, tells reviewers the data still needs checking.

### D-670 — Seni and Prakarya at SMP/MTs: two subjects, name per level
Accepted · 2026-12-17 · RS-46 part c · owner's choice (interview)
- The structure row "Seni, Budaya, dan Prakarya" of SMP (Permendikdasmen 13/2025 Tabel 6–7) and MTs (KMA 1503/2025 Tabel 6–8) stays two subjects in `subjects.json` sharing that row's allocation: `SB` (Seni Musik, Seni Rupa, Seni Tari, Seni Teater) and `PKY` "Prakarya" (Budi Daya, Kerajinan, Rekayasa, Pengolahan). A pupil takes one of the eight branches (D-458); no shared code.
- `SB` is named per level: "Seni dan Budaya" in SD and MI, "Seni, Budaya, dan Prakarya" in SMP and MTs (the same name for both).
Reason: the part b TP/ATP files already use `SB` and `PKY`, so no data is recoded; the SMP/MTs name follows the regulation's row.

### D-683 — Handling the SMP/MTs data pre-check
Accepted · 2026-12-19 · RS-46 part d · agent decision within D-447, D-452, D-547, D-619; reports in `docs/drafts/data-precheck/` (index in its `README.md`)
- The D-447 pre-check of the SMP/MTs draft data (six reports, 0 high, 15 medium, 59 low flags) closes RS-46. Every SMP/MTs set stays `draft` and `offered` stays false until RS-134 is done (D-618, D-619).
- RS-134 handles the flags as RS-61 did for SD/MI: the owner first decides the open points listed in the RS-46 task file *Result* (SB name next to PKY, KKA `cocurricular` at SMP/MTs, content outside Fase D, IPA-E2/IPS-E2 links, safety and consent notes, spelling rule for religious terms, profile sources); then a data task applies the correction flags; then Tim Validasi SIGRAK approves (D-547).
- Until the owner decides otherwise, D-452 applies to SMP/MTs as to SD/MI: the decree CP text is the reference, and content outside Fase D stays in the data marked `outside_cp` with the reason.
Reason: the same review path for both levels keeps human review to the flagged items and leaves product choices to the owner.

### D-700 — What Tim Validasi reviews, and in what portions
Accepted · 2026-12-25 · RS-62 part a · owner's choice (interview) · refines D-112, D-364, D-547
- **All reference data** the owner signs off is reviewed in the console Validator from the first version: curriculum, calendars, catalogs, taxonomy and regulation registry, regulation extracts and level profiles. The TKA frameworks and the region, school and postal code lists are not reviewed for now.
- **Curriculum** is decided per subject, level and phase (for example Matematika SD Fase A): its CP, TP, ATP order, JP and fokus together. Every other set is decided per file. Remarks point to a part inside it, such as one topic or one CP element.
- A review holds for the exact content that was reviewed. When that content changes, the portion waits for review again; portions that did not change keep their approval.
Reason: one kind of review for all data, in portions one person can finish.

### D-701 — Powers and scope of the Validator
Accepted · 2026-12-25 · RS-62 part a · owner's choice (interview) · refines D-338, D-339
- A Validator may read and decide every portion. The subject, religion and level scope of the assignment only puts their own portions first in the list; it does not limit decisions.
- A Validator never decides on data they imported or prepared (D-339) and never activates data through that role. `layers.approve` therefore keeps area proposals but loses calendar activation (RS-150).
- **Approvals needed:** one Validator by default; a setting in the registry can raise the number. Each approval then comes from a different person.
- **Taking a review:** a Validator starts a review with "Mulai tinjau"; the others see who holds it. Pemilik or Admin can release it.
Reason: the team is small, so a scope that blocks would leave data waiting; the log shows who decided.

### D-702 — Verdicts: approve, ask for a fix, reject
Accepted · 2026-12-25 · RS-62 part a · owner's choice (interview)
- **Setuju:** the portion is correct. The full checklist for that kind of data is required (for curriculum the D-364 list; calendars, catalogs, taxonomy, regulations and profiles have their own).
- **Minta perbaikan:** the data stays in use. The Validator names the part, gives the reason and may propose replacement text. Tim SIGRAK corrects the source file; nobody edits reference data in the console. The corrected portion comes back for review.
- **Tolak:** the data has a fundamental error. Data in use stays in use and Pemilik gets an urgent item on the console home: stop using it, or wait for the fix. A rejection alone never stops data.
- The record shows `Tim Validasi SIGRAK` with the date (D-112), or `Pemilik SIGRAK` for the owner's own approval; the person's name stays in the console log.
- Waiting and urgent reviews show on the console home only; no email.
Reason: one person cannot take data away from teachers, and the source files stay the only place where data is corrected.

### D-703 — Who approves first and who activates reviewed data
Accepted · 2026-12-25 · RS-62 part a · owner's choice (interview) · refines D-317, D-364, D-447, D-547
- After the D-447 pre-check, new data needs the approval of Pemilik **or** of Tim Validasi, whichever comes first. A portion Pemilik approved stays on Tim Validasi's list for the re-check.
- Activation is a separate step: Pemilik or the Kurator Kurikulum for curriculum versions, and the staff who already hold the activation power for calendars and catalogs. Approval never activates data by itself.
- A curriculum version may be activated while only part of it is approved. Teachers get only the approved portions; the others appear once they are approved. This replaces the sign-off of a whole version (D-317).
- **Corrected data** in use waits like new data: teachers do not get the portion until the new content is approved. Pemilik avoids the gap by approving in the corrected file.
Reason: finished subjects do not wait for the rest, and reviewing stays apart from activating.

### D-704 — Rolling back a borrowing level's JP version
Accepted · 2026-12-26 · RS-62 part a · owner's choice (interview) · refines D-482, D-703
- When MI's or MTs's own JP version goes back to draft, the approvals of the SD and SMP portions they borrow stay, and SD and SMP keep using them. The borrowing level cannot use those portions while its JP version is a draft; corrected JP changes their content, so they are reviewed again then.
- Rolling back any other version (topics, CP, or the owning level's JP) still starts a new review of every portion that uses it.
Reason: a problem in MI's hours is no reason to take data away from SD teachers.

### D-705 — JP versions are published only when fully approved, for now
Accepted · 2026-12-26 · RS-62 part a · owner's choice (interview) · refines D-703
- A version that holds JP (a curriculum structure or a level's allocation) can be published only when every portion that uses it is approved and not stopped. CP and topic versions can still be published while partly approved.
- This ends once class lists and timetables ask for the approval of each portion (P5-04).
Reason: classes and timetables read the JP of the active version without checking approval, so hours nobody reviewed would reach schools.

### D-706 — Who counts as preparer of a review portion
Accepted · 2026-12-26 · RS-62 part a · owner's choice (interview) · refines D-339, D-700, D-701
- Someone who imports a change cannot decide on the portions whose content that import created or changed, and approvals they gave on those portions end. Their approvals of the other portions in the same version stay.
Reason: with one Validator, a small correction must not take a whole version away from schools.
