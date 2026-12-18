# RS-87 — Console resource follow-ups from RS-77 part c

- **Phase:** R (side task)
- **Status:** done
- **Tier:** low
- **Owner:** igi/eloquent-edison-loayvb
- **Agents and skills:** `backend` (server data), `frontend` (components); skill `sigrak-ui`, `sigrak-feedback`
- **Approver:** owner (developer role, D-541)
- **Approving PR:** [#216](https://github.com/arumiforge/sigrak/pull/216)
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

- [x] All four fixed, with tests where code paths change
- [x] Screenshot of the version history and the phone picker at 360 and 1280 px
- [x] Lint, typecheck, touched tests pass

## Result

Done in [#216](https://github.com/arumiforge/sigrak/pull/216); qa reviewed it.

- Payload: each version entry from `app/configuration/resource_history.ts` carries `labels: string[]` (up to three setting names) and `moreCount: number`. The frontend writes them with `versionChangesText()` in `inertia/lib/console_resource.ts` ("A dan B", "A, B, dan C", "A, B, C, dan 2 lainnya", EYD V).
- Units: new `app/configuration/value_units.ts` (`unitText`), used by the settings editor and by `valueText` in `version_view.ts`, so compare and restore show "12 hari", "5 MB".
- Ringkasan "Undang anggota" reads `invitationValidDays` inside `staffReadTransaction` in `schools_controller.ts`; read outside it, RLS hid the school's own value and the card fell back to 7. Typed `number | null`; the card shows plain text without a number when null.
- `context_picker.tsx`: the phone sheet focuses the search field on open (`onOpenAutoFocus`). No test for it: the repository has no DOM test setup (no jsdom or browser suite), so it was checked by hand in the session.
- Screenshots of the version history and the phone picker at 360 and 1280 px, light and dark, were checked in the session; not committed.
