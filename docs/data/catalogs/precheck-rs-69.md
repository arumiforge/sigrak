# Data pre-check: RS-69 Fondasi data uptake (assessment and report rules, 7 KAIH monitoring)

Task RS-69 (D-447, D-549). This is an agent pre-check of two sets that this agent did not write. People review only the flagged rows. Both sets are high tier (D-542). The owner approves them now; Tim Validasi SIGRAK re-checks them later (D-547).

## 1. Header

- **Data sets:**
  - `docs/data/catalogs/assessment-report-rules.json`, converted from Fondasi `asesmen-rapor` 2026-12-01 (commit b68fd7f). It holds the SKL of all levels, the assessment standard, the kokurikuler and ekstrakurikuler rules, the assessment guide (processing, rapor, kenaikan and kelulusan), a madrasah part, errata and a cross-check against SIGRAK's own sets.
  - `docs/data/catalogs/seven-habits-monitoring.json`, converted from Fondasi `kebiasaan-anak-hebat`. It holds the 7 habits, the sleep and screen-time tables, monitoring, mechanism, forms, the RCHK workbook, roles, templates, errata and conflicts.
- **Sources used.** Page means PDF page. Hashes were recomputed today.
  - Assessment set, all SIGRAK copies in `docs/sources/`:
    - PPA `Panduan_Pembelajaran_dan_Asesmen_Revisi_2025.pdf`, `de29a031ef88e1c917a5ff29361b3ceb9b0436947195d55e2f24b5f188e5a1b4`, 159 pp. This is a different build from Fondasi's copy (`922cfc46…`). A full text diff found only the credits page and two SOLO figure labels (pp. 83, 85). None of these touch the data.
    - P10 `Permendikdasmen_No_10_Tahun_2025_Standar_Kompetensi_Lulusan.pdf`, `207a66b76105aa3a180b6e50213be8ef44df15ff040efbcdb6305be86f7ae5b4`. This is the jdih.kemendikdasmen copy. Fondasi used a different file, `08a07d2f…`, from a regional JDIH.
    - P21 `Permendikbudristek_No_21_Tahun_2022_Standar_Penilaian_Pendidikan.pdf`, `cd412d083cf5dbfe7dc0b05c41f536d378d7fcaa9fc2421b92f2124e7b732fc9`.
    - P13 `Permendikdasmen_No_13_Tahun_2025_Perubahan_Permendikbudristek_12_2024_Kurikulum.pdf`, `2fab2e91fc07efd3243b83c6bec383b6997083079fcada9b13359f4aff357325`.
    - KMA `KMA_No_1503_Tahun_2025_Pedoman_Implementasi_Kurikulum_Madrasah.pdf`, `3d523b12ed975efefe3c9b90fd9a9765bc58c2d1996ae7318fbc009544d25527`, 72 pp. It is scanned, with no text layer.
    - PK `Panduan_Kokurikuler_BSKAP_2025.pdf`, `340d1fc4ffb35572acc4da8b452fb295161021a2147e948f54f76ebf77f7ee46`. This equals the `sha256` in `sources.PK`.
  - 7 KAIH set. All 7 `documents[]` were downloaded today from their listed URLs (SLB via Google Drive), and each SHA-256 equals the stored value:
    - seb `bfa4626a…974a`
    - paud `5e5c64cf…118d`
    - sd `35e5841e…eab`
    - smp `db4f53dc…340d`
    - sma `3487cc61…f74`
    - slb `2f1f6544…e0fe`
    - ortu `d9c519ce…c20f`
- **Date:** 2026-12-15.
- **Method:**
  - **Text extraction.** I ran `pdftotext` one page at a time, plain and `-layout`, into a scratch folder outside the repo. Python (`-I`) then matched every stored Indonesian string against its stated page ±1. The match first collapses whitespace (NFKC, soft hyphens and zero-width characters removed). As a fallback it compares letters and digits only.
  - **Misses.** I read every miss in layout mode or on a rendered page image. These were justified lines, page breaks, table cells and form images.
  - **Numbers.** I recomputed the numbers of the worked examples.
  - **Scanned pages.** The KMA scan has no text layer. I read pp. 13 and 66–68 as images.
  - **Image pages.** The 7 KAIH forms, the mechanism chart and the sleep table are images in most guides. I read SD pp. 73, 76, 84 and 88, PAUD p. 81 and SLB p. 107 as images.

## 2. Summary

