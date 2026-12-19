# Data pre-check: SMP/MTs profiles, subjects and TKA framework

Task RS-46 part d (D-447). Agent pre-check; people review only the flagged rows. High tier (D-542). The data stays draft (D-619); Tim Validasi approves (D-547).

## 1. Header

- **Data set:** `PROFIL-SMP-2026` and the MTs profile, the SMP/MTs entries of `subjects.json`, the TKA SMP framework, and the README rows for the RS-46 files.
- **Files checked:**
  - `docs/data/profiles/smp.json`, `docs/data/profiles/mts.json`: every field of `versions[0]`. Shape compared with `sd.json` and `mi.json`.
  - `docs/data/curriculum/subjects.json`: the 22 entries with `smp` or `mts` in `levels`, plus BJW.
  - `docs/data/tka/kerangka-tka-smp.json`: all 425 leaf values. Shape compared with `kerangka-tka-sd.json`.
  - `docs/data/curriculum/README.md`, `docs/data/profiles/README.md`.
- **Sources used** (page = PDF page; the printed page follows when it differs):
  - `Permendikdasmen_No_13_Tahun_2025_…Kurikulum.pdf`: Pasal 32A (PDF 5) and Pasal II. Lampiran II C Tabel 6–7 on printed pp. 16–18 (PDF 22–24), notes on printed p. 19 (PDF 25), SMP explanation item 8 on printed p. 20 (PDF 26). Printed page = PDF − 6.
  - `KMA_No_1503_Tahun_2025_…Kurikulum_Madrasah.pdf`: Lampiran II BAB III C, Tabel 6–8, pp. 32–35, and rule 7 on p. 36. Scan; page images read; printed page = PDF.
  - `Kepmendikdasmen_No_127_P_2025_…Koding_dan_Kecerdasan_Artifisial.pdf`: Tujuan B.1 and Ruang Lingkup D.2 on PDF 5 (printed 2), BAB II B Strategi Pembelajaran on PDF 6 (printed 3). Lampiran printed n = PDF n+3.
  - `Kepka_BSKAP_No_046_H_KR_2025_Capaian_Pembelajaran.pdf`: Lampiran II XVIII Seni (PDF 234–266) and XIX Prakarya (PDF 268–286).
  - `Perka_BSKAP_No_047_H_AN_2025_Kerangka_Asesmen_TKA_SD_MI_dan_SMP_MTs.pdf`: SMP chapters pp. 15–25, samples IV.B pp. 36–46. Printed page = PDF.
  - `Kepmendikdasmen_No_56_Tahun_2026_Pedoman_Penyelenggaraan_TKA_dan_AN.pdf`: BAB II A (PDF 6), BAB IV (pp. 28–30), schedule (pp. 44–45), BAB V, BAB X (pp. 49–50). Printed = PDF − 3; pages below are PDF pages.
  - `Permendikdasmen_No_9_Tahun_2026_…Asesmen_Nasional.pdf`: Pasal 5 ayat (3) huruf a (PDF 3).
  - `Permendikdasmen_No_6_Tahun_2026_Budaya_Sekolah_Aman_dan_Nyaman.pdf`: Pasal 18 ayat (3) huruf b (p. 10).
  - `Panduan_Pembelajaran_dan_Asesmen_Revisi_2025.pdf`: PDF 74 (rapor through e-rapor/Dapodik) and PDF 146 (SMP rapor format with the Wali Kelas signature).
  - `Pedoman_Kalender_Pendidikan_Prov_Jawa_Tengah_2026_2027.pdf`: Menimbang b (PDF 2), Memperhatikan 3 (PDF 6).
  - `KMA_No_512_Tahun_2026_Pedoman_Kurikulum_Berbasis_Cinta.pdf`: Diktum KESATU. Scan; only the reason text already in the profile is used.
- **Date:** 2026-12-19.
- **Method:**
  - Decree text was extracted with `pdftotext -layout` into a scratch folder outside the repo. The scanned KMA pages were read from images.
  - A Python script (`-I`) walked every string in `kerangka-tka-smp.json`, normalised it and searched the per-page text of 047 and 56/2026. The 39 misses were column-split table text and code keys; each was checked by hand.
  - A second script normalised `code`, `name`, `aliases` and `level_names` of all subjects (92 names on the SMP/MTs entries) to lowercase alphanumerics and looked for names that point to two subjects. It also resolved the structure keys of both profiles' allocation files to subjects.
  - Profile claims were checked one by one against the sources above. File sizes and SHA-256 were computed for the README check.

