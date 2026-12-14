# Data pre-check: regulation extracts (RS-15, D-447)

- **Files checked:** the 18 JSON files in `docs/data/regulations/` (the folder holds 18 JSON files plus `README.md`).
- **Sources:** the matching PDFs in `docs/sources/` (see `docs/sources/README.md`); `deep-learning-slides.json` against `Paparan_Pembelajaran_Mendalam_Kemendikdasmen.pdf`.
- **Date:** 2026-11-27. Read-only check: no data file was changed.

Method:

1. SHA-256 of every source PDF compared with `source.sha256`. Metadata (number, title, issuer, set, promulgated and in-force dates, BN numbers, revokes/amends, signatories) read from the body and signature pages. Image-stamped dates were read from page renders (`pdftoppm`). E-signatures were re-checked with `pdfsig`.
2. Every quoted string (3,362 strings, all keys except `summary`, `note`, keys and codes) was compared with the PDF text (`pdftotext -layout` and plain mode) on the cited pages ±1. A Python `-I` script normalised case, whitespace, hyphenation, line breaks, page headers and footers, and split quotes on `…`. Every miss was then read by eye. OCR noise in the scanned 126/P and 127/P decrees and the watermark fragments in 17/2026 were confirmed as noise.
3. Article numbering was checked by finding the enclosing `Pasal` heading for each quoted article (1/2026, 9/2026, 12/2024, 13/2025). All JP table cells were checked (13/2025 Tabel 1–5 and 16–20, kokurikuler Tabel 6 and 8). The CP index Fase A–C start pages were checked for all 17 SD subjects.
4. Image-only pages and figures were rendered and read: 13/2025 p. 9 signature, 1/2026 p. 9, 9/2026 p. 5, 12/2024 p. 14, 127/P p. 26, slides pp. 42, 43, 50, 51, 58, assessment guide pp. 35, 112, 114, KSP guide pp. 23, 96, 97, KKA paper p. 91.
5. Summaries were spot-checked for claims that drive app behaviour. These are the claims bolded in the regulations README, such as rombel limits, graduation grades, AN participants, Pokja deadline, BI transition, KKA grades and JP, and template required/optional fields.

## Summary

| File                                                      | Checked (quotes + other)                       | Flags | Severity         |
| --------------------------------------------------------- | ---------------------------------------------- | ----- | ---------------- |
| assessment-standard-permendikbudristek-21-2022.json       | 14 + metadata                                  | 0     | –                |
| cocurricular-guide-bskap.json                             | 403 + JP Tabel 6, 8                            | 1     | 1 low            |
| coding-ai-kepmendikdasmen-127-p-2025.json                 | 172 + metadata, risk map, timeline             | 0     | –                |
| coding-ai-learning-bskap-2025.json                        | 154                                            | 1     | 1 medium         |
| content-standard-permendikdasmen-12-2025.json             | 29 + metadata                                  | 0     | –                |
| cp-decree-sd-index-kepka-bskap-046-h-kr-2025.json         | 31 + 45 Fase start pages + metadata            | 0     | –                |
| curriculum-base-permendikbudristek-12-2024.json           | 27 + 24 article numbers + metadata, signatures | 0     | –                |
| curriculum-structure-permendikdasmen-13-2025.json         | 372 + 10 JP tables (all cells) + metadata      | 0     | –                |
| deep-learning-kepmendikdasmen-126-p-2025.json             | 169 + metadata                                 | 0     | –                |
| deep-learning-slides.json                                 | 274 + template fields                          | 4     | 3 medium, 1 low  |
| graduate-competency-standard-permendikdasmen-10-2025.json | 26 + metadata                                  | 0     | –                |
| learning-assessment-guide-bskap.json                      | 693 + score tables                             | 1     | 1 low            |
| management-standard-permendikdasmen-26-2025.json          | 27 + metadata, numeric limits                  | 1     | 1 low            |
| national-assessment-permendikdasmen-9-2026.json           | 20 + 6 article numbers + metadata, signatures  | 0     | –                |
| process-standard-permendikdasmen-1-2026.json              | 42 + 27 article numbers + metadata, signatures | 1     | 1 low (unsure)   |
| safe-school-culture-guide-kepmendikdasmen-17-2026.json    | 117 + metadata                                 | 0     | –                |
| safe-school-culture-permendikdasmen-6-2026.json           | 39 + metadata                                  | 1     | 1 low            |
| school-curriculum-guide-2025.json                         | 753                                            | 0     | –                |
| **Total**                                                 | **3,362 quoted strings + metadata and tables** | **10** | **0 high, 4 medium, 6 low** |

