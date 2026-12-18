# Data pre-check: SMP general-subject CP (Fase D) and SMP structure and JP

Task RS-46 part d (D-447). Agent pre-check of a set this agent did not write; people review only the flagged rows.

## 1. Header

- **Data sets:**
  - `CP-UMUM-SMP-BSKAP-046-2025`: `docs/data/curriculum/cp-umum-smp-bskap-046-2025.json` (17 subjects, 70 elements, 71 outcomes; `linked_sets` PAI).
  - `STRUKTUR-SMP-PERMENDIKDASMEN-13-2025`: `docs/data/regulations/curriculum-structure-smp-permendikdasmen-13-2025.json` (Tabel 6–7, footnotes a–d, the nine general explanations, transition, subject rules, open points).
- **Sources used** (page = PDF page; printed page in brackets where it differs):
  - `docs/sources/Kepka_BSKAP_No_046_H_KR_2025_Capaian_Pembelajaran.pdf`, Lampiran II (pp. 23–347): the section list on every section heading; Fase D of PP pp. 85–86, BIN pp. 96–97, MTK pp. 116–118, BIG pp. 135–136, IPA pp. 156–159, INF pp. 181–183, IPS pp. 192–194, Seni Musik p. 241, Seni Rupa pp. 248–249, Seni Tari pp. 258–259, Seni Teater pp. 266–267, Prakarya Budi Daya pp. 271–272, Kerajinan p. 277, Pengolahan pp. 280–281, Rekayasa pp. 284–286, PJOK pp. 313–314, KKA pp. 341–344. The copy prints no page numbers. the diktum on phases (Fase D = kelas VII–IX, SMP, MTs, Paket B), p. 4.
  - `docs/sources/Permendikdasmen_No_13_Tahun_2025_Perubahan_Permendikbudristek_12_2024_Kurikulum.pdf`: Pasal I angka 2 (Pasal 6), angka 8–9 (Pasal 32, 32A), pp. 3–5; Lampiran II C, pp. 22–26 (printed -16- to -20-); the SD/MI list p. 21 (-15-) for comparison.
  - `docs/sources/Permendikbudristek_No_12_Tahun_2024_Kurikulum.pdf`: Pasal 11 and Pasal 28 (unamended), for the madrasah question.
  - `docs/sources/Kepmendikdasmen_No_127_P_2025_Pedoman_Implementasi_Koding_dan_Kecerdasan_Artifisial.pdf`: BAB I D (scope, PDF p. 5) and BAB II B (delivery, PDF p. 6), for the KKA question.
- **Date:** 2026-12-19.
- **Method:** I extracted every page of both decrees with `pdftotext -layout` into a scratch folder outside the repo and checked both SHA-256 values against the files' `source` blocks (both match). A Python script (`-I`) normalised whitespace and the zero-width spaces of the 046 copy, cut each subject's Fase D block (from the "Fase D (" heading to "Fase E (" or the next section), and tested every `text`, `translation_en` and `element_intro` as an exact substring. It then removed the matched texts from the block and printed what was left, so any uncovered text would show. The same script checked heading, lead-in, element heading with decree number, IPA sub-element bullets, outcome codes and page numbers. I read the element tables of every subject. For the structure file I compared every JP cell, total row, footnote and rule text with the printed pages, and recomputed the sums.

## 2. Summary

- **Checked:**
  - CP file: 17 subjects; 71 outcome texts, 3 English translations, 6 IPA element intros; 70 element names and codes; 17 headings and 17 lead-ins; outcome codes and pages; the subject list against all 46 Lampiran II sections; 13 `source_anomalies` and 8 printed quirks in `conventions[1]`.
  - Structure file: 72 JP cells and 18 total-row values in Tabel 6–7; 48 derived per-week values; 8 footnotes; 9 general explanations; 6 subject rules; 2 transition texts; 5 open points.
- **Flagged:** 8 rows. 0 high, 0 medium and 8 low.
- **Main finding:** both files match their decrees. All 71 outcomes are word for word, and the residue check left only headings, so nothing in 046 Fase D is missing. Every JP value, total and footnote matches Tabel 6–7. The flags are stale notes, a missing page, and two cross-references that would help an importer or Tim Validasi.
- **Subject list confirmed:** Lampiran II has a Fase D CP for exactly these 17: PP, BIN, MTK, BIG, IPA, IPS, INF, the four Seni (XVIII.1–4), the four Prakarya (XIX.1–4), PJOK and KKA. The Tingkat Lanjut subjects, Fisika, Kimia, Biologi, Sejarah, Geografi, Ekonomi, Sosiologi, Antropologi, Prakarya dan Kewirausahaan (XX) and the six foreign languages start at Fase E or F. IPAS ends at Fase C. Religion (I.1–6) is replaced by BKPDM 020/2026, as the file says.
- **EYD V:** every Indonesian value in both files is a quote from a decree and stays as printed. SIGRAK's own notes are English. No EYD flags. Printed forms that differ from KBBI stay quoted: "persaman" (documented), "aritmatika" (KBBI "aritmetika", MTK 4.1, p. 116), "Bhinneka" (PP 4.3).