## 2. Summary

- **Checked:**
  - Profiles: 38 claims, 7 `to_verify` items.
  - `subjects.json`: 22 SMP/MTs entries, 36 aliases, 92 names for collisions, and levels against 13/2025 Tabel 6–7 and KMA 1503 Tabel 6–8.
  - TKA: 425 leaf values, 12 sample items (counts only), 7 `source_quirks`.
  - Two READMEs.
- **Flagged:** 16 rows. 0 high, 4 medium and 12 low.
- **Main finding:** the content of all three data sets matches the regulations. No alias collision. No TKA value differs from 047 or 56/2026, and no stimulus, question or key is copied. The medium flags cover naming and scope choices rather than wrong official text:
  - the SB name next to PKY (flag 1);
  - the KKA cocurricular option at MTs (flag 2);
  - Bahasa Jawa at SMP/MTs (flag 3);
  - the RDM report target without a source (flag 4).
- **Known issues** (confirmed, not counted):
  - `default_teacher` is `class_teacher` for PP, BIN, MTK, SB and KKA (`subjects[11,12,13,18,22].default_teacher`). That is wrong at SMP/MTs, where each subject has its own teacher, but it is already documented in the conventions and as a code follow-up.
  - Both decrees give no TKA item count and no central/regional content split. 56/2026 BAB V no. 7 says only "minimal 1 paket soal per mata pelajaran". `kerangka-tka-smp.json` correctly leaves these out.
  - `subjects[1].competency_statement.text` in the TKA file ends "…sub-elemen."; the printed table reads "sub-elemen berikut:". The field's `note` already says so.

### Verdicts on `to_verify` and `source_quirks`

| File | Item | Verdict |
| --- | --- | --- |
| smp.json | `to_verify[0]` `homeroom_jtm_default` null | Confirmed. No SMP value exists in `docs/sources/`. Keep null until a source is added. |
| smp.json | `to_verify[1]` `rpm_extra_fields.kbc` off | Open. D-368 covers SD only. Owner decision needed (section 4). |
| smp.json | `to_verify[2]` `calendar_source` provincial_kaldik | Confirmed for Jawa Tengah. The provincial kaldik covers SMP/SMPLB/MTs (Pedoman Kalender Jateng 2026/2027, Menimbang b, PDF 2). The entry can be closed. |
| smp.json | `to_verify[3]` `cocurricular_jp_source` all_compulsory | Confirmed. Tabel 6–7 give kokurikuler JP to every compulsory subject, Bahasa Inggris included; KKA and muatan lokal show "-" (13/2025 printed pp. 16–18, PDF 22–24). The entry can be closed. |
| mts.json | `to_verify[0]` `homeroom_jtm_default` 6 | Open. No official copy of KMA 736/2026 or KMA 943/2026 in `docs/sources/`. |
| mts.json | `to_verify[1]` `cocurricular_jp_source` some_subjects | Value confirmed: only four subjects per grade carry kokurikuler JP in KMA 1503 Tabel 6–8 (pp. 32–35). The reason text is stale (flag 8). |
| mts.json | `to_verify[2]` `external_assessments.akmi` | Open. No AKMI source in `docs/sources/`. |
| kerangka-tka-smp.json | all 7 `source_quirks` | Confirmed as documented:<br>• "Linier"/"linear" (047 pp. 21, 42)<br>• "peginterpretasian" (p. 24)<br>• "Teorema Pythagoras." (p. 23)<br>• generalisasi row without a full stop (p. 20)<br>• BIN sample no. 3 labelled PGK MCMA but answered Benar/Salah (p. 38)<br>• Setuju/Tidak Setuju (pp. 8, 41)<br>• SMP mata uji named "Bahasa Indonesia dan Literasi" in the schedule (56/2026 p. 45) |

## 3. Flags