All 18 `source.sha256` values match the PDFs in `docs/sources/`.

## Flags

| #   | Severity     | Regulation + item (pasal/ayat/field)                                                                     | Data location (file + JSON path)                                                                                                      | What differs                                                                                                                                                                                                                                                                | Source location (file, page)                                                    | Suggested fix                                                                                                                                       |
| --- | ------------ | -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | medium       | Paparan PM, Contoh pelaksanaan PM, Matematika                                                            | `deep-learning-slides.json` `$.subject_examples.items[2].example`                                                                     | Data adds a word: "pengukuran untuk **mencari** makanan sehat dan bergizi". Slide: "persentase dan pengukuran untuk makanan sehat dan bergizi."                                                                                                                            | `Paparan_Pembelajaran_Mendalam_Kemendikdasmen.pdf`, p. 42 (checked on image)    | Quote as printed; if a fix is wanted, mark it as editorial, e.g. `[mencari]`.                                                                       |
| 2   | medium       | Paparan PM, Contoh pelaksanaan PM, Ilmu Sosial                                                           | `deep-learning-slides.json` `$.subject_examples.items[5].example`                                                                     | Data adds words: "memberikan solusi **untuk mengatasi** permasalahan tersebut". Slide: "memberikan solusi permasalahan tersebut."                                                                                                                                       | same file, p. 43 (checked on image)                                             | Quote as printed, or mark the addition as editorial.                                                                                                |
| 3   | medium       | Paparan PM, Contoh PM 5/6, Langkah-langkah (Inti–Merefleksi step 2; Penutup step 2)                      | `deep-learning-slides.json` `$.worked_example.parts[10].stages[3].steps[1]` and `$.worked_example.parts[10].stages[4].steps[1]`       | "salah satu" is in the wrong step. Slide, Merefleksi 2: "dari teman, guru, dan **salah satu** narasumber dari Komunitas Peduli Ciliwung …". Penutup 2: "… eksperimen yang akan dilakukan, sumber/media pembelajaran yang digunakan)". The data has the reverse. | same file, p. 50 (checked on image)                                             | Move "salah satu" back to Merefleksi step 2 and drop it from Penutup step 2.                                                                        |
| 4   | medium       | Naskah Akademik KKA, Pemantauan dan Evaluasi, evaluasi dampak                                            | `coding-ai-learning-bskap-2025.json` `$.monitoring_evaluation.impact_evaluation`                                                      | Data adds a word: "membandingkan nilai perubahan **mutu** sekolah yang menerapkan …". Printed: "membandingkan nilai perubahan sekolah yang menerapkan …". The passage is wholly on p. 91; the data cites pp. 91–92.                                                          | `Pembelajaran_Koding_dan_Kecerdasan_Artifisial_BSKAP_2025.pdf`, p. 91 (image)   | Remove "mutu" (or mark as editorial); cite p. 91 only.                                                                                              |
| 5   | low          | Paparan PM, Mengapa perlu PM, Berkesadaran                                                               | `deep-learning-slides.json` `$.why_deep_learning.items[1].text`                                                                       | Data adds "dan": "pembelajar yang aktif **dan** termotivasi". Slide: "pembelajar yang aktif termotivasi secara intrinsik".                                                                                                                                                 | `Paparan_Pembelajaran_Mendalam_Kemendikdasmen.pdf`, p. 6                        | Quote as printed.                                                                                                                                   |
| 6   | low          | Panduan Kokurikuler, alokasi waktu (muatan lokal "–"; 7 KAIH frequency)                                  | `cocurricular-guide-bskap.json` `$.time_allocation.distribution_rules[2].text`, `$.time_allocation.distribution_rules[5].text`         | Both `text` values are condensed paraphrases, not quotes. [2] merges two sentences and adds "(tanda “–” pada struktur kurikulum)". [5] adds the label "7KAIH:" and drops the lead clause. README says `text` quotes the source as printed.                         | `Panduan_Kokurikuler_BSKAP_2025.pdf`, p. 37 (printed 31) and p. 61 (printed 55) | Replace with verbatim spans (p. 37: "… menunjukkan bahwa kokurikuler tidak mengambil alokasi jam pelajaran muatan lokal."), or move the wording to `summary`. |
| 7   | low          | Permendikdasmen 6/2026, metadata `implemented_by`                                                        | `safe-school-culture-permendikdasmen-6-2026.json` `$.source.implemented_by`                                                           | Says Kepmendikdasmen 17/2026 is "(not yet in docs/sources/)". It is now in `docs/sources/` and has its own extract.                                                                                                                                                        | `docs/sources/Kepmendikdasmen_No_17_Tahun_2026_…pdf`                            | Drop the parenthesis; point to `safe-school-culture-guide-kepmendikdasmen-17-2026.json`.                                                            |
| 8   | low          | Permendikdasmen 26/2025, konsiderans huruf c (`implements`)                                              | `management-standard-permendikdasmen-26-2025.json` `$.source.implements`                                                              | The value is right, but the note says "(per secondary summaries; konsiderans p. 1 not re-read)". Konsiderans huruf c on p. 1 does say "melaksanakan ketentuan Pasal 31 Peraturan Pemerintah Nomor 57 Tahun 2021 …".                                                      | `Permendikdasmen_No_26_Tahun_2025_Standar_Pengelolaan.pdf`, p. 1                | Replace the parenthesis with "(konsiderans huruf c, p. 1)".                                                                                         |
| 9   | low          | Panduan Pembelajaran dan Asesmen, legal basis: Permendikbudristek 16/2022 Standar Proses                 | `learning-assessment-guide-bskap.json` `$.source.legal_basis_cited[2]`                                                                | Quote is correct, but the file does not say that Permendikbudristek 16/2022 was revoked by Permendikdasmen 1/2026 Pasal 20 (in force 5 Jan 2026). The guide (Jul 2025) predates it; its lesson-plan rules may differ from the new Pasal 5 minimum.                     | `Permendikdasmen_No_1_Tahun_2026_Standar_Proses.pdf`, p. 9 (Pasal 20)           | Add an `open_points` note and link to `process-standard-permendikdasmen-1-2026.json`.                                                               |
| 10  | low (unsure) | Permendikdasmen 1/2026 Pasal 20 huruf b (BN number of the revoked 16/2022)                               | `process-standard-permendikdasmen-1-2026.json` `$.source.revokes`                                                                     | Data matches the print: "(Berita Negara Republik Indonesia Tahun 2022 Nomor 161)". But Permendikdasmen 10/2025 Pasal 12 gives the same BN 2022/161 for Permendikbudristek 5/2022 (SKL). One of the two printed numbers is likely a source slip. It was not verified outside the repo.                 | 1/2026 p. 9; 10/2025 p. 11                                                      | Keep as printed; add an `open_points` note so Tim Validasi checks the BN number at JDIH.                                                             |