- **Checked:**
  - Assessment set: about 414 items.
    - P10: 86. SKL intro, 8 dimension labels and descriptions, 40 competency texts across PAUD, SD, SMP, SMA and SMK, level intros, the PAUD aspects, focus items and Pasal 3.
    - P21: 40.
    - P13: 6.
    - PPA: about 255 strings.
    - Worked examples: 6 groups, all numbers.
    - Errata: 5.
    - PK rules: 7.
    - KMA: 9, sampled.
  - 7 KAIH set: about 151 items.
    - Hashes: 7.
    - Strings across habits, definitions, legal basis, screen time, Isi Piringku and monitoring: 85.
    - Mechanism: 29.
    - Form strings and form layouts: 11.
    - Sleep rows: 7.
    - Screen-time limits: 3.
    - Errata: 5.
    - Conflicts: 4.
- **Flagged:** 13 items. 0 high, 2 medium and 11 low.
- **Main findings:**
  - **SKL texts.** All the SKL texts match SIGRAK's own copy of P10 word for word, including SMP Pasal 8 a–h (pp. 7–8). So does every P21 and P13 text, and the 12 minimum rapor components (PPA p. 73) and the 17 format fields (pp. 70–71).
  - **Errata.** All 5 assessment errata and all 5 7 KAIH errata are real in the print.
  - **Medium flags.**
    - The madrasah wording does not match SIGRAK's signed KMA scan. The data follows a circulation copy that cannot be reached.
    - The screen-time maximum for age 6 and up is stored as 3 hours. This is one reading of the printed "2-3 jam".

## 3. Flags