| # | Severity | Item | Data location | What differs | Source location | Suggested fix |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | medium | SB name next to PKY, SMP and MTs | `subjects.json` `subjects[18].level_names` ("Seni, Budaya, dan Prakarya" for smp and mts); `subjects[19]` (PKY "Prakarya") | The regulations do use "Seni, Budaya, dan Prakarya" at SMP/MTs, but only as the name of the whole table row. That row holds eight choices: four art branches and four Prakarya branches. SD uses "Seni dan Budaya". SIGRAK splits the row into SB and PKY (D-670), yet gives SB the row's full name. A teacher then sees an SB subject whose name includes Prakarya, next to a separate Prakarya subject. 046 also keeps Seni and Prakarya as separate CP groups. | 13/2025 Tabel 6 printed p. 16 (PDF 22), Tabel 7 printed p. 18 (PDF 24), notes printed p. 19 (PDF 25); KMA 1503 Tabel 6–8 pp. 32–35; 046 Lampiran II XVIII (PDF 234–266) and XIX (PDF 268–286) | Owner choice (section 4, options A–D). Recommended: B or C. |
| 2 | medium | KKA `cocurricular` option, MTs | `subjects[22].delivery.options`, `.source` | 127/P/2025 is a Kemendikdasmen decree. It names the Kementerian Agama only as an addressee in Tujuan B.1. KMA 1503 rule 7 names KKA only as an elective subject and is silent on a cocurricular delivery. So the cocurricular option at MTs has no madrasah source. SMP is covered: see flag 12. | 127/P Tujuan B.1 and Ruang Lingkup D.2, PDF 5 (printed 2); KMA 1503 rule 7, p. 36 | Tim Validasi to confirm that MTs may use the 127/P cocurricular route. Until then, add a `to_verify` note for MTs, or limit the cocurricular option to SMP. |
| 3 | medium | BJW (Bahasa Jawa) levels | `subjects[23].levels` = `["sd","mi"]` | The Jawa Tengah kaldik cites the Governor's decrees that make Bahasa Jawa muatan lokal for SD/SDLB/MI, SMP/SMPLB/MTs and SMA. SMP/MTs schools in Jawa Tengah cannot pick BJW. The part c plan kept BJW at SD/MI on purpose, but that left SMP/MTs uncovered. | Pedoman Kalender Jateng 2026/2027, Memperhatikan 3, PDF 6 (Keputusan Gubernur 423.5/5/2010 and 423.5/27/2011) | Add `smp` and `mts` to BJW `levels` (the SMP/MTs topics can follow later), or record the gap as a follow-up row. |
| 4 | medium | MTs report target | `mts.json` `versions[0].report_export_target` = `"rdm"` | No source in `docs/sources/` names RDM as the madrasah rapor app, and the profile has no `to_verify` entry for it. | none found | Add a `to_verify` entry, or add an official RDM source. |
| 5 | low | SMP report target | `smp.json` `versions[0].report_export_target` = `"e_rapor_smp"` | Only partly supported. The Panduan says rapor go "melalui e-rapor/dapodik" but does not name an e-Rapor SMP app. The profile has no `to_verify` entry. | Panduan Pembelajaran dan Asesmen Revisi 2025, PDF 74 | Cite PDF 74 in the profile, or add a `to_verify` entry. |
| 6 | low | Stale source text, SMP | `smp.json` `versions[0].rule_sets.tp_atp_defaults[0].source` | Reads "belum ditulis, menunggu RS-46 bagian b". Part b is done: eight `sigrak-smp-2026-r1-*.json` files, status draft. | — | Point to the eight files (status draft). |
| 7 | low | Stale source text, MTs | `mts.json` `versions[0].rule_sets.tp_atp_defaults[0].source`, `[1].source` | Same "belum ditulis, menunggu RS-46 bagian b" text in both entries. `sigrak-mts-2026-r1.json` exists. | — | As flag 6. |
| 8 | low | Stale `to_verify` reason, MTs | `mts.json` `versions[0].to_verify[1].reason` | Says the MTs tables still have to be read. They have been: the value `some_subjects` is confirmed. | KMA 1503 Tabel 6–8, pp. 32–35 | Close the entry, or rewrite the reason with the pages. |
| 9 | low | SMP `decisions` list | `smp.json` `decisions` | The text cites D-368 (`rpm_extra_fields.kbc.source`, `to_verify[1]`) and D-212 (`to_verify[0]`), but neither ID is in the list. | — | Add D-212 and D-368. |
| 10 | low | EYD V in profile strings (pattern) | e.g. `smp.json` `rule_sets.structure_jp[0].source` ("kelas VII-VIII"), `to_verify[3].reason` ("hlm. 16-19, PDF 22-25", "'all_compulsory'", "'-'"); `mts.json` `to_verify[1].reason` ("'some_subjects'") | Ranges use a hyphen; EYD V uses the en dash for "sampai dengan". Values are quoted with single quotes; EYD V keeps single quotes for a quote inside a quote or for a gloss. | EYD V summary `docs/drafts/eyd-rules.md` | Use "VII–VIII", "hlm. 16–19"; write code values in double quotes or without quotes. |
| 11 | low | SB and PKY `kind` | `subjects[18].kind`, `subjects[19].kind` = `compulsory` | A pupil takes one of the eight branches across SB and PKY, not both subjects. Marking both "compulsory" could make a timetable or a rapor check expect both. | 13/2025 Tabel 6–7 notes, printed p. 19 (PDF 25); KMA 1503 pp. 32–35 | Add a note or a field for the shared choose-one group (D-670 already keeps them as two subjects). |
| 12 | low | KKA source citation, SMP | `subjects[22].delivery.source` | The cocurricular option applies at SMP: 127/P covers "jenjang pendidikan dasar dan jenjang pendidikan menengah" (D.2), and B.3 Kokurikuler has no level limit (only B.5 is about PAUD). 13/2025 Pasal 32A covers dasar and menengah. The "-" in Tabel 6–7 means only that KKA adds no kokurikuler JP. But the SMP part of the source cites only 13/2025, and the 127/P page is given as "p. 6" (the PDF page; printed p. 3) without the section. | 127/P D.2 PDF 5 (printed 2), BAB II B.3 PDF 6 (printed 3); 13/2025 Pasal 32A PDF 5; SMP explanation item 8, printed p. 20 (PDF 26) | Cite "127/P/2025 Lampiran D.2 and BAB II B.3 (hlm. 2–3, PDF 5–6)" for SD and SMP. |
| 13 | low | TKA scoring categories text | `kerangka-tka-smp.json` `scoring.categories.regulation_text` | Joins items 3 and 4 into one text without the "4." marker, so the istimewa sentence reads as part of item 3. | 56/2026 BAB X C.3–4, PDF 50 | Keep the item numbers, or split the text into two fields. |
| 14 | low | TKA page detail | `kerangka-tka-smp.json` `subjects[1].competency_statement.source.pages` = "21-25" and the MTK sub-element and scope items | The sub-elements and 24 scope items carry only the shared range 21–25, not their own pages (Bilangan p. 21; Aljabar pp. 21–22; Geometri pp. 23–24; Data dan Peluang pp. 24–25). All values match. | 047 pp. 21–25 | Optional: add a page per element. |
| 15 | low | Curriculum README | `docs/data/curriculum/README.md`: File table (lines 5–19), R1 counts table (lines 29–34), structure-source line 21, curation table (line 89), checklist (line 91), hash table | No rows for the nine part b files. No counts. Line 21 names only the SD structure source. The SMP/MTs `in_review` subjects are not in the curation table, and the checklist cites only SD/MI regulations. No hashes for the part a and part c files. Values to use are in section 4. | — | Add the rows, counts and hashes (curriculum owner). |
| 16 | low | Profiles README | `docs/data/profiles/README.md` | Several lines are out of date:<br>• The intro lists only `sd.json` and `mi.json`.<br>• `character_frameworks` says "kbc for MI" and leaves out MTs.<br>• The `cocurricular_jp_source` values, including the new `all_compulsory`, are not described.<br>• `rpm_extra_fields` leaves out SMP (off, copied from SD) and MTs (on).<br>• `rule_sets.cp` names only CP-UMUM-SD and does not describe `borrowed_from: smp`.<br>• `external_assessments` describes AN for SD/MI only, but 9/2026 lists SMP/MTs too.<br>• No hash table. | 9/2026 Pasal 5 ayat (3) huruf a, PDF 3 | Update the README after RS-92 lands. |

