# Data pre-check: official SD CP text (Kepka BSKAP 046/2025)

Task RS-61 part c (D-447). Agent pre-check of a set this agent did not write; people review only the flagged rows.

## 1. Header

- **Data set:** `CP-UMUM-SD-BSKAP-046-2025`, the official CP text, Fase A–C, of the general SD subjects with a national CP. Written in RS-17 (2026-11-28), after the RS-15 pre-check, so never checked before.
- **Files checked:** `docs/data/curriculum/cp-umum-sd-bskap-046-2025.json` (11 decree subjects: PP, BIN, MTK, BIG, IPAS, Seni Musik, Seni Rupa, Seni Tari, Seni Teater, PJOK, KKA; 48 elements; 135 outcome rows; `linked_sets` with the 5 PAI elements). Cross-checked with `docs/data/curriculum/sigrak-sd-2026-r1-umum.json` (12 subjects, 432 topics) and `docs/data/curriculum/cp-pendidikan-agama-sd-bkpdm-020-2026.json` (PAI element names only).
- **Source used** (page = PDF page; the copy prints none): `docs/sources/Kepka_BSKAP_No_046_H_KR_2025_Capaian_Pembelajaran.pdf`, SHA-256 `45809d2c88a612f90ee5adbd60d71a8952527d6924c626d126ea6926ae3d3394` (matches `docs/sources/README.md`), Lampiran II: PP pp. 76–85, Bahasa Indonesia pp. 88–96, Matematika pp. 106–116, Bahasa Inggris pp. 126–135, IPAS pp. 146–153, Seni Musik pp. 234–241, Seni Rupa pp. 243–248, Seni Tari pp. 250–258, Seni Teater pp. 260–266, PJOK pp. 302–313, KKA pp. 338–343.
- **Date:** 2026-12-14.
- **Method:** I extracted only these page ranges with `pdftotext` (layout and plain, one page at a time) into a scratch folder outside the repo. Python scripts (`-I`) then:
  1. matched every stored `text`, `translation_en` and `element_intro` (135 rows, 6 translations, 12 intros) against the decree after collapsing whitespace only, with no other normalisation;
  2. took each phase's decree region (from its heading to the next phase heading, or to Fase D) and removed the stored heading, `lead_in` and texts in order: what was left was only the element numbers and element headings, so every text is complete, in decree order, and nothing from Fase D or a neighbouring element is inside it;
  3. compared each paragraph break in the decree (a line ending in a zero-width space) with the stored newlines;
  4. computed the page span of each phase and outcome (element heading to last word) and compared it with `pages`;
  5. checked headings, `decree_number`, element names and `name_en` against the printed element headings, outcome codes (D-226) and `order`, and the `phases` list of each element;
  6. resolved every topic's `element_codes` in the topic file against this file and `linked_sets`, with subject, phase, art branch and joined `element` name.
  I also read the rendered pages 96, 112 and 343 to confirm the text layer matches the print.

## 2. Summary

- **Checked:** all 135 outcome rows of Fase A–C, word for word (no sampling); 29 phase headings and lead-ins; 48 elements; 5 PAI linked elements; 432 topics and their element links; source block and hashes.
- **Flagged:** 4 rows. 0 high, 0 medium and 4 low.
- **Main finding:** the stored text is the decree text. All 135 rows, the 6 English versions and the 12 IPAS element intros match the print exactly, are complete, and contain no Fase D text. The printed spelling is kept as printed (D-452): "Menunjukan" (MTK 1.2), "merespon" and "meresponnya" (BIG), "sehari- hari" (MTK 3.2; the space is mid-line in the print, p. 115), the missing ")" in Bahasa Indonesia 3.1 (p. 96) and the missing final "." in PJOK 3.1 (p. 312). Nothing was "corrected" to EYD.

## 3. Flags

