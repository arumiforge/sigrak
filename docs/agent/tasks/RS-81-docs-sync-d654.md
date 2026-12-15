# RS-81 — Sync the docs with D-654, D-651 and D-574

- **Phase:** RS
- **Status:** done
- **Tier:** low (docs only, D-542)
- **Owner:** rs/rs-81-docs-sync-d654
- **Agents and skills:** orchestrator; `technical-writer` ×5 in parallel, split by file group (D-442); skills `bahasa-indonesia-plain` for Indonesian text; review `sigrak-review` (low: CI only)
- **Approver:** owner (D-541)
- **Approving PR:** #185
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

- [x] No doc presents D-161's rule (Buku Induk and Dapodik sync after v1) as current
- [x] Trial lengths are described as settings with their defaults; public pages name no fixed school-trial number
- [x] The national-holiday exam rule reads "warns by default; the setting can make it refuse" where the docs mention it
- [x] PDFs rebuilt; CI green

## Interview answers

| Round | Question | Answer | Decision |
|---|---|---|---|
| 1 (2026-12-15) | How do public pages name the Game kelas trial length, now that it is a setting? | Read it from the setting (recommended) | D-651 (rewritten in place) |

## Result

Five `technical-writer` agents in parallel, one per file group; PDFs rebuilt (product-concept, developer-handbook, research-digest, data-model, ifp-classroom). Approving PR: #185 (low tier, CI only).

- **D-654:** no doc presents Buku Induk, Dapodik sync or KGB and kepangkatan history as after v1. Final docs and their Indonesian sources: add-on in v1, built in R5 right after RS-91 (P4-01), homeroom read-only view without NIK, own layout; developer handbook roadmap row P4-01 is "Todo, in v1" and depends on RS-91, RS-105. Drafts (administration features, dokumen resmi, regional layers, Spensada mapping, policy layers) and the marketing pages: "Segera hadir" for Buku Induk replaced by an add-on description (`untuk-operator` §4 `#buku-induk`, live only once P4-01 ships). Feature inventory row and owner's handbook (§14 panel, §11 plan, history v10). Decisions D-205 and D-216 cite D-654.
- **D-651:** school trial `trial.default_days` 30 days and Game kelas trial 7 days, both console settings, in product concept, developer handbook, data model, IFP classroom, settings inventory, open questions, marketing notes, feature inventory and handbook. Public pages name no school-trial number; `harga`, `untuk-guru` and the terms page show the Game kelas trial as `[lama uji coba Game kelas]`, filled from the setting (owner's answer below).
- **D-574:** developer handbook (conflict checker), settings inventory default `warning`, feature inventory and handbook.
- **Not changed:** `admin-panel.md` and `configuration-model.md` (RS-77), old task files (history).
- **Follow-ups:** RS-111 in `BACKLOG.md` (code defaults for D-651 and D-574, the public operator page and the profiles README citation). The `untuk-operator` import flow needs a recheck against the R5 build before it goes live.