### Confirmed without a flag

- **SMP profile:**
  - **Structure:** effective 2025-07-15 (13/2025 Pasal II; promulgated 15 Juli 2025).
  - **CP dates:** 046 Diktum KEDELAPAN (16 Juli 2025) and 020/2026 Diktum KEDUA (11 Juni 2026), as given.
  - **Homeroom:** "Wali kelas" (6/2026 Pasal 18 ayat (3) huruf b angka 5, p. 10; Wali Kelas signature on the SMP rapor, Panduan PDF 146).
  - **AN:** 9/2026 Pasal 5 ayat (3) huruf a, PDF 3.
  - **TKA:** kelas 9 SMP/MTs (56/2026 BAB II A.6, PDF 6; BAB IV A.1, p. 28).
- **MTs profile:**
  - **Rule sets:** KMA 1503 (22 September 2025) and CP 9941 (28 November 2025), applied from 2026/2027 (D-354).
  - **KBC:** on, from KMA 512 (as accepted in the MI pre-check).
  - **Data of record:** EMIS.
- **Profile shape:** both match `sd.json` and `mi.json`. They add `to_verify` and have no `review` block yet, which is expected for draft profiles.
- **Subject levels:**
  - 13/2025 Tabel 6–7: six religions, PP, BIN, MTK, IPA, IPS, BIG, PJOK, Informatika, the SB/PKY row, and KKA as mata pelajaran pilihan.
  - KMA 1503 Tabel 6–8: QH, AA, FIK, SKI, BAR, the general subjects, the eight-option SBdP row, and KKA pilihan.