## Checked and fine

- `assessment-standard-permendikbudristek-21-2022.json`: metadata matches. That covers the dates 26/28 Apr 2022, BN 2022/460, the Pasal 13 revocations a–e, Kepala Biro Hukum Dian Wahyuni and the jdih.kemdikbud footer. All 14 Pasal quotes are verbatim; "SD graduation looks at kelas V and VI" (Pasal 10 ayat 2 huruf a) is supported.
- `cocurricular-guide-bskap.json`: quotes verbatim apart from flag 6. Tabel 6 (SD/MI 216/216/252/252/224) and Tabel 8 (SDLB 180/216/252/252/224) match, and so do the SAIH rubric rows.
- `coding-ai-kepmendikdasmen-127-p-2025.json`: decree dates and diktum are right (in force on signing, 4 Sep 2025), and so are the roles, risk map and timeline. The only differences are OCR noise in the source text layer. The image confirms "2025-2028" (the OCR reads 2029).
- `coding-ai-learning-bskap-2025.json`: quotes are verbatim apart from flag 4. Tabel 4 SD/MI column matches, including the printed "1. 2. 3." list, and so do the grade 5–6 recommendation and the IN-1/ON/IN-2 pattern.
- `content-standard-permendikdasmen-12-2025.json`: metadata matches (10/15 Jul 2025, BN 2025/502, revokes 8/2024 BN 2024/169). All 29 quotes are verbatim. The printed lettering slip (b. Hindu after c. Katolik) is already in `open_points`. The file is byte-identical to download/file/1391, re-downloaded today.
- `cp-decree-sd-index-kepka-bskap-046-h-kr-2025.json`: metadata matches (16 Jul 2025; KETUJUH revokes 32/H/KR/2024; KEDELAPAN in force on signing; salinan by Kabag Keuangan dan Umum). All 17 subjects' section headings and Fase A/B/C start pages match.
- `curriculum-base-permendikbudristek-12-2024.json`: dates 25/26 Mar 2024 and BN 2024/172 match the stamped p. 14 image. All 24 Pasal numbers match. Pasal 33 huruf a (BI elective to 2026/2027, compulsory 2027/2028) is verbatim. The 4 signatures validate (certificates expired), as described.
- `curriculum-structure-permendikdasmen-13-2025.json`: dates 11/15 Jul 2025 and BN 2025/503 match. Amended Pasal 3–32A numbering is correct. Every cell of SD/MI Tabel 1–5 and SDLB Tabel 16–20 matches, including printed labels and the recorded Tabel 20 row anomalies.
- `deep-learning-kepmendikdasmen-126-p-2025.json`: decree date 4 Sep 2025, diktum and TA 2025/2026 are right. All quotes match; the remaining differences are OCR noise.
- `deep-learning-slides.json`: quotes are verbatim apart from flags 1–3 and 5. Template optional/required marks (pp. 38–39) and the three assessment functions (p. 58, "Asesmen dalam Pembelajaran (Assessment of Learning)" as printed) match.
- `graduate-competency-standard-permendikdasmen-10-2025.json`: metadata matches (10/13 Jun 2025, BN 2025/410, revokes 5/2022 BN 2022/161). All Pasal 3, 4 and 7 quotes are verbatim. The file is byte-identical to www.kemendikdasmen.go.id/download/file/1390, re-downloaded today.
- `learning-assessment-guide-bskap.json`: quotes are verbatim, and the image-only Lampiran 7 SD plan (pp. 112–114) matches the transcription. The score-processing tables (pp. 65–66) match, and the existing `open_points` on source slips are right.
- `management-standard-permendikdasmen-26-2025.json`: metadata matches (16/17 Dec 2025, BN 2025/1079, revokes 47/2023 BN 2023/596). The limits are right: SD rombel 28, SDLB 5, Paket A 20, max rombel SD 24 and SDLB 30, catch-up 2 years, one session per day with 3 years to comply.
- `national-assessment-permendikdasmen-9-2026.json`: dates 11/12 Feb 2026 and BN 2026/98 match the p. 5 image. Pasal 3/5/6/9A/12/II numbering is right, and the ayat (4) → "ayat (2)" slip is correctly noted. Kepmendikdasmen 56/2026 does cite Pasal 12. Signatures validate.
- `process-standard-permendikdasmen-1-2026.json`: dates 2/5 Jan 2026 and BN 2026/1 match the p. 9 image, and all 27 article references are right. The review matrix matches Pasal 15–19, and so does the Pasal 5 three-item minimum. Signatures validate.
- `safe-school-culture-guide-kepmendikdasmen-17-2026.json`: set and in force 6 Feb 2026, and the salinan is signed by Muhammad Ravii. Quotes are verbatim once the watermark fragments are removed. The 24-hour response, Tabel 3.5 and the Pokja deadline (9 Jul 2026) are confirmed.
- `safe-school-culture-permendikdasmen-6-2026.json`: metadata matches (8/9 Jan 2026, BN 2026/11, revokes 46/2023 BN 2023/595). All quotes are verbatim, and the SD guru-kelas role (Pasal 18 ayat 3 huruf a) is supported. The file is byte-identical to download/file/1585, re-downloaded today.
- `school-curriculum-guide-2025.json`: quotes are verbatim. The image-only flowchart (p. 23) and the data-driven cycle and eight actions (pp. 96–97) match. The Rapor Pendidikan benahi table (pp. 65–66) matches in reading order.

