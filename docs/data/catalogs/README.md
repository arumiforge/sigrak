# SIGRAK catalogs

Option lists and catalogs SIGRAK offers schools and teachers, curated from the owner's usulan-01 material (`docs/sources/usulan-01/data/`) on 2026-11-09 (D-305, D-367, task P4-15). Every file under *Files* is `status: active`: the owner (`Pemilik SIGRAK`) signed them off on 2026-12-14 after the D-447 pre-check (`docs/drafts/data-precheck/catalogs-profiles.md`) and the review sheet `docs/drafts/owner-review/RS-15-data.md` (RS-61, D-547); Tim Validasi SIGRAK re-checks them later in the console Validator (RS-62).

## Files

| File | What it holds | Items | Source | Used by |
|---|---|---|---|---|
| `cocurricular-themes.json` | Sample themes (with the six reference themes of Panduan Kokurikuler 2025, `guide_reference`), 7 KAIH habits (D-207 label "Tidur Cepat"), 7 KAIH movement forms, outputs, and 20 sample kokurikuler activities | 19 themes, 7 habits, 3 forms, 3 outputs, 20 activities | `katalog-kokurikuler.json` | Buat > Kokurikuler, annual kokurikuler JP target (D-277) |
| `extracurriculars.json` | Formats, days, categories with their purpose, offer groups, and the default extracurricular list; at least one kepanduan must be offered, Pramuka by default (D-210, D-216, D-452) | 3 formats, 7 days, 6 categories, 1 offer group, 21 items | `katalog-ekstrakurikuler.json` | Ekstrakurikuler (P5-07) |
| `class-inventory.json` | Item picker for school and class inventory, conditions, funding sources | 30 items, 3 conditions, 3 funding sources | `inventaris-kelas.json` | Inventory (D-217, D-306) |
| `form-options.json` | Option groups for forms (diagnostic assessment, achievements, meeting minutes, student transfer, Bank Soal, grading, attendance, voluntary contributions), each with its fields and options | 8 groups | `pilihan-isian.json` | Forms across the school app |
| `admin-document-components.json` | Components of Berkas Administrasi and two regional ordering profiles | 25 components, 2 profiles | `komponen-administrasi-pembelajaran.json` | Berkas Administrasi (D-278…D-283) |

Each file starts with a `meta` block: `catalog`, Indonesian `title`, `version` (`SIGRAK-KAT-2026-R1`), `status`, `review`, `source_ref`, `source_sha256`, `converted_on`, the decisions it applies, and its conventions.

## Drafts from Fondasi (RS-69, D-549)

`status: draft`: not offered to schools and not imported by the app yet. Converted on 2026-12-15 from the Fondasi data sets at commit `b68fd7f`; each file's `meta.source` names the Fondasi set, version and SHA-256 and the official documents behind it. The converters in `scripts/data/catalogs/` rebuild each file byte for byte (`python3 -I scripts/data/catalogs/<file>.py <fondasi data/set> … <out>`). The owner reviews them per D-547 after the D-447 pre-check (`precheck-rs-69.md`); open questions are in `docs/agent/tasks/RS-69-fondasi-data-uptake.md`.

| File | What it holds | Fondasi set (version) | For |
|---|---|---|---|
| `seven-habits-monitoring.json` | 7 KAIH monitoring rules: journal forms, paraf validation, 2/3 recap rule and the RCHK workbook categories, sleep and screen time, parent tips, errata; habits keyed to `habits_7kaih` in `cocurricular-themes.json` | `kebiasaan-anak-hebat` (2026-12-01) | A6 tracker, D.19 evidence |
| `assessment-report-rules.json` | Assessment and rapor rules: SKL per level (with SMP), 12 minimum rapor components, format fields, worked examples (SIGRAK `recomputed` blocks), `school_decides`, errata, cross-check with SIGRAK's regulation extracts | `asesmen-rapor` (2026-12-01) | RS-61 cross-check, RS-46 |
| `archive-classification.json` | Archive classification codes, Permendagri 83/2022 (3,981) and KMA 44/2010 (174), with SIGRAK `school_suggestions` | `klasifikasi-arsip` (2026-07-13) | Letter numbers (K4 SK pembagian tugas) |
| `counselling-service-structure.json` | BK service structure: definitions, functions, asas, components, fields, strategies, time allocation, equivalence, workload 2025, guru wali, tiered support | `bimbingan-konseling` `struktur-layanan` (2026-11-30) | RS-47 |
| `counselling-skkpd.json` | SKKPD lists, SD and SMP: 10 aspects × 3 stages each (secondary copies of the 2016 guides) | `bimbingan-konseling` `instrumen` IN-001, IN-002 (2026-11-30) | RS-47 |