- **Structure keys:** every key in both allocation files resolves to a subject, except the intended group keys `seni_budaya_prakarya` and `pendidikan_agama`. `kepercayaan` has no subject entry, which was already known.
- **Part b names:** the subject codes and names of the nine part b files match `subjects.json`.
- **TKA values:**
  - **BIN (047):** definition p. 15; content, text types and characteristics p. 16 (5–9 words; 200–250 words except puisi); reading aspects p. 16; 3 competencies and 11 sub-competencies p. 17.
  - **MTK (047):** definition and content p. 18; cognitive table pp. 19–20.
  - **Sample counts (047 IV.B):** BIN pp. 36–41, MTK pp. 41–46. Competencies, forms, levels, options, statements and `correct_options` 2 all match.
  - **Test rules (56/2026):** grade p. 28; forms BAB IV C.a.6 p. 29; item origin and language pp. 29–30; 75 minutes (pp. 44–45); range 0–100 with two decimals (BAB X B.4, p. 49); categories and istimewa ≥ 95,00 (p. 50).
  - **Source files:** SHA-256 of both PDFs match `sources[]`.
- **TKA shape:** matches `kerangka-tka-sd.json`. The documented left-outs are item count, limits, previous year, and web/AN observations. The SMP file adds `status`, `grade_source` and `source_quirks`. The SD file has no `status` field; that file is outside this set.

## 4. Open points for Tim Validasi / owner

1. **SB name (flag 1).** Options:
   - (A) Keep D-670 as it is.
   - (B) Give SB and PKY the same SMP/MTs `level_names` "Seni, Budaya, dan Prakarya", and show the chosen branch next to it.
   - (C) Name SB "Seni dan Budaya" at every level, and use the row name only as a group label above SB and PKY.
   - (D) Show only the branch name (Seni Musik, Prakarya Budi Daya, …).
   - B and C read clearly and match the regulation. A is the current, confusing setup.
2. **KKA cocurricular at MTs (flag 2).** At SMP the option is supported (flag 12). At MTs it needs a Kemenag basis or a Tim Validasi ruling.
3. **Bahasa Jawa at SMP/MTs (flag 3).** Owner to decide: add the levels now, or add a follow-up row.
4. **SMP KBC default.** Off and switchable, copied from SD. D-368 covers SD only, and KMA 512 Diktum KESATU also covers religion teachers in general schools. Owner decision needed.
5. **MTs AKMI and homeroom 6 JTM.** No official source in `docs/sources/`. An official copy of KMA 736/2026 and KMA 943/2026, and an AKMI source, would close both. The RDM report target (flag 4) needs the same kind of source.
6. **Guru wali.** 6/2026 Pasal 18 ayat (3) huruf b angka 4 (p. 10) names "guru wali" as a role next to the wali kelas (angka 5) and the guru BK (angka 3). The profiles do not model it. Owner to decide if SIGRAK needs it.
7. **README values for flag 15.** All nine part b files are status draft. The topic, TP and fokus totals are 600 / 1,850 / 2,912, which match the task Result.