## 3. Flags

| # | Severity | Item | Data location | What differs | Source location | Suggested fix |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | low | CP file, metadata | `cp-umum-smp-bskap-046-2025.json` `extraction.conventions[9]` | Says "'linked_sets' is empty … its link is added once its version code is fixed". `linked_sets[0]` already links PAI to `CP-PABP-SMP-BKPDM-020-2026`, which is the version code of the SMP religion file, and its five element names match that file. | Not a decree item; `cp-pendidikan-agama-smp-bkpdm-020-2026.json` `version_code` | Rewrite the convention to describe the PAI link as it is now. |
| 2 | low | CP file, stale notes after part c | `extraction.conventions[5]`; `subjects[4].notes[0]` (IPA), `subjects[5].notes[0]` (IPS), `subjects[6].notes[0]` (INF), `subjects[11..14].notes[0]` (PKY) | They say IPA, IPS, INF and PKY are "not in subjects.json yet". Part c (#197) added all four to `subjects.json`. | Not a decree item | Remove the "not yet" wording. |
| 3 | low | CP file, Seni and Prakarya branch codes | `subjects[7..14].topic_branch_codes` (all `[]`); `extraction.conventions[5]` | The convention keeps the lists empty "until SMP topics exist". The part b files now use the topic segments `SB-MUS`, `SB-RUPA`, `SB-TARI`, `SB-TEATER`, `PKY-BUDIDAYA`, `PKY-KERAJINAN`, `PKY-PENGOLAHAN` and `PKY-REKAYASA` (D-656). The SD file fills this field (for example `["MUS","SM","SMU"]`). | Not a decree item; D-656 | Fill each list with its `cp_key` (for example `["SB-MUS"]`), or say why it stays empty. |
| 4 | low | CP file, Prakarya branch key | `subjects[11..14].prakarya_branch` | The CP file names the Prakarya branch `prakarya_branch`. The topic files and their allocations use `art_branch` for both SB and PKY (D-656, D-458). The labels are the same ("Prakarya Budi Daya" and so on). This is the same gap as the importer follow-up on `artBranchByLabel`. | Not a decree item; D-656 | Note in the conventions that `prakarya_branch` here equals `art_branch` in the topic files, or use one key. |
| 5 | low | INF and KKA, elements with no Fase D text | `subjects[6].notes[1]` (INF, ends "pre-check item"); `subjects[16].notes[0]` (KKA) | Confirmed: Fase D prints text for INF 1.1–1.2 only (no Analisis Data, no Algoritma dan Pemrograman) and for KKA 2.1–2.4 only (no Algoritma Pemrograman, no Analisis Data). The notes leave out that both sections still require every element: "Semua elemen harus dicakup dalam pembelajaran sesuai Capaian Pembelajaran" (INF) and the same sentence for KKA. INF 1.1 itself names "himpunan data terstruktur" and "lembar kerja pengolah data". This supports the part b choice to link E3/E4 topics to E1. | 046 p. 182 (INF element table and note), pp. 182–183 (Fase D); p. 342 (KKA note), p. 344 (KKA Fase D) | Quote the sentence in both notes. Replace "pre-check item" with "confirmed by the D-447 pre-check, 2026-12-19". |
| 6 | low | Structure file, footnote a pages | `curriculum-structure-smp-permendikdasmen-13-2025.json` `subject_rules_smp.items[0].pages` | `[22, 23, 24]` covers the religion rows and the Tabel 6 footnote, but not the Tabel 7 footnote a. | 13/2025 p. 25 (-19-), "Keterangan: a)" | Add 25. |
| 7 | low | Structure file, scope "SMP/MTs" | `level`; key `jp_allocation_smp_mts`; `open_points[2]` | The tables are printed for "sekolah menengah pertama, madrasah tsanawiyah", so `level: "SMP/MTs"` is correct as a quote. SIGRAK uses the file for SMP only (D-620): KMA 1503/2025 gives MTs 144/128 JP kokurikuler, not 360/320. An importer that reads `level` would apply the SMP kokurikuler to MTs. Today only the free-text `note` says otherwise. See section 4 for the madrasah question. | 13/2025 p. 22 (-16-) heading C and Tabel 6 title; p. 23 (-17-) Tabel 7 title | Keep the printed wording. Add a machine-readable field for SIGRAK's use, for example `applies_to_levels: ["smp"]`, with the reason (D-620, KMA 1503/2025). |
| 8 | low | Structure file, KKA delivery | `smp_structure_rules.items[7]`; `subject_rules_smp.items[4]` | Correct as printed: KKA is an elective that the school "dapat" offer. The file does not say that Kepmendikdasmen 127/P/2025 also allows KKA to be integrated into other subjects, run as kokurikuler, or run as an extracurricular activity, and that this covers SMP. D-452 records that choice for SD only. | 13/2025 p. 26 (-20-) rule 8; 127/P/2025 PDF p. 5 (BAB I D: "jenjang pendidikan dasar dan jenjang pendidikan menengah") and PDF p. 6 (BAB II B 1–4) | Add a cross-reference to the 127/P file in `subject_rules_smp.items[4]`. The decision on SMP and MTs goes to the owner (section 4). |

## 4. Open points for Tim Validasi and the owner

- **Tables titled "SMP/MTs" against D-620 (MTs from KMA 1503).** My view: consistent, if the reason is recorded.
  - The Permendikdasmen's own wording covers MTs. Amended Pasal 6 huruf c (13/2025 p. 3) and Lampiran II C (p. 22) name "madrasah tsanawiyah". Neither regulation exempts madrasah from Tabel 6–7.
  - The same regulation leaves two matters to the Minister of Religious Affairs. Pasal 11 ayat (2) of 12/2024 (unamended) gives the CP of "mata pelajaran kekhasan keagamaan" to that minister. Pasal 28 gives implementation in "Satuan Pendidikan keagamaan" to the same ministry.
  - A madrasah is general education with a religious character, not "pendidikan keagamaan" in the strict sense, so Pasal 28 does not plainly cover it. KMA 1503/2025 is Kemenag's own rule for the madrasah it runs.
  - The MTs file records that its general-subject intrakurikuler JP equal Tabel 6–7. The two sources therefore differ only in the religion subjects and in kokurikuler time.
  - Following the KMA for MTs is what madrasah do in practice, and it agrees with Pasal 11 ayat (2). It is not a contradiction of 13/2025, but SIGRAK should state the basis (flag 7).
  - Tim Validasi should confirm that KMA 1503/2025 cites Permendikbudristek 12/2024 or 13/2025 as its basis. The KMA is a scan, and I did not read it.
- **KKA as kokurikuler at SMP/MTs.** For SMP, yes. The scope of 127/P/2025 is "jenjang pendidikan dasar dan jenjang pendidikan menengah" (PDF p. 5), and SMP is part of pendidikan dasar. Its four delivery options are not tied to a level (PDF p. 6). `docs/data/regulations/coding-ai-kepmendikdasmen-127-p-2025.json` describes itself as covering only SD/MI, and its own pre-check should widen that. For MTs, 127/P is a Kemendikdasmen decree. The MTs rule comes from KMA 1503/2025, which stores KKA as 72 JP "paling banyak" (another agent checks that file). The owner decides whether SIGRAK offers `delivery: cocurricular` at SMP, and at MTs.
- **SB name next to PKY (D-670).** The regulation's row "Seni, Budaya, dan Prakarya" holds all eight branches (Tabel 6–7, footnote b). Under D-670, only the four art branches carry that name, while Prakarya is a separate subject, `PKY` "Prakarya". A pupil in Prakarya Budi Daya would see "Prakarya", and a pupil in Seni Musik would see "Seni, Budaya, dan Prakarya", which names a Prakarya they do not take. This is a naming judgement, not a data error. Tim Validasi or the owner should confirm the label, or show the branch ("Seni Musik") as the main label.
- **Seni Teater 4.1** "analisis karakteristik, dan sosiologis" (p. 266) is kept as printed, and I agree. Fase E 5.1 (p. 267) reads "analisis karakteristik dan sosiologis", so the decree is at least consistent. Any fix (for example a missing "fisiologis, psikologis") needs an erratum, not a guess.

### Verdicts on items the files already list

- **CP `source_anomalies` (13):** all confirmed against the pages cited.
  - INF heading "XI" (p. 182): kept as printed, grades 7–9 are right.
  - INF two elements; IPS lowercase "kelas" and no "dan" (p. 192); KKA heading without Paket B (p. 344).
  - Kerajinan 1.4 with its own lead-in (p. 277); Seni Teater 4.1 (p. 266); BIG 3.3 "Menulis-Mempresentasikan" (p. 136).
  - The six Prakarya headings worded differently from the element tables (pp. 272, 277, 285): the element tables (pp. 271–272, 274–275, 280–281, 285) give the stored names, so storing the table name and keeping `heading_as_printed` is right.
- **CP printed quirks in `conventions[1]`:** all 8 confirmed.
  - "persaman" (p. 117) and "; Menyatakan" (p. 116).
  - "meresponnya" (p. 136), "tidak lanjut" (p. 194) and "aspek- aspek" (p. 272, mid-line, so not line-break hyphenation).
  - The missing full stop in Kerajinan 1.1 (p. 277) and the MTK lead-in (p. 116).
  - A scan for repeated words, missing full stops and capitals after "," or ";" found nothing else undocumented.
- **Structure `open_points` (5):**
  - 1, the "Pilihan/Muatan Lokal" row means required plus one item: confirmed by the sums (1.044 + 72 = 1.116; 928 + 64 = 992).
  - 2, the totals use the Muatan Lokal maximum: confirmed.
  - 3, MTs: see above.
  - 4, "Muatan pelajaran" (p. 25) against "Muatan pembelajaran" (p. 21): confirmed.
  - 5, unamended 12/2024 articles: confirmed. Relevant ones for SMP include Pasal 11 ayat (2), Pasal 28 and Pasal 31 (Kurikulum 2013 allowed until 2025/2026, Kurikulum Merdeka by 2026/2027 at the latest).

## 5. Checked and fine

- **CP text:** 71 of 71 outcomes, 3 of 3 BIG translations and 6 of 6 IPA element intros are exact substrings of the decree. After removing them, each subject's Fase D block holds only the heading, the lead-in and the element headings. MTK's five stored paragraph breaks match the decree's paragraph ends (4.1, 4.2, 4.4 ×2, 4.5).
- **Elements:** all 70 names match the element tables. The PP, BIN, MTK, BIG, PJOK and SB codes reuse the SD codes. The new IPA, IPS, INF, PKY and KKA codes follow table order. IPA's six sub-element bullets match the decree. All 71 `decree_number` and element headings match.
- **Codes and pages:** outcome codes run `<version>-<cp_key>-D-01…` without gaps. Outcome pages match the decree. SB-RUPA 4.3 is `[248, 249]` because its heading is on p. 248 and its text on p. 249, which is acceptable. Subject page ranges, decree section numbers and `source` metadata (date 16 July 2025 on p. 6, 1,691 pages, SHA-256) are correct.
- **JP:** every Tabel 6 cell (72/36/108, 72/36/108, 180/36/216, 144/36/180, 144/36/180, 108/36/144, 108/36/144, 72/36/108, 72/36/108, 72/36/108; KKA 72/–/72; Muatan Lokal 72/–/72) and every Tabel 7 cell (the same rows at 64/32/96 … 160/32/192, KKA and Muatan Lokal 64) match pp. 22–25.
  - Totals 1.044/360/1.404, 1.116/360/1.476 and 1.188/360/1.548 (Tabel 6) and 928/320/1.248, 992/320/1.312 and 1.056/320/1.376 (Tabel 7) match.
  - The derived per-week values (29 JP intrakurikuler, a kokurikuler share of 25.6%) are correct and labelled as derived. Pasal 19 makes kokurikuler an annual allocation, and the file says so.
- **Footnotes and rules:** footnotes a–d of both tables and the nine general explanations are exact quotes with the right pages. Rule 7 (sport and art classes) and rule 9 (diversifikasi) are rightly marked as new compared with SD/MI. The Seni and Prakarya choice (the school offers at least one of eight, the pupil takes one), the KKA elective status, and Muatan Lokal as "paling banyak" 2 JP per week are all as printed.
- **Transition:** Pasal 32 huruf b (Pasal 6 huruf c is SMP/MTs in the amended list, p. 3) and Pasal 32A (KKA from 2025/2026) are quoted correctly from p. 5.
- **Effective weeks:** 36 (VII–VIII) and 32 (IX) are the tables' printed assumptions. The part b files' 18 + 18 and 18 + 14 weeks add up to them.
- **No extra JP rule:** confirmed. The only "menambahkan" in the SMP part concerns Program Kebutuhan Khusus (rule 5).

## 6. Could not check

- **KMA 1503/2025:** scanned, and checked by another agent. I relied on the MTs file's own note for its kokurikuler figures (144/128) and for the equal intrakurikuler JP.
- **TP/ATP topic files:** out of scope; other agents check them.