### Mirror copies (Permendikdasmen 26/2025, Permendikbudristek 21/2022, Kepmendikdasmen 17/2026)

The PDFs in `docs/sources/` still have the recorded mirror SHA-256 values (`1f992433…`, `cd412d08…`, `e5e71f11…`), so they are still the mirror copies, not official ones. Each extract matches its copy, and each `verification: mirror` note and hash note is still accurate:

- 26/2025: Word-made, "RANCANGAN" line on p. 1.
- 21/2022: jdih.kemdikbud footer, Biro Hukum certification.
- 17/2026: PlotSoft PDFill, 9 Feb 2026, with watermark fragments in the text layer.

No change is needed until an official copy is obtained.

## Could not check

- **Official copies of the three mirror files:**
  - jdih.kemendikdasmen.go.id and peraturan.go.id reset the connection on 2026-11-27.
  - jdih.kemdikbud.go.id returned a proxy 502.
  - A header scan of www.kemendikdasmen.go.id/download/file/1540–1720 found no copy of 26/2025 or 17/2026.
  - 21/2022 predates that site.
- **Permendikbudristek 17/2021 (base Asesmen Nasional text):** not in `docs/sources/`, so the unamended articles cited around 9/2026 (for example Pasal 2, Pasal 9) were not checked.
- **Laws and PPs quoted "as cited" by guides:** for example UU 20/2003 Pasal 37 and PP 57/2021 Pasal 38 in `school-curriculum-guide-2025.json` `$.source.legal_basis_cited`. They were checked against the guide's own wording only, not against the original laws.
- **BN number of Permendikbudristek 16/2022 and 5/2022 (flag 10):** needs JDIH or peraturan.go.id, which could not be reached.
- **Source URLs not re-fetched:** the Batang and Musi Banyuasin mirror URLs and the BPMP Babel Kepka 046 URL were not fetched again. The hashes on disk were compared only with the values recorded in the JSON.
- **Free-text summaries:** of the 193 `summary` fields and the notes, only those behind app rules were checked (listed in the method). The rest were not read line by line against the source.

