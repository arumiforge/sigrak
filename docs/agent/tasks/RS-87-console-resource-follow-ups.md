# RS-87 — Console resource follow-ups from RS-77 part c

- **Phase:** R (side task)
- **Status:** in-progress
- **Tier:** low
- **Owner:** igi/eloquent-edison-loayvb
- **Agents and skills:** `backend` (server data), `frontend` (components); skill `sigrak-ui`, `sigrak-feedback`
- **Approver:** owner (developer role, D-541)
- **Approving PR:** the session PR on `igi/eloquent-edison-loayvb`
- **Depends on:** RS-77 part c (done)
- **Can run in parallel with:** RS-111, RS-117, RS-125, RS-127
- **Context budget:** small

## Goal

Four small fixes on console resource pages.

## Read first

- `docs/agent/tasks/RS-77-console-structure.md` (part c rows and *Result* only)

## Output

1. Riwayat versi rows name the setting(s) changed instead of "1 perubahan" — **backend** `app/configuration/resource_history.ts` (+ tests) supplies the names; **frontend** `inertia/components/resource/version_history.tsx` shows them.
2. Compare and restore values show their units (hari, MB, …) — **frontend** `inertia/components/resource/` (`restore_dialog.tsx`, `version_history.tsx`); backend adds the unit to the payload if the client does not have it.
3. The Ringkasan "Undang anggota" card reads the school's own invitation days (it says 7 while the school has 12) — **backend** fixes the value at its source; **frontend** only if the card hardcodes it.
4. The phone context picker puts focus on the search field when it opens — **frontend** `inertia/components/shell/context_picker.tsx`.

Backend writes in *Result* the payload fields it added so frontend can read them.

## Done when

- [ ] All four fixed, with tests where code paths change
- [ ] Screenshot of the version history and the phone picker at 360 and 1280 px
- [ ] Lint, typecheck, touched tests pass

## Result

—
