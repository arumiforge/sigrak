# Data pre-check: MTs CP, allocation and topics (Kemenag subjects)

Task RS-46 part d (D-447). Agent pre-check; people review only the flagged rows and the open points.

## 1. Header

- **Data set:** `CP-PAI-BA-MTS-9941-2025`, `ALOKASI-MTS-KMA-1503-2025`, `SIGRAK-MTS-2026-R1` (Al-Qur'an Hadis, Akidah Akhlak, Fikih, SKI, Bahasa Arab; Fase D).
- **Files checked (`docs/data/curriculum/`):** `cp-pai-bahasa-arab-mts-sk-dirjen-9941-2025.json`, `mts-allocation-kma-1503-2025.json`, `sigrak-mts-2026-r1.json`.
- **Sources (`docs/sources/`), SHA-256 equal to the files' source blocks:**
  - `SK_Dirjen_Pendis_No_9941_Tahun_2025_CP_PAI_dan_Bahasa_Arab_pada_Madrasah.pdf`. Fase D: QH PDF pp. 16–17, AA 48–50, Fikih 73–74, SKI 92–93, Bahasa Arab 101–102. Printed page = PDF page − 2.
  - `KMA_No_1503_Tahun_2025_Pedoman_Implementasi_Kurikulum_Madrasah.pdf` (a scan with no text layer). Lampiran II BAB III C, Tabel 6–8 and rules 1–10, pp. 32–36; also pp. 2–3 (Mengingat, Diktum), p. 19 (BAB II A) and p. 22 (who sets the CP). PDF page = printed page.
  - For comparison: `docs/data/regulations/curriculum-structure-smp-permendikdasmen-13-2025.json` (Tabel 6–7).
- **Date:** 2026-12-19.
- **Method:**
  - SK 9941: I extracted the text with `pdftotext -layout` per page. A Python (`-I`) script normalised line breaks and hyphen joins, then checked every heading, lead-in, element intro and Latin outcome text as an exact substring of the page text. I also checked each outcome's `pdf_pages`. For Arabic, the text layer is not reliable. I read all 16 Bahasa Arab themes and patterns from page images (PDF pp. 101–102 at 300 dpi, with crops at 500–600 dpi) and compared them with `arabic_passages[]`, harakat included.
  - KMA 1503: I read pp. 32–36 from 110 dpi page images, cell by cell, and the notes and rules word by word. I recomputed the column sums. I scanned pp. 1–31 at low resolution to find where the decree speaks of general subjects, then read p. 22 at 150 dpi.
  - Topics: a script checked codes, ATP codes, phase, `cp_text` against the CP file, element and sub-element against the CP rows, weekly distribution, fokus JP, TP↔fokus links, semester fill, and allocations against the KMA file. Then I read every title, TP and fokus title (120 topics) against the CP lists.

## 2. Summary

- **Checked:**
  - SK 9941: 48 Latin texts (5 headings, 5 lead-ins, 2 element intros, 36 outcomes), 16 Arabic themes and 16 pattern lines, 3 `source_quirks` and 16 `review_notes`.
  - KMA 1503: 135 subject cells (15 rows × 3 values × 3 grades), 9 printed total rows, 3 muatan lokal rows, 5 notes, 10 rules, 8 `source_quirks` and 3 `open_points`.
  - Topics: 120 topics, 386 TP, 520 fokus, 15 allocation rows and 7 `open_points`.
- **Flagged:** 10 rows: 0 high, 1 medium and 9 low.
- **Main findings:**
  - Every Latin CP text, heading and lead-in matches SK 9941 word for word. The 16 retyped Arabic pattern lines match the page images, harakat included.
  - Every KMA 1503 cell, note and rule matches the scan.
  - In the topic file, `cp_text` equals the CP text in all 120 topics. The validator checks pass (0 errors). JP and weeks agree with the allocation file.
  - Every content outcome of Fase D is covered across grades 7–9:
    - every asmaulhusna name, every rukun iman, all 17 akhlak terpuji and all 8 akhlak tercela;
    - every adab, every prophet and caliph;
    - every Fikih ibadah and muamalah item;
    - the 15 SKI clauses;
    - all 16 Bahasa Arab themes.
  - The process elements (Keterampilan Proses, Keterampilan Bahasa) are worked into TP and fokus, as designed.
  - The only content issue is wakaf. It is a Fase E item and is taught in Fase D (flag 1).

## 3. Flags

| # | Severity | Item | Data location | What differs | Source location | Suggested fix |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | medium | Fikih K8-04 "Jenis-jenis Infak" | `sigrak-mts-2026-r1.json` `subjects[2].topics[11].learning_objectives[1].text`, `subjects[2].topics[11].focus_items[2]` ("Wakaf") | The TP "membedakan infak, sedekah, hibah, hadiah, dan wakaf" and a full fokus on wakaf. The Fase D CP says only "jenis-jenis infak dan zakat". Wakaf appears in the Fase E CP ("zakat profesi dan wakaf"), so this is a later phase's content. Hibah and hadiah are not in the decree at all; sedekah is Fase C. | SK 9941 PDF p. 73 (printed 71), Fikih Fase D Ibadah; PDF p. 74 (printed 72), Fase E line 31 | Drop wakaf from Fase D, or mark it as enrichment, and give its week to the infak types. Tim Validasi to confirm that sedekah, hibah and hadiah count as "jenis-jenis infak" in the Buku Teks Utama. |
| 2 | low | AA asmaulhusna transliteration | `cp-pai-bahasa-arab-mts-sk-dirjen-9941-2025.json` `subjects[1].phases[0].outcomes[0].review_notes`; used in `sigrak-mts-2026-r1.json` `subjects[1].topics[4]`, `subjects[1].topics[8]` (titles, TP, fokus) | `review_notes` flags only "al-Wakiil". Two more printed forms do not fit the source's own system: "al-Bashith" writes the sin of al-Basith as "sh", and "at-Thawwab" writes the ta of at-Tawwab as "th". "al-Qohhar" uses "o" for qaf + fatha. The topic file copies all of them into titles and TP by convention. | SK 9941 PDF p. 48 (printed 46), AA Fase D Akidah | Add review notes for al-Bashith, at-Thawwab and al-Qohhar. `cp_text` stays as printed. Tim Validasi to choose the spelling for titles, TP and fokus (SIGRAK wording, not CP quotes). |
| 3 | low | Basis for "MTs general subjects borrow SMP" | `mts-allocation-kma-1503-2025.json` `borrowed_from.note` | KMA 1503 does not say anywhere that MTs general subjects follow the SMP tables or the BSKAP CP. The note cites only D-620. The basis is indirect. Mengingat 7 cites Permendikbudristek 12/2024 as amended by Permendikdasmen 13/2025. Page 22 says CP are set by "pejabat pimpinan tinggi madya yang melaksanakan tugas di bidang kurikulum" and CP of "mata pelajaran kekhasan keagamaan" by the Minister of Religious Affairs; neither names Kemendikdasmen. KMA Tabel 6–8 print their own rows for general subjects. Their intrakurikuler equals SMP Tabel 6–7 in all 30 cells, but their kokurikuler differs. | KMA 1503 p. 2 (Mengingat 7), p. 22 (paragraph after "Capaian Pembelajaran untuk Peserta Didik Berkebutuhan Khusus"), pp. 32–35 (Tabel 6–8) | Cite these locations in the note. State that the borrowing covers CP and topics only; JP and kokurikuler for MTs always come from this file, never from the SMP rows. |
| 4 | low | BAR open point on theme placement | `sigrak-mts-2026-r1.json` `open_points[1]` | The point lists only these themes as split over two topics: house, hobby, sport, profession, health, environment. Two more are split. Theme 4 "الْعُنْوَان وَالسَّاعَة" is split into Alamat and Jam (`subjects[4].topics[3]`, `[4]`). Theme 13 "الْعِيْدَانِ وَنُزُوْلُ الْقُرْآنِ" is split into Nuzululquran and Dua Hari Raya (`subjects[4].topics[18]`, `[19]`). Coverage is complete. | SK 9941 PDF pp. 101–102 (printed 99–100) | Add the two splits to the open point. |
| 5 | low | BAR topics link to their theme | `sigrak-mts-2026-r1.json` `subjects[4].topics[*].cp_text` | All 24 topics carry the whole Komponen Bahasa outcome (16 themes, about 1,900 characters). Only the title shows which theme a topic serves. A reviewer or the app cannot tell the theme from the data. | SK 9941 PDF pp. 101–102 | Optional: add `extras.cp_theme` (index into the CP file's `arabic_passages[]`) per topic. Keep `cp_text` as is. |
| 6 | low | EYD V: reduplicated words in titles | `subjects[2].topics[2]`, `[5]`, `[11]`, `[13]`, `[21]` `.title`; `subjects[4].topics[13].title` | Titles capitalise every word, but the second part of a repeated word stays lower case: "Macam-macam Salat", "Macam-macam Sujud", "Jenis-jenis Infak", "Umrah dan Macam-macam Haji", "Utang-piutang dan Gadai", "Cita-citaku". EYD V capitalises every part in titles ("Macam-Macam"). | `docs/drafts/eyd-rules.md` (titles; reduplication) | Write "Macam-Macam", "Jenis-Jenis", "Utang-Piutang", "Cita-Citaku". |
| 7 | low | "proyek" and "projek" mixed | `subjects[1].topics[15].focus_items[3]`, `subjects[3].topics[13].focus_items[4]` ("Proyek"); `subjects[3].topics[21].learning_objectives[2]`, `.focus_items[3]`, `subjects[3].topics[23].learning_objectives[2]`, `.focus_items[2]` ("projek") | Two spellings in one file. KBBI and EYD V use "proyek". "Projek" is the curriculum's own term and the SKI CP prints it ("merencanakan projek"). | SK 9941 PDF p. 93 (SKI sub-element); `docs/drafts/eyd-rules.md` (loanwords) | Pick one and use it in all SIGRAK wording. The owner decides, since other curriculum files use "projek" for kokurikuler. |
| 8 | low | Fikih haji terms | `subjects[2].topics[13].learning_objectives[1]`, `.focus_items[2]` | "haji tamatu" and "haji qiran" follow neither the Arabic form (tamattu', qiran) nor, as far as I can tell, the KBBI entries. "ifrad" is fine. | — | Check KBBI (likely "tamatuk" and "kiran") and use one form. |
| 9 | low | Arabic grammar terms, transliteration | `subjects[4].topics[*]` TP and fokus (e.g. `topics[13].focus_items[0]` "Masdar", `topics[21]` "Isim maushul", `topics[11]` "manshub", `topics[17]` "Mubtada") | Two systems are mixed. Sad and dad are "sh" and "dh" in "maushul", "manshub", "mudhari'" and "tafdhil", but sad is "s" in "masdar". The final hamza is kept in "mudhari'" but dropped in "mubtada". | — | Choose one system, for example the one in the Kemenag Bahasa Arab Buku Teks Utama, and apply it to every term. |
| 10 | low | AA K9-06 fokus wording | `subjects[1].topics[21].focus_items[2]` "Keteladanan: dermawan, pemalu, dan cerdas" | "Pemalu" in everyday Indonesian means shy. The trait meant is haya' (guarding modesty). | — | "Keteladanan: dermawan, menjaga rasa malu, dan cerdas". |

## 4. Verdicts on the files' own notes

### CP file (`extraction.source_quirks`, `review_notes`)

- **Fikih heading "XI":** confirmed (PDF p. 73). `grades: [7, 8, 9]` is right.
- **QH heading with Arabic numerals:** confirmed (PDF p. 16).
- **QH Keterampilan Proses with five sub-elements:** confirmed (PDF p. 17). "Mempertanyakan dan memprediksi" is not printed in Fase D.
- **Latin review notes:** all confirmed as printed:
  - "bemuamalah" twice (p. 16);
  - "al-Wakiil", "asmaulhusna" and "asmaul husna" (pp. 48, 50);
  - the full stop after "masalah." (p. 49);
  - "hutang-piutang" (p. 73);
  - "berupa kritik sosial" printed twice (p. 74);
  - "tangggung" (p. 92) and "dimana" (p. 93).
- **Bahasa Arab review notes:** all 7 confirmed on the page images:
  - theme 3 is printed in the order الْمَدْرَسِيَّة وَالْأَلْوَان الْأَدَوَات;
  - theme 4 starts with a lone وَاحِد;
  - هذِهِ is printed without the dagger alif;
  - الذِّهَابَ and الذِّي carry shadda and kasra on the dhal;
  - themes 7 and 16 do not match their theme;
  - the en dash in theme 14 and the missing separator in theme 5 are as printed.
- **Other Arabic readings:**
  - اُنْظُرْ carries a damma on a bare alif, not a hamza.
  - The بِـ in "الْاِسْتِفْهَام بِـ" is the joining form, as the text layer shows.
  - Stored as printed; no correction needed.
- **Akidah Kisah Keteladanan:** the text includes "dan Nabi Sulaiman a.s.)" (p. 49, line 8), so topic AA-K8-04 is within the CP.

### Allocation file (`source_quirks`, `open_points`)

- **Akidah Akhlak, grade IX:**
  - **What is printed:** 64 intrakurikuler, 32 kokurikuler, total 64 (p. 34). Confirmed.
  - **Verdict:** keep the current storage (intrakurikuler 64, kokurikuler 32, `total` 96, `total_printed` 64). The printed total 64 is the single error. Four checks agree:
    - the kokurikuler column adds up to the printed 128 only with the 32;
    - the printed required total 1.344 needs 96 (printed row totals add up to 1.312);
    - every other row with kokurikuler prints total = intrakurikuler + kokurikuler;
    - the rotation gives one PAI subject kokurikuler time in each grade (QH VII, Fikih VIII, AA IX).
  - **Topics:** they use 64 intrakurikuler JP under either reading, so the topic set does not depend on the answer.
  - **Tim Validasi:** may confirm against a cleaner copy or KMA 450/2024, which is not in `docs/sources/`.
- **Upper bound "1.408 - 1.538", stored as 1.536:** confirmed and agreed (p. 35).
- **Note c "64 (enam puluh dua)":** confirmed (p. 35); 64 is right.
- **KKA "Paling banyak" (Tabel 6–7) and "Dialokasikan" (Tabel 8):** confirmed (pp. 33–35).
- **Note a names "prakarya" while the table rows list four Prakarya options:** confirmed.
- **"1656-1.800" printed without the thousands dot:** confirmed in Tabel 6 (p. 33) and Tabel 7 (p. 34).
- **Tabel 7 label "Pilihan/Muatan Lokal":** confirmed (p. 34).
- **Option lists split across pages:** confirmed.
- **Open point, kokurikuler rotation:** confirmed (VII: QH, PP, BIN, PJOK; VIII: FIK, MTK, IPA, SBP; IX: AA, IPS, BIG, INF). KMA 1503 gives no explanation for it. The reading is right.
- **Open point, KKA "Paling banyak":** confirmed. It stays open.
- **Do MTs general subjects follow the SMP rows?** For intrakurikuler JP, yes in value: all 30 general cells equal Permendikdasmen 13/2025 Tabel 6–7. For kokurikuler, no. KMA 1503 never says that the SMP rows apply (see flag 3). Its own Tabel 6–8 are the rule for madrasah (Diktum KETIGA–KEEMPAT, p. 3). Permendikdasmen Tabel 6 is also titled "SMP, MTs, atau bentuk lain yang sederajat", but where the two differ, MTs data should follow KMA 1503, as this file does.

### Topic file (`open_points`)

- **AA grade IX:** consistent with the verdict above.
- **BAR theme placement:** reasonable. The list of splits is incomplete (flag 4). Placement against the Buku Teks Utama stays open.
- **BAR printed quirks kept in `cp_text`, corrected in fokus:** agreed. The fokus forms (الذَّهَابَ, الَّذِي, case endings added) are the standard forms.
- **Spread of CP lists over grades:** a SIGRAK choice; it covers every item exactly once or more. It stays open for the book check.
- **SKI names:** all are historically placed in the right dynasty:
  - Hasan al-Basri, az-Zuhri, Abul Aswad ad-Duali and Khalid bin Yazid in the Umayyah;
  - Izzuddin bin Abdussalam, Abdul Latif al-Baghdadi and Ibnu Baitar in the Ayyubiyah;
  - Surkati with Al-Irsyad, Sulaiman ar-Rasuli with Perti, and TGKH Zainuddin Abdul Madjid with NW.
  - Borderline cases: Abul Aswad ad-Duali worked mostly before the Umayyah, under Ali; Abu Hanifah lived mostly in the Umayyah period; Ibnu Sina lived outside direct Abbasiyah rule. Textbooks commonly list them as the data does.
  - Keep for Tim Validasi.
- **QH tajwid split:**
  - **Mad far'i types:** standard.
  - **Bacaan garib examples:** the places are correct for the Hafs reading:
    - imalah in QS. Hud;
    - isymam in QS. Yusuf;
    - tashil in QS. Fussilat;
    - naql in QS. Al-Hujurat;
    - saktah in QS. Al-Kahf, Yasin, Al-Qiyamah and Al-Mutaffifin.
  - **Verdict:** content beyond the CP wording, but needed to teach it. Agreed.
- **al-Wakiil:** agreed. See flag 2 for the other names.

## 5. Open points for Tim Validasi / owner

1. **Wakaf in Fase D (flag 1):** remove it or keep it as enrichment.
2. **Asmaulhusna spelling outside `cp_text` (flag 2):** keep the CP's forms, or use the standard forms (al-Basith, al-Wakil, at-Tawwab, al-Qahhar).
3. **"proyek" or "projek" (flag 7)** in SIGRAK wording.
4. **KKA as kokurikuler at MTs (task follow-up).** KMA 1503 treats KKA only as an elective subject: 72/72/64 JP, note b, and rule 7 on p. 36, "dapat disediakan … dan dapat dipilih oleh Peserta Didik". The decree gives no kokurikuler route for KKA. Only muatan lokal may be put into kokurikuler themes (rule 3b, p. 35). The `cocurricular` option in `subjects.json` rests on Kepmendikdasmen 127/P/2025, a Kemendikdasmen decree. Whether it applies to madrasah is a decision for Tim Validasi or the owner. Until then, the MTs side has no source for that option.
5. **SB name next to PKY (task follow-up).** KMA 1503 Tabel 6–8 print one row, "Seni, Budaya, dan Prakarya". Its eight options are "Seni Musik", "Seni Rupa", "Seni Teater", "Seni Tari", "Prakarya Budi Daya", "Prakarya Kerajinan", "Prakarya Rekayasa" and "Prakarya Pengolahan". This matches D-670's row name. A pupil in a Prakarya branch would see the PKY subject next to an SB subject whose name also contains "Prakarya". Showing the branch label from the table ("Prakarya Kerajinan", "Seni Tari") may read more clearly. This is for the owner to judge in the UI task.
6. **AA grade IX total:** see section 4. Keep 96 unless a cleaner copy shows otherwise.
