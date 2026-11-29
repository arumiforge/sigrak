# RS-27 — Duplicate calendar event message names the event

Status: done · Branch: `rs/rs-27-duplicate-message` · Found in RS-24

## Goal
Adding a calendar event that already exists showed the internal item key ("“CAL-SCH-…” sudah ada di daftar."), which users cannot act on.

## Result
- `LayerRules.checkAddition` takes the domain adapter's `labelOf`, so the message names the item the way people know it (calendar: title and dates, for example "“Jalan sehat keluarga (15/08/2026)” sudah ada di daftar."). All callers (school additions and changes, proposals, official packages) pass it.
- Without a label the message is "Data yang sama sudah ada di daftar." (`layers.errors.duplicate_unnamed`); the item key never reaches the user.
- Test in `tests/functional/calendar/pages.spec.ts` (fails on the old code with the CAL-SCH key, passes now).
