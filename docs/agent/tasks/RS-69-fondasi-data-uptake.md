# RS-69 — Fondasi data uptake (D-549)

- **Phase:** R (RS)
- **Status:** done
- **Tier:** low (D-542): reference data drafts and a report; no app code
- **Owner:** rs/rs-69-fondasi-data-uptake
- **Agents and skills:** orchestrator; `business-analyst` × 6 (one data set or check each); skills `sigrak-session`, `sigrak-data`
- **Approver:** owner (data drafts go to the owner's review per D-547)
- **Approving PR:** this task's PR
- **Depends on:** D-549 (RS-64)
- **Can run in parallel with:** RS-46 part b, RS-77, RS-104, RS-106, RS-81, RS-110, RS-66, RS-103
- **Context budget:** medium (100–200K); the data reading goes to sub-agents

## Goal

Take the five Fondasi data sets D-549 names as SIGRAK drafts with source blocks, and compare SIGRAK's Pati, Kudus and
Jepara school coordinates with Fondasi `sekolah` 2026-11-27 (F-036), reporting differences to the owner.

## Read first

- `docs/agent/decisions/process.md`: D-549 (and D-548, D-401, D-547)
- `.claude/skills/sigrak-data/SKILL.md`, `docs/fondasi/README.md`, `docs/drafts/fondasi-uptake.md`
- `docs/fondasi/decisions.md`: F-036, F-043, F-044, F-045, F-047
- Fondasi read-only clone at commit `b68fd7f` (`data/<set>/`)

## Output

All new files, `status: draft`, each with a `source` block (Fondasi set, version, commit, SHA-256):

| File | Fondasi set (version) |
|---|---|
| `docs/data/catalogs/seven-habits-monitoring.json` | `kebiasaan-anak-hebat` (2026-12-01), keyed to `habits_7kaih` in `cocurricular-themes.json` |
| `docs/data/catalogs/assessment-report-rules.json` | `asesmen-rapor` (2026-12-01) |
| `docs/data/catalogs/archive-classification.json` | `klasifikasi-arsip` (2026-07-13) |
| `docs/data/catalogs/counselling-service-structure.json` | `bimbingan-konseling/struktur-layanan.json` (2026-11-30) |
| `docs/data/catalogs/counselling-skkpd.json` | `bimbingan-konseling` SKKPD lists (2026-11-30) |
| Coordinate report in this task file (*Coordinate cross-check*) | `sekolah` (2026-11-27) |

Coordinate report: `docs/data/schools/coordinate-check-2026-12.md` (instead of this file, to keep the task file short).
Converters: `scripts/data/catalogs/*.py` (rebuild each draft byte for byte from the Fondasi set).

Plus a line per file in `docs/data/catalogs/README.md`. `docs/data/schools/` changes only for a clear error.
No app importer changes (follow-ups).

## Done when

- [x] Five draft files with source blocks, valid JSON, Indonesian labels, English keys
- [x] README lines and checksums
- [x] Coordinate cross-check report with differences for the owner
- [x] CI green; task done in the same PR

## Result

Done 2026-12-15, approving PR #190 (tier low; CI only; owner's merge approves it, D-544).

- **Drafts** in `docs/data/catalogs/` (README section *Drafts from Fondasi*): `seven-habits-monitoring.json`
  (7 habits on the `habits_7kaih` keys, 5 forms, 2/3 rule and the RCHK categories, 5 errata, 4 conflicts),
  `assessment-report-rules.json` (SKL for 5 levels, 12 rapor components, 17 format fields, 6 worked examples,
  12 `school_decides`, 5 errata, 11 cross-check differences with SIGRAK's extracts), `archive-classification.json`
  (Kemendagri 3,981 codes, Kemenag 174, 32 school suggestions), `counselling-service-structure.json`,
  `counselling-skkpd.json` (SD and SMP, 20 items × 3 stages; secondary copies). Every source SHA-256 matched
  Fondasi's `SHA256SUMS`; every converter in `scripts/data/catalogs/` rebuilds its file byte for byte.
- **D-447 pre-check** (separate `business-analyst` run) of the two academic-rule sets:
  `docs/data/catalogs/precheck-rs-69.md`. About 565 items checked
  (SKL of all 5 levels, P21, P13, 12 rapor components, 17 format fields, worked examples, errata; the 7 KAIH labels,
  2/3 rule, sleep and screen-time tables against all 7 guides, hashes matching): 0 high, 2 medium, 11 low flags. The
  low flags (missing source URLs/hashes, summaries without a marker, page references) are fixed in the owner's review
  round with the medium ones; not reached: the KMA 1503 circulation copy, the RCHK workbook and template folder.
- **Coordinates** (`docs/data/schools/coordinate-check-2026-12.md`): 2,167 SD/MI matched by NPSN, 2,136 identical,
  3 under 100 m, 7 over 1 km (2.8–7.3 km; in 5 SIGRAK's point lies in the school's village, Fondasi's does not),
  2 Pati schools Fondasi now prints as 0, 3 points Fondasi flags outside the regency (same pair in SIGRAK). No clear
  error (no lost sign or swap that fits the regency), so `docs/data/schools/` is unchanged (D-549).

### Interview answers (2026-12-15)

| Round | Question | Answer | Decision |
|---|---|---|---|
| 1 | 7 KAIH recap: guides' 2 categories or RCHK's 3 | School chooses in its settings; guides' rule is the default | D-661 |
| 1 | Archive code for the SK pembagian tugas | `400.3.5.1`, school may change; madrasah `PP.00.4` / `PP.00.5` | D-662 |
| 1 | Coordinates differing from Fondasi `sekolah` (7 over 1 km, 2 at 0, 3 outside their regency) | Keep SIGRAK's points; the school corrects its own | D-666 |
| 1 | Madrasah assessment wording: circulation copy or signed KMA scan | Signed KMA 1503/2025 scan | D-663 |
| 2 | Screen time age 6+: "2-3 jam" stored as 3 | Store the range 2–3 hours, flag above 3 | D-664 |
| 2 | Worked examples: keep the `recomputed` blocks | Keep printed and recomputed; recomputed is the test reference | D-665 |
| 2 | BK programme parts and SKKPD secondary copies | Decided when RS-47 starts, checked against the PDFs | — |
| 2 | Next step | Record, then merge PR #190 | — |

The drafts were updated to D-661 to D-665 in this PR; an independent D-447 re-check (end of `precheck-rs-69.md`)
found 0 high, 0 medium, 5 low (R1–R5) and the converters rebuild byte for byte. Tier note: importing or activating any of these sets is high
tier (D-542); this task stayed low because the drafts are inert.

### Follow-ups

- Low flags R1–R5 of the re-check and earlier low flags 3, 5–13 of `precheck-rs-69.md`: fixed with the importers.

- Importers for the drafts once they are active (none changed here): the A6 7 KAIH tracker, letter numbers,
  RS-47 BK, the RS-61/RS-46 assessment cross-check.
- SE Sesjen 14/2025 on 7 KAIH has no signed copy yet (`related_pending`); recheck on the next Fondasi check.
