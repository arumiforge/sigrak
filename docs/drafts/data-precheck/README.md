# Data pre-check (RS-15)

Agents checked the draft data sets against their official sources on 2026-11-27 (D-447); later sets are checked the same way, with the date in their row. Nothing in `docs/data/` was changed: each report lists flagged items with the data location, what differs, the source page and a suggested fix. People review only the flagged items; a set moves from `draft` to `active` after that review.

| Report | Data checked | High | Medium | Low |
|---|---|---|---|---|
| [sd-cp-general.md](sd-cp-general.md) | SD general subjects: 12 subjects, 432 topics, CP against Kepka BSKAP 046/2025 | 4 | 14 | 11 |
| [religion-mi-cp.md](religion-mi-cp.md) | SD religion CP (BKPDM 020/2026), MI PAI and Bahasa Arab CP (SK Dirjen Pendis 9941/2025), MI allocation (KMA 1503/2025), R1 topic files | 0 | 3 | 4 |
| [regulations.md](regulations.md) | 18 regulation extracts, 3,362 quotes, metadata and hashes | 0 | 4 | 6 |
| [taxonomy.md](taxonomy.md) | 326 taxonomy nodes, 38 registry entries, 28 relations | 2 | 7 | 11 |
| [calendar.md](calendar.md) | 2026 and 2027 national holidays (SKB matched), Jawa Tengah 2026/2027 | 0 | 1 | 3 |
| [catalogs-profiles.md](catalogs-profiles.md) | 206 catalog codes, SD and MI profiles | 3 | 2 | 7 |
| [sd-cp-official-text.md](sd-cp-official-text.md) | Official SD CP text, Fase A–C, 11 decree subjects, 135 outcome rows, against Kepka BSKAP 046/2025 (RS-61, 2026-12-14) | 0 | 0 | 4 |
| [smp-cp-structure.md](smp-cp-structure.md) | SMP CP Fase D, 17 subjects, 71 outcomes (Kepka BSKAP 046/2025); SMP structure Tabel 6–7 (Permendikdasmen 13/2025) (RS-46, 2026-12-19) | 0 | 0 | 8 |
| [smp-religion.md](smp-religion.md) | SMP religion CP, 6 religions, 32 outcomes (BKPDM 020/2026 scan); TP/ATP `agama-1`, `agama-2`, 126 topics (RS-46, 2026-12-19) | 0 | 3 | 14 |
| [mts-cp-allocation.md](mts-cp-allocation.md) | MTs PAI and Bahasa Arab CP (SK Dirjen 9941/2025), MTs allocation (KMA 1503/2025 Tabel 6–8), TP/ATP `SIGRAK-MTS-2026-R1`, 120 topics (RS-46, 2026-12-19) | 0 | 1 | 9 |
| [smp-topics-bahasa-mipa-sosial.md](smp-topics-bahasa-mipa-sosial.md) | SMP TP/ATP BIN, BIG, MTK, IPA, PP, IPS, PJOK, 140 topics (RS-46, 2026-12-19) | 0 | 4 | 9 |
| [smp-topics-inf-kka-seni-prakarya.md](smp-topics-inf-kka-seni-prakarya.md) | SMP TP/ATP INF, KKA, SB (4 branches), PKY (4 branches), 214 topics (RS-46, 2026-12-19) | 0 | 3 | 7 |
| [smp-mts-profiles-subjects-tka.md](smp-mts-profiles-subjects-tka.md) | SMP and MTs profiles, SMP/MTs entries of `subjects.json`, TKA SMP framework (Perka BSKAP 047/2025, Kepmendikdasmen 56/2026), data READMEs (RS-46, 2026-12-19) | 0 | 4 | 12 |
| **Total** | | **9** | **46** | **105** |

## Points that need an owner decision

- **CP text (sd-cp-general #1):** topics carry guide-book summaries, not the decree text per element and phase. Store the decree text and link topics to it?
- **KKA (taxonomy, D-208):** Permendikdasmen 13/2025 lists KKA as an optional regular subject in grades 5–6; D-208 files it as kokurikuler only.
- **Pramuka (catalogs):** the catalog locks Pramuka; Pasal 22 ayat (2) of 13/2025 allows Pramuka or another kepanduan.
- **Kokurikuler theme (catalogs):** "Gaya Hidup Berkelanjutan" is hidden although Panduan Kokurikuler 2025 lists it.
- **Supervision instruments (taxonomy):** the two "telaah" instruments are marked mandatory and cite a juknis that does not contain them.
- **AN for MI (catalogs-profiles):** the MI profile lacks Asesmen Nasional, which Permendikdasmen 9/2026 includes.
- **Content outside the decree (sd-cp-general):** PAI tajwid items, Bahasa Inggris Fase A topics, PJOK element names from the older curriculum, content placed in the wrong phase.

## SMP/MTs points that need a decision (RS-46)

- **SB name next to PKY (D-670):** in 13/2025 Tabel 6–7 and KMA 1503, "Seni, Budaya, dan Prakarya" names the whole row of eight choices; on `SB` alone it suggests SB contains Prakarya. Options are in `smp-topics-inf-kka-seni-prakarya.md` flag 1 and `smp-mts-profiles-subjects-tka.md` section 4.
- **KKA as kokurikuler:** Kepmendikdasmen 127/P/2025 allows it at SMP; KMA 1503 treats KKA at MTs only as an elective subject, and whether 127/P applies to madrasah is open.
- **CP outside Fase D:** Fikih wakaf (Fase E), PAI halal/haram animals (Fase C), Katolik gender equality (Fase E), PP grade 8 fokus from Fase E/F.
- **Process elements:** IPA-E2 and IPS-E2 are worked into TP only, not linked as topics (same question for MI).
- **Safety and consent notes:** Prakarya Pengolahan and Rekayasa activities; pupils' videos in Seni, INF and KKA; PJOK swimming without a dry-land default.
- **Religion transcription:** BKPDM 020/2026 SMP transcription matches the scan, so it can be marked verified; one spelling rule for religious terms (diacritics, pinyin, "wihara"/"vihara").
- **Profiles:** SMP KBC default copied from SD (D-368 covers SD only); RDM, AKMI and the MTs homeroom JTM have no official source; Bahasa Jawa as SMP/MTs muatan lokal in Jawa Tengah; the guru wali role (Permendikdasmen 6/2026 Pasal 18).

The other flags are corrections a data task can make without a decision (wording, references, notes, fokus→TP links).
