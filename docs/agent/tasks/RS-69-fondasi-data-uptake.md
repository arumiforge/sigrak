# RS-69 — Fondasi data uptake (D-549)

- **Phase:** R (RS)
- **Status:** in-progress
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

Plus a line per file in `docs/data/catalogs/README.md`. `docs/data/schools/` changes only for a clear error.
No app importer changes (follow-ups).

## Done when

- [ ] Five draft files with source blocks, valid JSON, Indonesian labels, English keys
- [ ] README lines and checksums
- [ ] Coordinate cross-check report with differences for the owner
- [ ] CI green; task done in the same PR

## Result

Filled in on finish.
