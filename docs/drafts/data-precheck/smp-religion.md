# Data pre-check: SMP religion (CP Fase D and TP/ATP)

Task RS-46 part d (D-447). Agent pre-check; people review only the flagged rows.

## 1. Header

- **Data set:** SMP religion, six subjects: PAI, PAKR (Kristen), PAKT (Katolik), PAH (Hindu), PAB (Buddha), PAKH (Khonghucu).
- **Files checked:**
  - `docs/data/curriculum/cp-pendidikan-agama-smp-bkpdm-020-2026.json` (`CP-PABP-SMP-BKPDM-020-2026`, `extraction.verified: false`).
  - `docs/data/curriculum/sigrak-smp-2026-r1-agama-1.json` (PAI, PAKR, PAKT) and `sigrak-smp-2026-r1-agama-2.json` (PAH, PAB, PAKH), version `SIGRAK-SMP-2026-R1`.
  - Allocation reference: `docs/data/regulations/curriculum-structure-smp-permendikdasmen-13-2025.json`, row `pendidikan_agama` (72/36 for grades 7–8, 64/32 for grade 9).
- **Sources used** (printed page = PDF page in the 020 copy):
  - `docs/sources/Salinan_Kepka_BKPDM_No._020_Tahun_2026_…pdf` (SHA-256 `59827874…552b`, matches the file's `source.sha256`), Lampiran I: PAI p. 8; Kristen pp. 14–16; Katolik pp. 23–24; Hindu pp. 29–30; Buddha p. 37; Khonghucu p. 43. The copy is a scan with no text layer.
  - `docs/sources/Kepka_BSKAP_No_046_H_KR_2025_Capaian_Pembelajaran.pdf`, Lampiran II, religion Fase D (PDF pages): PAI p. 28, Kristen p. 38, Katolik p. 50, Hindu p. 57, Buddha p. 65, Khonghucu p. 74. Used only for sampling.
- **Date:** 2026-12-19.
- **Method:** I rendered each 020 page at 120 dpi and cropped the diacritic lines at 300 dpi: Wedāngga and Pañca on p. 30, Paññadika and "diteladan" on p. 37, the pinyin on p. 43, and "aptis" and "Laudato Si" on p. 24. I then read every stored text against the images word by word. A Python script (`-I`) checked the two TP files for:
  - `cp_text` against the CP outcome of the topic's element (and sub-element for Kristen);
  - element names, codes, ATP codes and phase against grade;
  - JP and weeks per semester against `allocations` and the structure file;
  - weekly distribution, the TP form "Murid mampu …", and the TP–fokus links;
  - coverage of every Fase D outcome across grades 7–9.

  A second script searched the TP and fokus text for spelling patterns. I read all 126 topics, 399 TP and 624 fokus titles for content beyond the CP.

## 2. Summary

- **Checked:**
  - CP file: 32 outcomes, 2 phase summaries (Kristen, Katolik), 6 phase headings, 24 element and 10 sub-element names, and 8 recorded quirk or review notes.
  - TP files: 6 subjects, 18 allocation rows, 126 topics (126 `cp_text`), 399 TP and 624 fokus.
- **Flagged:** 17 rows: 0 high, 3 medium and 14 low.
- **CP transcription:** all 32 outcomes, both summaries and all six headings match the scan word for word, including punctuation, diacritics and Chinese characters. The only differences are the file's two recorded reading choices: the pinyin third tone is stored with a caron where the scan prints a breve, and element names come from the section C tables. **The file can be marked `verified: true`** once Tim Validasi accepts those two choices (open point 1). Flags 1–2 and 17 are small fixes to its notes and one heading.
- **Sampling against 046:** 020 rewrote every SMP religion Fase D outcome. Most verbs changed from "Memahami" to "Menerapkan", "Merefleksikan" or "Menginterpretasikan", and the content changed too: PAI SPI, Hindu Acara, and the Kristen and Khonghucu wording. No 046 text is still in force for Fase D, so the 020 text is the only reference. 046 confirms two quirks: it prints "baptis" where 020 prints "aptis", and it prints "Laudato Si" without the apostrophe, as 020 does.
- **TP files, mechanical checks:** no errors.
  - Every `cp_text` equals the CP outcome exactly.
  - Element names and the PAI codes PAI-E1…E5 match.
  - Every semester fills its weeks: 18 and 18, and 18 and 14 in grade 9. The JP add up to 36/36, and 36/28 in grade 9.
  - All 399 TP start "Murid mampu", and every TP is linked by a fokus.
  - Every Fase D outcome is covered. PAI, PAH, PAB and PAKH cover every element in each grade. Each Kristen sub-element appears in at least two grades. Katolik covers each element in one to three grades.
- **TP files, content:** mostly inside the CP. Named items beyond the CP wording (Upaweda parts, Asta Aiswarya, Wedāngga, Pañca Yama/Niyama Brata, the Buddhist disciples and festivals, the Khonghucu prophets, books and virtues) match common Indonesian teaching material, as far as I can judge. The medium flags are content taken from another phase (flags 3–4) and Hindu items that a Hindu teacher should confirm (flag 5).
- **"kebinekaan"/"kebhinekaan":** neither form occurs in these three files. The form occurs in `sigrak-smp-2026-r1-pp-ips-pjok.json` (19 lines), which is covered by another report. The rule proposal is in open point 3.

## 3. Flags

| # | Severity | Item | Data location | What differs | Source location | Suggested fix |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | low | Buddha, Sejarah | `cp-pendidikan-agama-smp-bkpdm-020-2026.json` `religions[4].phases[0].outcomes[0].text` | "untuk diteladan dan dilestarikan" is transcribed correctly, but it is a printed quirk with no `review_notes` (the standard form is "diteladani"). 046 prints the same. | 020 p. 37, 4.1 line 4; 046 PDF p. 65 | Add a review note: as printed, standard form "diteladani". The TP files already write "meneladani". |
| 2 | low | Buddha, Etika | same file `religions[4].phases[0].outcomes[2].text` | "Paññadika / Saddhadika / Viriyadika Bodhisattva" is transcribed correctly. The usual Pali forms are Paññādhika, Saddhādhika and Viriyādhika. There is no note, and the TP copy these forms into PAB-K8-04. | 020 p. 37, 4.3 line 2; 046 PDF p. 65 | Add a review note, kept as printed. A Buddhist teacher decides the form used in TP/fokus. |
| 3 | medium | PAKT grade 7, Pribadi murid | `sigrak-smp-2026-r1-agama-1.json` `subjects[2].topics[1]` (title "Laki-Laki dan Perempuan Sederajat", `learning_objectives[0..1]`, `focus_items[1]`) | Fase D says "memahami manusia sebagai citra Allah yang unik, sebagai laki-laki dan perempuan". "Kesetaraan antara laki-laki dan perempuan" is Fase E content. | 020 p. 23 (Fase D, Pribadi murid); p. 24 (Fase E, Pribadi murid) | Reword around the Fase D text (for example "Laki-Laki dan Perempuan Citra Allah"). Keep "saling menghormati" and leave "sederajat/kesetaraan" to Fase E. |
| 4 | medium | PAI grade 8, Fikih, Penyembelihan Hewan | `agama-1` `subjects[0].topics[13].learning_objectives[3]`, `focus_items[3]` | "membedakan hewan yang halal dan yang haram dimakan" is Fase C Fikih ("… yang halal dan haram …"). It is not in the Fase D Fikih list. | 020 pp. 7–8 (Fase C 3.4; first line of p. 8); p. 8 (Fase D 4.4) | Drop it, or reword it as a link back to Fase C (for example "syarat hewan yang boleh disembelih"). |
| 5 | medium | PAH, content named beyond the CP | `agama-2` `subjects[0].topics[13].focus_items[2..3]` (Sarasamuscaya and Slokantara as "kitab Nibandha"); `subjects[0].topics[5].focus_items[2]` ("Tokoh pembaru: Swami Vivekananda dan Mahatma Gandhi") | The CP names only "Nibandha" and "Sejarah Perkembangan Agama Hindu di Asia". Whether Sarasamuscaya and Slokantara are taught as Nibandha in Indonesian PAH material is not supported by any source in the repo. Gandhi is usually presented as a Hindu figure, not a religious reformer. | 020 p. 30 (4.1, 4.5) | A Hindu teacher (Tim Validasi) confirms the Nibandha examples against the Buku Siswa PAH IX. Relabel the fokus "Tokoh Hindu …", or name reformers such as Ram Mohan Roy and Dayananda Saraswati. |
| 6 | low | All six subjects, book reference | `agama-1` `subjects[*].topics[*].references.book` "(Kemendikbudristek)"; `agama-2` "(Kementerian Pendidikan Dasar dan Menengah)" | The two halves of one set name different publishers for the same series (SMP religion Buku Siswa). | — (D-622) | Use one form after the edition check (RS-62). Until then use a neutral form without the publisher, or the publisher of the edition in use. |
| 7 | low | PAH, PAB, PAKH curation note | `agama-2` `subjects[0..2].curation.note` "Agent draft from the Fase D CP …" | D-667 wants SIGRAK curriculum data to name no AI or tool. `agama-1` says "Draft from the RS-46 part b run". | D-667 | Change it to "Draft by the SIGRAK team from the Fase D CP …". |
| 8 | low | PAB, Pali spelling in SIGRAK wording | `agama-2` `subjects[1].topics[3].learning_objectives[1]`, `focus_items[1..3]` ("āmisa pūja", "paṭipatti pūja", "Āmisa pūja") vs `subjects[1].topics[4]`, `[6]`, `[16]` ("Anathapindika", "Visakha", "Sariputta", "Moggallana", "Uppalavanna", "kalyanamitta") | Diacritics are used for some non-CP Pali terms and not for others. "Magha Puja" (topics[7]) has none, while "pūja" has a macron. | 020 p. 37 (the CP itself writes Sakyamuni, Parinibbana and Bodhisattva without diacritics; only "pūja" and "Paññadika" carry them) | Apply the rule in open point 2: CP terms as printed, other names plain (amisa pūja, patipatti pūja). |
| 9 | low | PAKH, Chinese characters | `agama-2` `subjects[2].topics[14].learning_objectives[0]` ("bādé 八德: xiào, tì, zhōng, xìn, lǐ, yì, lián, dan chǐ" without characters) vs `subjects[2].topics[10].learning_objectives[0]` (wǔcháng items each with characters: rén (仁), yì (义) …) | Inconsistent: one virtue list has characters, the other has none. Persons (Yán Huí, Zēngzǐ, Fúxī) have none, but Mèngzǐ (孟子) has. | 020 p. 43 | Apply the rule in open point 2. For example, give the bādé items characters (孝, 悌, 忠, 信, 礼, 义, 廉, 耻), or drop them from the wǔcháng items. |
| 10 | low | PAB, "vihara" | `agama-2` `subjects[1].topics[3].learning_objectives[2]`, `focus_items[5]` ("di vihara") | KBBI's standard form of the common noun is "wihara". "Vihara Veluvana" and "Vihara Jetavana" (topics[4]) are names and may stay. | KBBI (not reachable from this session; see section 5) | Tim Validasi decides between the KBBI form "wihara" and the community form "vihara" (open point 2). |
| 11 | low | PAKT, Laudato Si | `agama-1` `subjects[2].topics[19].learning_objectives[0]`, `focus_items[1]` | The file convention copies the CP's "Laudato Si" (no closing apostrophe) into SIGRAK wording. The encyclical's title is "Laudato Si'". TP and fokus are not CP quotes. | 020 p. 24; 046 PDF p. 50 | Write "Laudato Si'" in TP and fokus. `cp_text` stays as printed. |
| 12 | low | PAI, Khulafaur Rasyidin | `agama-1` `subjects[0].topics[26].learning_objectives[2]`, `focus_items[2]` | Follows the Fase D print ("Khulafaur Rasyidin"). The decree's Fase C prints "khulafaurasyidin", and the CP file's own note cites EYD for the joined form. SIGRAK wording should use one form. | 020 p. 8 (3.5 and 4.5) | Use the KBBI form in TP and fokus once checked (open point 2). The `cp_text` stays as printed. |
| 13 | low | PAB title casing | `agama-2` `subjects[1].topics[2].title` "Moralitas (sila) dalam Keseharian" | Topic titles use title case, but "sila" is not a CP-quoted lowercase term (unlike "pūja", "dì", "rén" and "xìng"). | EYD V, capital letters in titles | "Moralitas (Sila) dalam Keseharian". |
| 14 | low | PAKT, Bunda Maria | `agama-1` `subjects[2].topics[16].focus_items[4]` "Devosi kepada Bunda Maria" | The CP says "mengikuti teladan Bunda Maria". Devotion practice goes beyond it. | 020 p. 24 (Masyarakat) | Keep it if a Catholic teacher agrees; otherwise "Meneladani Bunda Maria dalam hidup sehari-hari". |
| 15 | low | PAH, regional examples | `agama-2` `subjects[0].topics[3].learning_objectives[1]`, `focus_items[4]` (canang sari); `subjects[0].topics[9..10]` (Sekar Rare/Alit/Madya/Agung, pupuh, kidung, kakawin) | The examples are Balinese. The CP says only "Upakara, Dharma Gita". Hindu pupils outside Bali (Java, Kalimantan, Sulawesi, Sumatra) use other forms. | 020 p. 30 (4.4) | Add "or local upakara/Dharma Gita" wording (for example "upakara sederhana sesuai tradisi setempat, seperti canang sari"). |
| 16 | low | PAI, Penyembelihan Hewan | `agama-1` `subjects[0].topics[13].learning_objectives[2]`, `focus_items[2]` | "memperagakan tata cara penyembelihan" can be read as pupils slaughtering an animal. | 020 p. 8 (4.4) | "memperagakan tata cara penyembelihan dengan alat peraga atau simulasi"; a real slaughter only under adult supervision. |
| 17 | low | Hindu phase heading | `cp-pendidikan-agama-smp-bkpdm-020-2026.json` `religions[3].phases[0].heading` "4. Fase D" | Stores the list number. The other five headings omit it ("Fase D (Umumnya …)"). | 020 p. 29 | Store "Fase D", like the others; the existing `heading_note` already explains the missing grade range. |

## 4. Open points for Tim Validasi / owner

1. **Mark the CP file verified.** The transcription matches the scan in full. I suggest that a separate change by the data owner sets `extraction.verified: true` with the note "matched word for word against the page images, RS-46 part d", adds the notes from flags 1–2 and fixes flag 17. `status` stays `draft` until Tim Validasi reviews it (D-547). Tim Validasi confirms the two reading choices: the caron for the scan's breve in pinyin, and element names taken from the section C tables (Kristen "terhadap", Khonghucu "Jūnzǐ" where the Fase D heading prints "Perilaku Junzi").
2. **One spelling rule for religious terms in SIGRAK wording** (titles, TP, fokus; `cp_text` always as printed):
   - Terms the CP names keep the CP's form, including diacritics and characters: Śraddhā dan Bhākti, Wedāngga, Pañca Yajña, pūja, Paññadika, Kǒngzǐ (孔子), wǔcháng 五常, dì (地).
   - Other Sanskrit and Pali names are written in plain Latin letters without diacritics, as the CP itself does for Sakyamuni, Parinibbana, Bodhisattva and Upaweda (amisa, patipatti, Sariputta, Jnana Marga, Rsi Yajña). Where KBBI has an Indonesian form, use it (Waisak; wihara or vihara is the owner's choice, flag 10).
   - Pinyin: tone marks with a caron. Characters in brackets after CP terms, scripture titles and virtue names. Persons in pinyin only. Lowercase as in the CP (dì, rén, xìng).
   - PAI: the KBBI form (salat, asmaulhusna, akikah, kurban, selawat, rukhsah, takziah, tayamum), and "Swt." and "saw." as in the CP. Check against KBBI: qada/qadar, qasar, khulafaurasyidin.
   - Kristen and Katolik: the church's own terms as in the LAI Bible and the KWI (Juruselamat, Roh Kudus). Latin titles as titles (Kerygma, Laudato Si', Nostra Aetate). JSON cannot carry italics (EYD foreign words, known).
3. **"kebinekaan" vs "kebhinekaan":** I propose the KBBI form "kebinekaan" in SIGRAK wording. The name "Bhinneka Tunggal Ika" keeps its spelling, and CP quotes stay as printed. These religion files are not affected. Apply the rule in the PP file.
4. **Content beyond the CP named by SIGRAK** (`agama-2` `authoring.review.notes`). My verdicts:
   - Upaweda (Itihasa, Purana, Arthasastra, Ayurweda, Gandharwaweda), Wedāngga (six parts), Asta Aiswarya (eight), Catur Marga, Catur Purusa Artha, Pañca Yama/Niyama Brata and Pañca Yajña match the usual Indonesian PAH lists.
   - The Buddhist supporters, disciples, festivals, holy places and figures (Dharmakirti of Sriwijaya, Ashin Jinarakkhita) are accurate.
   - The Khonghucu names, pinyin and characters are correct: nabi purba, raja suci, Sìshū and Wǔjīng parts, Yuán Hēng Lì Zhēn, Mùduó, bādé.
   - Flag 5 is the only item I doubt. A teacher of each religion should still confirm, since these are SIGRAK choices, not CP text.
5. **Spread over grades:** Katolik "Gereja" sits only in grade 8 (four topics). Some Kristen sub-elements appear in two grades only. This is valid against a phase-level CP, but the spread should follow the Buku Siswa chapters when RS-62 checks the books.
6. **PAI tajwid:** the TP say only "dengan tartil sesuai kaidah tajwid", with no named rules, so the SD issue (named tajwid rules beyond the CP, `sd-cp-general.md` flag 3) does not recur here. No change needed.

### Verdicts on the recorded quirks and notes

| Item | Verdict |
| --- | --- |
| `source_quirks[0]` six religions only, no Kepercayaan section | Confirmed: sections 1.1–1.6 only (the 1.5 heading follows Hindu on p. 30). |
| `source_quirks[1]` Hindu heading with no grade range | Confirmed (p. 29, "4. Fase D"). 046 printed the full heading. `grades [7, 8, 9]` is right. The stored "4." prefix is flag 17. |
| `source_quirks[2]` headings differ by religion | Confirmed, including Buddha's "VII, VIII, dan IX". |
| PAI `review_notes` "pasca Khulafaur Rasyidin" | Confirmed as printed (p. 8). |
| Kristen `summary_review_notes` (commas) | Confirmed as printed (pp. 14–15). The reading as punctuation slips is plausible. |
| Kristen sub-element "Terhadap" | Confirmed (p. 16; 046 prints the same). |
| Katolik "aptis" | Confirmed as printed (p. 24, crop). 046 prints "baptis", so it is a 020 typo. TP use "baptis", which is right. |
| Katolik "Laudato Si" | Confirmed as printed. 046 prints the same. |
| Khonghucu "siifat-sifat" | Confirmed (p. 43). New in 020. |
| Khonghucu "Dìziguī", "wǔcháng 五常" without brackets | Confirmed (p. 43). 046 also printed "dìziguī" without a tone on "zi". |
| Pinyin breve stored as caron | The scan prints ŏ, ĭ, ŭ (Kŏngzĭ, Wŭjīng, wŭcháng). A caron is the standard pinyin mark. I accept it as a recorded reading choice (open point 1). |

## 5. Checked and fine

- **CP file, every religion:** each outcome is word for word, with the page numbers right.
  - PAI (5) p. 8.
  - Kristen summary and 10 sub-element outcomes, pp. 14–16, with "Tanggung Jawab …" on p. 16.
  - Katolik summary and 4 outcomes, pp. 23–24.
  - Hindu (5), pp. 29–30, with diacritics Wedāngga, Śraddhā dan Bhākti and Pañca.
  - Buddha (3) p. 37, with pūja and Paññadika.
  - Khonghucu (5) p. 43, with all characters and tone marks apart from the recorded breve and caron choice.
  - The source SHA-256 matches.
- **TP files:**
  - Codes follow `SIGRAK-SMP-2026-R1-<subject>-K<grade>-<nn>`, ATP `ATP-<subject>-K<grade>-BAB-<nn>`, with no duplicates.
  - Phase D on every topic; `cp_outcome_codes` null, and `element_codes` only on PAI, matching `cp-umum-smp-bskap-046-2025.json` `linked_sets`.
  - Fokus are 2 JP each, `allocation_status: sesuai`, and `book_pages` null (D-622).
  - Allocation rows equal the structure file: 72/36, 72/36 and 64/32, with 2 JP a week.
  - `cp_source` pages match the CP file (Kristen p. 16 only for "Tanggung Jawab Manusia terhadap Alam"; Katolik pp. 23, 23–24 and 24 by element).
  - CP coverage of named parts:
    - PAI: all six Al-Qur'an Hadis themes, all six pillars of faith, all six Akhlak items, all seven Fikih items, and both SPI items.
    - Kristen: rendah hati, penguasaan diri, peduli and persahabatan.
    - Katolik: all four elements, with each sacrament named in the CP.
    - Buddha: every item of the three outcomes.
    - Khonghucu: every scripture, Tiān/dì/rén, xìng, Dìziguī, wǔcháng and bādé.
- **EYD V by sampling:** reduplicated words in titles (Laki-Laki, Murid-Murid, Kitab-Kitab), "Swt."/"saw.", "Al-Qur'an", "salat", "asmaulhusna", "antarumat" and "sehari-hari" are fine. No "peserta didik", "dll", "&" or "praktek" appears, and every TP ends with a period.

## 6. Could not check

- KBBI online (kbbi.kemdikbud.go.id) is not reachable from this session (DNS blocked). For qada/qadar, qasar, khulafaurasyidin, wihara and juru selamat I used the usual KBBI forms from memory; Tim Validasi should confirm them. The host has to be allowed in the session's network settings for a later check.
- Buku Siswa for SMP religion (titles, publishers, chapter order) are not in `docs/sources/`, so topic order and book names are unchecked (D-622, RS-62).