## Re-check 2026-12-14 (RS-61 part c)

Confirming pre-check before the owner's sign-off (D-447, D-547). Read-only: no data file was changed.

- **Scope:** the 18 files of the table above. The folder now holds 23 JSON files; the 5 others are not covered here and stay `draft`: four RS-55 extracts with their own `precheck_flags` (`device-limits-se-mendikdasmen-18-2026.json`, `digital-ai-guideline-skb-2026.json`, `disaster-learning-se-mendikdasmen-1-2026.json`, `local-content-permendikdasmen-22-2026.json`) and the RS-46 SMP extract `curriculum-structure-smp-permendikdasmen-13-2025.json`.
- **Method:** SHA-256 of all 18 source PDFs recomputed against `source.sha256`; each flagged JSON path read; the printed wording re-read with `pdftotext` on the cited page (slides pp. 6, 42, 43, 50; KKA paper p. 91; Panduan Kokurikuler pp. 37, 61; 26/2025 p. 1; 1/2026 p. 9). The 18 files searched for stale notes ("not yet in", "per secondary", "not re-read", TODO).

| # | Old severity | Result | Evidence |
| --- | --- | --- | --- |
| 1 | medium | fixed | `$.subject_examples.items[2].example` reads "pengukuran untuk makanan sehat dan bergizi", as on p. 42 |
| 2 | medium | fixed | `$.subject_examples.items[5].example` reads "memberikan solusi permasalahan tersebut", as on p. 43 |
| 3 | medium | fixed | Merefleksi step 2 has "dan salah satu narasumber"; Penutup step 2 has no "salah satu"; both as on p. 50 |
| 4 | medium | fixed | "membandingkan nilai perubahan sekolah …" without "mutu", `pages: [91]`, as on p. 91 |
| 5 | low | fixed | "pembelajar yang aktif termotivasi secara intrinsik", as on p. 6 |
| 6 | low | fixed | `distribution_rules[2]` and `[5]` `text` are now verbatim spans of pp. 37 and 61; the paraphrase moved to `summary` |
| 7 | low | fixed | `implemented_by` points to `safe-school-culture-guide-kepmendikdasmen-17-2026.json`; no "not yet in docs/sources" |
| 8 | low | fixed | `implements` ends "(konsiderans huruf c, p. 1)"; p. 1 has "melaksanakan ketentuan Pasal 31 Peraturan Pemerintah Nomor 57 Tahun 2021" |
| 9 | low | fixed | `legal_basis_cited[2].note` and an `open_points` entry record the revocation by 1/2026 Pasal 20 huruf b and link the extract |
| 10 | low (unsure) | fixed (kept as printed) | `revokes` keeps "Tahun 2022 Nomor 161" as on p. 9; an `open_points` entry asks Tim Validasi to check the BN number at JDIH |

New flags: none. All 18 hashes match. No stale note found. The "Could not check" items above (official copies of the three mirror files, Permendikbudristek 17/2021, BN 2022/161) remain open for Tim Validasi; none blocks activation.

Result: 0 high, 0 open flags. The 18 sets can move to `active` with the owner's sign-off.