| # | Severity | Item | Data location | What differs | Source location | Suggested fix |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | medium | Madrasah assessment wording | `assessment-report-rules.json` `madrasah.assessment.principles[0]`; `madrasah.assessment.forms` | SIGRAK's signed scan reads principle a as "terpadu dan tidak terpisah dengan pembelajaran;". The data has "terpadu, berarti tidak terpisah dengan proses pembelajaran, bukan hanya penilaian di akhir". For the forms text, the scan reads "Sedangkan asesmen sumatif pada pendidikan dasar…" and the data reads "Sementara itu, asesmen sumatif…". On purpose, the data follows the Ditjen Pendis circulation copy (`sources.KMA.note`, printed p. 68). That copy is not reachable: the `published_copy` URL returns 404. The scan wording is not recorded anywhere in the set. Principles b–d, the definition, the techniques and the further rules match the scan. | KMA 1503/2025 (SIGRAK copy) PDF p. 67 | **Settled by D-663** (the scan wording is stored, the circulation wording is kept as `circulation_variant`; see the re-check below). Owner decides which text is authoritative. Until then, store the decree scan wording, with the circulation wording as `variant`, or the reverse with the reason. Add the SIGRAK source file and hash to `sources.KMA`. |
| 2 | medium | Screen-time maximum, age 6 and up | `seven-habits-monitoring.json` `screen_time.limits[2].hours_per_day_max` = 3 | The print says "di atas usia anak 6 tahun ke atas tidak melebihi 2-3 jam per hari". Taking 3 as the hard maximum is one reading; 2 is the cautious one. Any app warning built on this field depends on that choice, and the field covers every SD/SMP pupil. Ages 5 to 6 fall between "2-5 tahun" and "6 tahun ke atas" in the print as well. | SD guide pp. 70–71 (the same text in the other guides) | **Settled by D-664** (the range is stored as min 2, max 3, and the app flags more than 3; see the re-check below). Keep `hours_printed: "2-3 jam"` as the rule. Either store `hours_per_day_min_bound: 2, hours_per_day_max: 3` and name the threshold as a school or owner choice, or have the owner pick one number. Note the 5–6 gap. |
| 3 | low | Source block, hashes and URLs | `assessment-report-rules.json` `meta.source.official_documents`, `sources.PPA/P21/P10/P13/KMA` | Only PK has a `url` and `sha256`. The other five have neither. `sources.P13.file` and `sources.KMA.file` point to Fondasi's `sources/mapel/`, which is not a SIGRAK path. The PPA and P10 files SIGRAK holds are different builds from Fondasi's. Their text is the same for every stored item. | `docs/sources/README.md`; hashes in section 1 | Add the SIGRAK file names and SHA-256 (section 1) to each source, and drop the Fondasi paths. |
| 4 | low | Erratum status | `errata[0].status` = "unresolved" | `cross_check[3]` says SIGRAK treats 75 (3 of 4 goals) as the correct value. The p. 66 table prints 75. The two parts of the same file disagree. | PPA p. 66 | Set `status` to "resolved" with "table value 75 is correct", or add the reason it stays open. |
| 5 | low | Quote starts mid-sentence | `guide.processing.rules[7].text` | The print reads "Artinya, jika bentuk datanya sebagai pembelajaran prasyarat…". The data drops "Artinya," and capitalises "Jika", so a fragment looks like a full sentence. | PPA p. 63 | Store the full sentence, starting "Artinya, jika…". |
| 6 | low | Paraphrased PK rules look like quotes | `graduate_profile.cocurricular.guide.rules[0–6].text` | All 7 are faithful summaries of PK Bab III §2–3, but they are not printed text. They sit in `text` with no marker, so an app could show them as quotations. | PK pp. 61–62 | Rename the field to `summary`, or add `"verbatim": false`. |
| 7 | low | Stale cross-check note | `cross_check[0].finding` | It says the SMP texts "are not yet checked against SIGRAK's own copy" (207a66b7…). This pre-check did that: all 8 SMP competency texts, and those of PAUD, SMA and SMK, match P10 pp. 7–11. | P10 pp. 7–8 (Pasal 8) | Update the finding to say they were checked on 2026-12-15 and match. |
| 8 | low | Sleep 0–1 Bulan numbers | `seven-habits-monitoring.json` `sleep_need_by_age.groups[0].hours_min` = 18 | The headline prints "18 Jam", but its own text says "14-18 jam". `errata[3]` records this as unresolved, yet the numeric fields still encode 18–18. This has no effect on SD/SMP pupils. | SMP p. 74 (text layer); SD p. 73 (image) | Set `hours_min` to 14, or mark the row so apps do not compute from it. |
| 9 | low | Sleep table texts shortened; "identical" note | `sleep_need_by_age.groups[1–3,4].text`; `sleep_need_by_age.source.note` | The texts are first sentences only, with no marker. The 2–6 Tahun text "11-13 jam, termasuk tidur siang." is a mid-sentence fragment. The note says the image copies are identical to the SMP text layer, but they are not word for word. The SMP layer reads "…menjelang masuk sekolah ini, mereka membutuhkan waktu untuk istirahat tidur 11-13 jam". The SD image reads "…menjelang masuk sekolah adalah 11-13 jam". | SMP p. 74; SD p. 73 | Mark the texts as excerpts. Store the full 2–6 sentence from one named document. Change the note to "same table, small wording differences". |
| 10 | low | Wrong source pages (parents' part of monitoring) | `monitoring.principle_parents`, `monitoring.journal.parents_guide[0–2]`, `monitoring.journal.validation_stacking` (inherit `monitoring.source` sd pp. 78–80) | The text is not on SD pp. 78–80. It is printed, word for word, in the Orang Tua/Wali guide. | ortu pp. 73–75 | Give these items their own `source: {doc: "ortu", pages: [73, 74, 75]}`. |
| 11 | low | Launch sentence pages | `launched.source.pages` = [15] | The sentence runs across the page break. | SD pp. 14–15 | Use `[14, 15]`. |
| 12 | low | Parent tips are summaries | `habits[0–6].parent_tip.text` | All 7 are faithful paraphrases, for example "idealnya satu jam sebelumnya" for the print's "sebaiknya 1 jam sebelum tidur". They are not printed text and carry no marker. | ortu pp. 22, 29, 36, 43, 50, 57, 63 | Rename to `summary`, or add `"verbatim": false`. |
| 13 | low | One form title for several guides | `forms.journal[key=A].title`, `forms.journal[key=B].title` | Each stores the SD title ("…bagi Murid Kelas 1 - 4 SD…", "…Kelas 5 - 6 SD…") with sources in other guides too. PAUD p. 81 prints "…bagi Murid Jenjang PAUD…". The titles also drop the "Lampiran n." prefix. | SD pp. 82, 84; PAUD p. 81 | Mark the title as the SD wording, or store `title_by_doc`. |

## 4. Checked and fine

- **P10 SKL.** Checked: the intro, 8 dimension labels and descriptions, the 40 competency texts (PAUD, SD, SMP, SMA and SMK, 8 each), the level intros and `applies_to`, 6 PAUD aspects, 9 focus items and the 4 Pasal 3 texts. All match SIGRAK's copy (pp. 3–11).
  - Three items cross a page break or a hyphen, and I confirmed them by hand: dim1 SMA (pp. 8–9), dim7 SMK (pp. 10–11) and Pasal 3(4) "perundang-undangan".
  - SMP Pasal 8 huruf a–h are complete and in order (pp. 7–8).
  - Every `ref` is right: Pasal 5(3)(4), 6(2), 7, 8, 10(1)(3) and 11(1)(3).
  - The dimension keys equal the codes in `graduate-competency-standard-permendikdasmen-10-2025.json`.
- **P21.** All 40 strings match. The two justified-layout lines were confirmed by hand.
- **P13.** These match: Pasal 16(2), Pasal 17(1) with its 8 items (amendment angka 4), and the ekstrakurikuler text on p. 74.
- **PPA guide.** About 255 strings match on their stated page ±1. They cover scope, dimensions, principles, assessment types, criteria, instruments, techniques and their rules, SMK, processing, report, promotion and graduation.
  - The 12 minimum rapor components match exactly and in order (p. 73), as do the 8 PAUD components.
  - The 17 format fields, the absence rows and the notes match (pp. 70–71). `format.notes[2]` is on p. 71; the window covers it.
  - The PAUD template starts on its given page and runs to p. 138.
- **Worked examples.** All recomputed:
  - Interval: 14/20 × 100 = 70.
  - Budi VII/D (IPA 75,75; BIN; Agama).
  - Pembobotan: Edo 80, Dayu 73, Siti 80, Lani 92. Edo's exact weighted sum is 79.2; the printed 80 comes from rounding each part, as the data notes.
  - Persentase: 75, 50, 100, 100.
  - Rata-rata: 78, 77, 81, 91.
  - The p. 73 row.
  - The differing scores between the guide's own tables are recorded in `cross_check[9]`.
- **Assessment errata.** All 5 are confirmed in SIGRAK's copy:
  - p. 66: 83% against the table's 75.
  - p. 73: 74,5 against the true mean of 74.75.
  - p. 71: "2 opsi … ketiga opsi".
  - p. 71: "ditantai".
  - pp. 74–77: the numbering goes "1. Mekanisme Kenaikan Kelas" then "3. Mekanisme Kelulusan", with no top-level "2.".
  - The p. 52–53 divisor slip is not in `errata`, but `cross_check[5]` records it as a SIGRAK open point. That is enough.
- **Madrasah (sample).** The KMA p. 13 dimensions text matches the scan, as do the p. 67 definition, principles b–d, techniques and further rules (except flag 1).
- **7 KAIH hashes.** All 7 documents match their stored SHA-256.
- **Habits.** The 7 labels and summaries match all six guides ("Mengapa Kebiasaan…": SD p. 15, PAUD, SMP, SMA and ortu p. 15, SLB p. 17). The definition variants match on their pages in each document. Keys and codes `SIGRAK-KAT-KOK-KAIH-01..07` equal `habits_7kaih` in `cocurricular-themes.json`.
- **Recap rule.** "minimal 2/3 dari total hari dalam satu bulan" and the April example match SD pp. 79–80. The same text is in PAUD p. 78, SMP p. 79, SMA p. 80 and SLB p. 104, and not in the Orang Tua/Wali guide. The "21 of 30 days" oddity is recorded in `errata[4]`.
- **Sleep table.** Groups, headlines and texts match the SMP p. 74 text layer and the SD p. 73 image (except flags 8–9). The lansia row (header 6–7, text 7 then 6) is stored as printed.
- **Screen time.** The printed sentence and the 3S principles match SD pp. 70–71.
- **Isi Piringku, legal basis, monitoring principles, journal and month-end text.** All match.
- **Mechanism.** All 29 actions match the SD pp. 76–77 charts, read as images: "Merefleksikan…" in step 5 and the step order 1–7.
- **Forms.**
  - The SLB form p. 107 instructions match the image, including the "tinggal" slip (`errata[0]`).
  - The PAUD p. 81 and SD p. 84 instructions match.
  - The teacher's monthly form on SD p. 88 matches: header fields, columns "Taat Beribadah" and "Aktif Bermasyarakat", "OL / OP", 35 rows, the two notes and the signatures.
  - The reflection title on SD p. 86 matches.
- **7 KAIH errata.** All 5 are real: SLB p. 107 "tinggal", SMP p. 79 missing "pembiasaan", SD p. 80 "selama" twice, the "18 Jam" headline, and "21 hari".
- **Conflicts.** All 4 are real in the print, including SMA p. 70 "Tidur 7-9 Jam" against the table's 8–9 hours.

## 5. Could not check

- **Ditjen Pendis circulation of KMA 1503/2025.** The data's madrasah wording follows this copy. `sources.KMA.published_copy` returns 404, and a variant URL returned an HTML page. See flag 1.
- **RCHK workbook and template folder** (`bit.ly/template7kaih`, Google Drive folder; `Rekapitulasi Catatan Harian Kelas (RCHK) Rombel.rar`). Not downloaded, so `class_journal_recap` is unverified: sheets, columns, statuses, the >20 / ≥11 day thresholds and the final-category formula. So are the 4 template hashes in `templates.files`.
- **Madrasah Panduan Pembelajaran dan Asesmen and the Rapor Digital Madrasah specification.** Not public, as the data itself says.
- **SE Sesjen 14/2025.** Only draft copies exist; the data excludes it (`related_pending`). Not tried.
- **Other gaps:**
  - The in-force status of P21 (`in_force_note`) was not re-verified.
  - Only KMA pp. 13 and 66–68 were read. The heading "G. Pendekatan Pembelajaran Mendalam" was not on p. 13 (probably p. 12).
  - Form titles on the SMP, SMA and ortu image pages were not read.
  - The text layers drop italics, so italics were not compared.
- **Not checked by design.** `school_decides` and `summary_for_apps` are English notes for apps.

## 6. Outside this set (for information)

- PK p. 61 also gives a long-period formative point for 7 KAIH: a jurnal olahraga kept for one semester or three months. The 7 KAIH set does not carry it.
- `sources.P10.note` says the promulgation date and gazette are blank in the e-signed copy. `docs/sources/README.md` gives 13 Jun 2025, BN 2025/410 for SIGRAK's copy. `cross_check[2]` already covers this.
- Open questions for the owner:
  - Which wording is authoritative for the madrasah part, the decree scan or the circulation (flag 1)?
  - Which recap rule should SIGRAK use for the monthly category? The guides use "2/3 of the days of the month", which is 20 days in a 30-day month and 19 in February. RCHK Versi 0.9 uses a fixed >20 / 11–20 / <11, which is three categories. `conflicts[1]` keeps both.
  - What screen-time number should apps use for age 6 and up (flag 2)?

## Re-check after the owner interview (D-661 to D-665)

A separate run on 2026-12-15 checked the changes in commits `5a7a72ce` and `a633cbe0` (`git diff 7b1bea78 a633cbe0 -- docs/data/catalogs/ scripts/data/catalogs/`; the merge from main is not included). The run did not write these changes. Inputs were the task file's *Interview answers*, D-661 to D-665 in `docs/agent/decisions/domain.md`, and the sources below.

### What was checked

- **Rebuild.** Each converter was run once from the repository root against Fondasi `data/` at `b68fd7f`. All three outputs equal the committed JSON byte for byte (`cmp`), and the README checksums match:
  - `archive-classification.json`: `f79e54a4…df6e`.
  - `assessment-report-rules.json`: `3e584304…dd01`. `cross_check` equals `assessment-report-rules.cross-check.json` `items`.
  - `seven-habits-monitoring.json`: `b41ef570…a21a`.
- **D-663, madrasah wording.** SIGRAK's scan `docs/sources/KMA_No_1503_Tahun_2025_Pedoman_Implementasi_Kurikulum_Madrasah.pdf` has SHA-256 `3d523b12…5527` (the same as `sources.KMA.sigrak_sha256`). It has 72 pages and no text layer. I read PDF p. 67, which is printed "- 67 -", as an image. Principle a reads "terpadu dan tidak terpisah dengan pembelajaran;" and the forms text has "Sedangkan asesmen sumatif pada pendidikan dasar…". Both match the data word for word. So do the definition, principles b–d, the techniques and the further rules. The circulation wording now sits in `circulation_variant` (printed p. 68). Its letter number B-249/Dt.I.I.1/Dt.I.I/PP.00/10/2025 of 2025-10-20 matches Fondasi `sources/asesmen-rapor/SOURCE.txt`. This matches D-663: the data follows the scan and keeps the circulation wording as a secondary note.
- **D-664, screen time.** I checked the SD guide (`sd`, SHA-256 `35e5841e…eab`, the same as the stored value) on pp. 70–71. The printed text reads "di atas usia anak 6 tahun ke atas tidak melebihi 2-3 jam per hari". That is the same as `screen_time.printed`, which is unchanged. The age-6 row now has `hours_per_day_min` 2, `hours_per_day_max` 3, `hours_printed` "2-3 jam" and `app_flags_above_hours` 3. This matches D-664.
- **D-662, archive code.** The Lampiran B (pemerintah daerah) list has `400.3.5.1` "Kurikulum, bahan ajar" on p. 57, level 4. Its parent is `400.3.5` "Pendidikan Dasar dan Menengah Pertama". The madrasah codes are `PP.00.4` "RAUDHATUL ATHFAL DAN MADRASAH IBTIDAIYAH" and `PP.00.5` "MADRASAH TSANAWIYAH" (KMA 44/2010 list, p. 70). In `school_suggestions`, codes and labels equal the scheme lists. `sk_task_assignment` now gives `400.3.5.1` / `PP.00.4` / `PP.00.5` and says the school may change the code. `800.1.11.1` stays an ordinary suggestion, and no item still calls it the K4 default. Only the source list was compared: SIGRAK holds no copy of Permendagri 83/2022 in `docs/sources/`. This matches D-662.
- **D-661, recap rule.** `monitoring.recap_rule_setting` has 2 options, `chosen_by: school` and `default: guides_two_categories`. The option texts agree with the data they point to: `monitoring.recap` is 2 categories at 2/3 of the days, and `class_journal_recap.categories` is `days_min` 21, 11–20 and `days_max` 10. The labels and `label_recap` are unchanged. This matches D-661.
- **D-665, worked examples.** `persentase` Edo has scores 83, 83, 60, 84 with the table at 75. The recomputed value is 75, with `matches_printed: true`, and this is the p. 66 erratum value. `deskripsi_poin_penting` Edo has 80, 76, 60, 83. The printed value stays "74,5" and the recomputed value is 74.75 (`matches_printed: false`). `errata[0]` (p. 66) and `errata[1]` (p. 73) carry `sigrak_resolution`, and their printed values are unchanged. This matches D-665. Earlier low flag 4 (status "unresolved" against `cross_check`) now has its reason recorded, so it is settled too.

### Flags

0 high, 0 medium and 5 low.

| # | Severity | Item | Data location | What differs | Suggested fix |
| --- | --- | --- | --- | --- | --- |
| R1 | low | Mixed map | `archive-classification.json` `school_suggestions.sk_task_assignment` | One map mixes the level codes (`kemendagri`, `kemenag_mi`, `kemenag_mts`) with a boolean `school_may_change` and an English `note`. An importer that reads the map as level → code would pick up non-codes. | Move the codes into a `defaults` sub-map, or move `school_may_change` and `note` up one level. |
| R2 | low | Status after the decision | `archive-classification.json` `school_suggestions.status` = "sigrak_proposal" | The K4 default is now an owner decision (D-662). The other items are still SIGRAK proposals. | Add `status: "decided", decision: "D-662"` to `sk_task_assignment`, or note it in the status. |
| R3 | low | Field name and age gap | `seven-habits-monitoring.json` `screen_time.limits[2].hours_per_day_min` | The name could read as a minimum screen time a child needs. It is the lower end of the printed upper limit. This matches D-664's wording ("min 2, max 3"). D-664 does not address the age 5–6 gap from flag 2 ("2-5 tahun", then "6 tahun ke atas"). | Add a short note that 2 is the lower end of the printed limit, not a target. Leave the 5–6 gap for the A6 tracker task, or ask the owner when that task starts. |
| R4 | low | Conflict entry not linked | `seven-habits-monitoring.json` `conflicts[1].kept` = "both (monitoring.recap and rchk)" | There is no key named `rchk`: the data is in `class_journal_recap`. The entry does not point to the new `monitoring.recap_rule_setting`. This was there before the interview. | Change it to "both (monitoring.recap and class_journal_recap); the school chooses, see monitoring.recap_rule_setting (D-661)". |
| R5 | low | Rebuild command | `docs/data/catalogs/README.md` (the line under "Drafts from Fondasi") | The generic command does not show the argument order of `assessment-report-rules.py` (Fondasi set folder, output, then `assessment-report-rules.cross-check.json`). It also does not say that the script must run from the repository root, where it reads the KMA scan to check its hash. My first run without the third argument stopped with `IndexError`. | List the full command for each converter. |

### Carried over

- Flag 3 is partly settled: `sources.KMA` now names the SIGRAK file and hash. `sources.KMA.file` and `sources.P13.file` still name Fondasi's `sources/mapel/`. PPA, P21, P10 and P13 still have no SIGRAK file or hash.
- Flags 5–13 are outside D-661 to D-665 and stay open.