| File (`docs/data/…`) | Bytes | Topics / TP / fokus | SHA-256 |
| --- | --- | --- | --- |
| `curriculum/sigrak-smp-2026-r1-agama-1.json` | 263250 | 74 / 239 / 312 | `0b231616a0c423bbb37cfa63cbf4eb9f3be6689b9006ea50053881ec12be0595` |
| `curriculum/sigrak-smp-2026-r1-agama-2.json` | 226934 | 52 / 160 / 312 | `eb67af1ee8f198d637f62b1dfbd1a3fe9921e31d5391f31c35b0f9227edc5c73` |
| `curriculum/sigrak-smp-2026-r1-bahasa.json` | 193793 | 35 / 122 / 208 | `2a5e4483997e303a98297b537fbb617fa91a06cdc7065af58c9795ccabc70821` |
| `curriculum/sigrak-smp-2026-r1-informatika-kka.json` | 189894 | 46 / 138 / 208 | `f3e8911b37e805ec013883cac45a990e8a8f3741c3f77751ad19fd829371f8eb` |
| `curriculum/sigrak-smp-2026-r1-mipa.json` | 215333 | 48 / 161 / 208 | `208253d0ff3a01121b7b2a8744fe19a17969cd7feca8a8c375229c6413a1a95a` |
| `curriculum/sigrak-smp-2026-r1-pp-ips-pjok.json` | 267430 | 57 / 202 / 312 | `6b04488cd7843b9ccdaf54e9dd602cec87a3bc52c62c30886fbe59963a730dd4` |
| `curriculum/sigrak-smp-2026-r1-prakarya.json` | 358325 | 96 / 230 / 416 | `dac54b5fb7e63c14972dce7fe24e1bca0183ceae440e609f0c6dace3b9f04789` |
| `curriculum/sigrak-smp-2026-r1-seni.json` | 322882 | 72 / 212 / 416 | `e73f4a3a0faf0346003ded2fb26bf0e40c4e9a81be9c1206b91204771c428bd9` |
| `curriculum/sigrak-mts-2026-r1.json` | 531243 | 120 / 386 / 520 | `f5e15ac78602b51e5acc8a0f0f296488a0ba1bb7db0b8c88999c58e5996a137e` |
| `curriculum/cp-umum-smp-bskap-046-2025.json` | 84666 | — | `027e21c21fe949b22b262190b6799a0bab6d7454adaa48ce67b3e2c096620b77` |
| `curriculum/cp-pendidikan-agama-smp-bkpdm-020-2026.json` | 23220 | — | `46aab02cb0a47b3e8ebe3ceaaa8e983350aad00cc310d50fb1601de9b27264e7` |
| `curriculum/cp-pai-bahasa-arab-mts-sk-dirjen-9941-2025.json` | 51602 | — | `497391d78e49a3ba18229986cf778009dc91de685ab5d1c10f24d216ed9ada5a` |
| `curriculum/mts-allocation-kma-1503-2025.json` | 30847 | — | `b5f08816c0f4c1d1b992f9e93a6b380051b13cdd259d2b53bd5da529802e767f` |
| `regulations/curriculum-structure-smp-permendikdasmen-13-2025.json` | 30997 | — | `f0b162ed0859100e4684ca48ae4fdebaac69ff17cccb30806ba0ad30599590c9` |
| `tka/kerangka-tka-smp.json` | 39651 | — | `95c43bea0db7da32136a300ecdd80f1aed16398c2f0a61a4b91f3489097363e4` |
| `profiles/smp.json` | 3830 | — | `638744db96a245d70e27efd229d37acb4a35b32c4e5db0ff3b3a86a5d0137a0e` |
| `profiles/mts.json` | 4045 | — | `67345c73ae8d65921989a0a96ec0f23a9745136c0c511770b6d0aa3394becbd5` |

The `subjects.json` hash in the curriculum README (`c59944dd…fe2fee`) matches the file. The two profile hashes will change when RS-92 edits the profiles; take them again after that.