## Conventions

- Keys are English snake_case and never change once seeded. Labels and other text people see are Indonesian.
- Codes: `SIGRAK-KAT-<AREA>-NN` for the main items of a file, `SIGRAK-KAT-<AREA>-<LIST>-NN` for its secondary lists. Areas: `KOK` (kokurikuler; `KAIH` habits, `KEG` activities), `EKS` (ekstrakurikuler; `KEL` categories), `INV` (inventory; `KON` conditions, `DNA` funding), `OPS` (form options, one list code per option list), `ADM` (administration components). Codes are stable: a retired item keeps its code, a new item takes the next free number.
- No identifier from the legacy app is carried over. Where D-305 keeps an old label as reference, it sits in `legacy_label` and never reaches the UI.
- `review_notes` are Indonesian notes for Tim Validasi SIGRAK, not shown to teachers. Items marked `origin: proposed` were not readable in the source and are SIGRAK proposals.
- `offer_groups` in `extracurriculars.json` hold minimum-offer rules over several items: `{key, label, min, default, source_ref, decisions, review_notes}`. An item belongs to a group through `offer_group`; at least `min` items of the group stay switched on, and `default` is the item key switched on for a new school. A school-added item joins a group by carrying its `offer_group`. The one group, `scouting`, implements Permendikdasmen 13/2025 Pasal 22 ayat (2): Pramuka by default, replaceable by another kepanduan, one must stay (D-452). `mandatory_to_offer` stays on every item for a single-item lock; no item uses it now.
- `guide_reference: true` on a theme marks the reference themes of Panduan Kokurikuler 2025 (p. 28). Themes stay the school's (13/2025 Pasal 18 ayat (3)).
- In `admin-document-components.json` a profile entry's own `label` is shown and printed; `format_label` (the regional instrument's wording) prints only for entries without one.
- D-305 named the files `cocurricular-activities.json` and `extracurricular.json`; D-367 settles the names above.

## Not catalogs

These usulan-01 files stay in `docs/sources/` and are not converted here:

- `aturan-cetak-aplikasi-lama.json`, `aturan-progres-aplikasi-lama.json`: print and progress rules. SIGRAK's own rules are D-280…D-283 (Berkas Administrasi, PDF merge, print rules) and D-263 (one completeness service).
- `libur-nasional-cuti-bersama.json`: national holidays and joint leave. They belong to the school calendar (U-05) and are checked against the official SKB in calendar task P5-03i (D-263 marks holidays as `excused`).

## Checksums (sha256)

| File | sha256 |
|---|---|
| `admin-document-components.json` | `459da4941920495ee6541d7a136d158e0bf0db9dffbc6df36403f897aadd18f5` |
| `class-inventory.json` | `c96e99b4f2d17761db1e5c6a7f680a416de63944c61804d85704272c99a29a50` |
| `cocurricular-themes.json` | `c6028407128a15661d2c71df55fd052e6cf04619ea1edad68504b4564455206c` |
| `extracurriculars.json` | `1fa6d8726022edd0ca3a87a5914c940de003a64389726dab546f6fe3fe65820f` |
| `form-options.json` | `23350a5915426c526a4174193ed00bff1ef0edd0ac96003bff5837bc97313e06` |
| `archive-classification.json` (draft) | `f79e54a4e1b5de9aa907516bcbfd94190df6deb30d595e986b8ee0fdc9c5df6e` |
| `assessment-report-rules.json` (draft) | `751f4c3c487165438728fe9bd401cbe8cee27afe98d76309049f0a49a58bb8bd` |
| `counselling-service-structure.json` (draft) | `ae2ca81d7253dcca4985c7e86e06266209778751591c9a7250228d9f9fdfa11d` |
| `counselling-skkpd.json` (draft) | `36490bb4fe4e72beb7dfb33b3aefde200f175c18f026f2563ee3bfc43ab8bd0c` |
| `seven-habits-monitoring.json` (draft) | `b41ef570d693c83b7ec5a3e21fb8d48d4d6542a600c4cf731943257b9a7ac21a` |
