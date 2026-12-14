# RS-108 — D-547 wording in the data-model docs and the calendar spec

- **Phase:** RS
- **Status:** done
- **Tier:** low (D-542): docs wording, a PDF rebuild and one test name; no behaviour change
- **Owner:** igi/sharp-galileo-m4v1g8
- **Agents and skills:** `sigrak-session`; `technical-writer` (docs and the PDF), `backend` (test name)
- **Approver:** owner (D-541)
- **Approving PR:** #173 (D-544)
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

- [x] The three docs follow D-547
- [x] `docs/pdf/data-model.pdf` rebuilt
- [x] The calendar spec renamed and passing
- [x] The RS-61 follow-up items removed

## Result

The `calendars` status note in `docs/final/data-model.md` and its Indonesian copy in `docs/pdf/src/data-model.md` now follow D-547: a region calendar goes `active` after the owner's sign-off, Tim Validasi SIGRAK re-checks it later in the console Validator (RS-62), and an import still creates a `draft` version until staff activate it. The "Libur" row of `docs/drafts/spensada-mapping.md` says the 2026/2027 calendar data is `active` (D-254, D-547, RS-62). `docs/pdf/data-model.pdf` rebuilt (`build.cjs`, `check.cjs` pass). The calendar import test is named after the owner's sign-off; `tests/functional/calendar/import.spec.ts` passes 5 of 5, lint clean. The two items are gone from the RS-61 follow-ups. Approving PR: #173. Note: RS-74 part d (#160) also edits the data model and its PDF on other lines; whichever merges second rebuilds the PDF.
