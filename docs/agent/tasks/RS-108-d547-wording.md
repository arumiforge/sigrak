# RS-108 — D-547 wording in the data-model docs and the calendar spec

- **Phase:** RS
- **Status:** in-progress
- **Tier:** low (D-542): docs wording, a PDF rebuild and one test name; no behaviour change
- **Owner:** igi/sharp-galileo-m4v1g8
- **Agents and skills:** `sigrak-session`; `technical-writer` (docs and the PDF), `backend` (test name)
- **Approver:** owner (D-541)
- **Approving PR:** the claim PR of this task (D-544)
- **Depends on:** RS-61 (part c follow-ups; #162, #166, #167, #168, #171 merged)
- **Can run in parallel with:** RS-74 part d (#160 also edits `docs/final/data-model.md` and the PDF on other lines; whichever merges second rebuilds `docs/pdf/data-model.pdf`)
- **Context budget:** small (under 100K)

## Goal

Three docs and one test name still say reference data stays `draft` until Tim Validasi signs off. Reword them to D-547: the owner signs off, the set goes `active`, and Tim Validasi SIGRAK re-checks it later in the console Validator (RS-62); an import still creates a `draft` version until staff activate it.

## Read first

- `docs/agent/decisions/process.md`: D-547
- `docs/agent/tasks/RS-61-owner-review-round.md`: *Next session*, follow-ups from part c

## Output

- `docs/final/data-model.md` (`calendars` row), `docs/pdf/src/data-model.md` (same row, Indonesian), `docs/pdf/data-model.pdf` rebuilt with `scripts/docs-pdf/`
- `docs/drafts/spensada-mapping.md` (around line 34)
- `tests/functional/calendar/import.spec.ts` (test name at line 70)
- `docs/agent/tasks/RS-61-owner-review-round.md`: the two follow-up items removed

## Done when

- [ ] The three docs follow D-547
- [ ] `docs/pdf/data-model.pdf` rebuilt
- [ ] The calendar spec renamed and passing
- [ ] The RS-61 follow-up items removed

## Result

Filled in on finish.
