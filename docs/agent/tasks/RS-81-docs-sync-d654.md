# RS-81 — Sync the docs with D-654, D-651 and D-574

- **Phase:** RS
- **Status:** in-progress
- **Tier:** low (docs only, D-542)
- **Owner:** rs/rs-81-docs-sync-d654
- **Agents and skills:** orchestrator; `technical-writer` ×5 in parallel, split by file group (D-442); skills `bahasa-indonesia-plain` for Indonesian text; review `sigrak-review` (low: CI only)
- **Approver:** owner (D-541)
- **Approving PR:** this task's PR
- **Depends on:** RS-107 (decisions filed)
- **Can run in parallel with:** RS-77, RS-46 part b, RS-104 (no shared files)
- **Context budget:** small (under 100K); heavy reading goes to the sub-agents (D-556)

## Goal

Every doc says what D-654 (Buku Induk, file-based Dapodik sync and KGB and kepangkatan history in v1 as the D-158 add-on, built in R5 right after RS-91; replaces D-161), D-651 (Game kelas trial default 7 days and school trial `trial.default_days` 30 days as console settings; public pages name no fixed number for the school trial) and D-574 (`calendar.exam_on_national_holiday` warns by default, may refuse) decided.

## Read first

- `docs/agent/decisions/product.md`: D-654, D-651, D-574, D-158, D-159, D-260 (grep by ID, D-545)
- `docs/agent/decisions/domain.md`: D-205

## Output

- `docs/final/product-concept.md`, `developer-handbook.md`, `research-digest.md` (and `data-model.md`, `ifp-classroom.md` where D-651 or D-574 apply), their sources in `docs/pdf/src/` and the PDFs in `docs/pdf/`
- `docs/drafts/` that cite D-161 or a fixed trial length or holiday rule (not `admin-panel.md` or `configuration-model.md`, held by RS-77)
- `docs/agent/feature-inventory.md`, `docs/handbook/index.html`
- `docs/agent/decisions/domain.md` D-205: the "Dapodik sync stays out of v1" line follows D-654

## Done when

- [ ] No doc presents D-161's rule (Buku Induk and Dapodik sync after v1) as current
- [ ] Trial lengths are described as settings with their defaults; public pages name no fixed school-trial number
- [ ] The national-holiday exam rule reads "warns by default; the setting can make it refuse" where the docs mention it
- [ ] PDFs rebuilt; CI green

## Result

Filled in on finish.