| # | Severity | Item | Data location | What differs | Source location | Suggested fix |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | low | Source block, file hash | `cp-umum-sd-bskap-046-2025.json` `source` | No `sha256` and no `pages_total` for the PDF. The SMP sibling `cp-umum-smp-bskap-046-2025.json` and the page index `docs/data/regulations/cp-decree-sd-index-kepka-bskap-046-h-kr-2025.json` record them for the same file. The PDF hashes to `45809d2c…3394` today. | `docs/sources/README.md` (SHA-256 of the 046 PDF); PDF has 1,691 pages | Add `"sha256": "45809d2c88a612f90ee5adbd60d71a8952527d6924c626d126ea6926ae3d3394"` and `"pages_total": 1691` to `source`. |
| 2 | low | Extraction note, printed typos | `extraction.conventions[0]` | Lists "'kabupaten/kota,dan'" as a decree typo copied into the data. No stored text has it: that form is in section C (Tujuan) on p. 81, which is not stored. PP 3.4 (`…-PP-C-04`) prints and stores "kabupaten/kota, dan" (p. 85). | 046 p. 81 (Tujuan); p. 85 (PP 3.4) | Remove 'kabupaten/kota,dan' from the list. |
| 3 | low | Printed heading slips shown to users | `subjects[cp_key=BIG].phases[1].heading`; `…-BIG-C-01.heading_as_printed`; `…-SB-TEATER-B-03.heading_as_printed` | Kept as printed, which is right under D-452 and recorded in `source_anomalies`: Bahasa Inggris Fase C reads "Umumnya untuk Kelas III dan IV" (grades stored as 5–6), 2.1 reads "(Listening - Writing)", Seni Teater 2.3 reads "Bekerja Secara Artistik". If the app shows `heading` as the phase label, teachers see the wrong grades for Fase C. | 046 p. 134 (BIG Fase C heading, 2.1); p. 265 (Teater 2.3) | No data change. The app builds the phase label from `phase` and `grades`, and shows the element name from `elements[]`. The printed strings stay for reference. |
| 4 | low | Hash table of the topic file | `docs/data/curriculum/README.md`, the hash tables in "SIGRAK R1 dataset" and "Official CP and the general-subject topics" | `sigrak-sd-2026-r1-umum.json` is listed as 2,450,068 bytes, `7a8b136d…5e57`. The file is now 2,481,962 bytes, `b82293897d49636ec2e73c22682046c045670b842962ad676faf36372653c181` (changed by D-458 and later edits). The row for this CP file (109,437 bytes, `056b3550…baa6`) is correct. | — (internal) | Update both rows in the data PR that activates the set, after its last change. |

## 4. Checked and fine

- **Text:** 135/135 outcome texts, 6/6 `translation_en` and 12/12 `element_intro` match the decree word for word. Each phase region, minus the stored text, leaves only element numbers and headings: nothing is missing, cut short or added.
- **No Fase D text:** every phase ends before the next phase heading; the last phase of each subject ends before "Fase D" (IPAS before section VII IPA, p. 153).
- **Paragraph breaks:** the stored newlines (MTK 1.2, 2.1 ×2, 2.2, 3.1, 3.2) are the only paragraph breaks inside element texts. MTK 1.2 "Contoh:" is followed by a picture (rendered p. 112), recorded in `figure_note`.
- **Headings and lead-ins:** all 29 phase headings and lead-ins match the print, including the printed variations (":" in PP and Seni Musik, "." elsewhere; lower-case "fase" in Bahasa Inggris and Seni Teater; "SD/MI" without "Program Paket A" in KKA).
- **Pages:** subject start pages match the section headings (II p. 76, III.1 p. 88, IV.1 p. 106, V.1 p. 126, VI p. 146, XVIII.1–4 pp. 234, 243, 250, 260, XXI p. 302, XXVIII p. 338). Phase and outcome `pages` run from the heading page to the last word in all 135 rows (PP-A-02, BIG-C-02, SB-RUPA-A-02 include the previous page because their element heading is there). Phase start pages agree with the page index file.
- **Elements and codes:** element names and `name_en` match the printed headings (Seni Rupa "Making/Creating", Seni Teater "Reflection"); `decree_number`, `order` and codes `CP-UMUM-SD-BSKAP-046-2025-<cp_key>-<phase>-<nn>` are sequential and unique; each element's `phases` list equals the phases that have an outcome for it. KKA: the six elements follow the table on pp. 341–342; Algoritma Pemrograman and Analisis Data have no Fase C outcome, as in the decree (p. 343). No Fase A for Bahasa Inggris (p. 132) or IPAS (p. 149).
- **PAI link:** the 5 `linked_sets` element names and phases A–C resolve in `cp-pendidikan-agama-sd-bkpdm-020-2026.json` `religions[key=islam]`.
- **Topic links:** all `element_codes` in the 432 topics resolve, belong to the topic's subject, and match the art branch for Seni dan Budaya. Each topic's `element` equals its elements' names joined by "; ", except the 11 PJOK topics marked `element_not_in_cp`. The only links to a phase without CP are the 20 Bahasa Inggris grade 1–2 topics, all marked `no_cp_in_phase`. Every element and phase has at least one topic, except Seni Tari and Seni Teater (no topics yet, a known gap).
- **Hashes:** the PDF matches `docs/sources/README.md`; this file matches its README row.

## 5. Could not check

- **PAI text:** not stored in this file (it links to the BKPDM 020/2026 set, pre-checked in `religion-mi-cp.md`).
- **Muatan lokal (BJW, SSD, KTB):** no national CP; their topics have `element_codes` null, as intended.
- **Italics:** the text layer drops them (for example "number sense"); the conventions say so. Not compared.

## 6. Outside this set (for information)

- The page index `docs/data/regulations/cp-decree-sd-index-kepka-bskap-046-h-kr-2025.json` gives IPAS `pages` [146, 152]; the IPAS section ends on p. 153 (Fase C 2.2, before VII IPA). Correct it when that set is next touched.
