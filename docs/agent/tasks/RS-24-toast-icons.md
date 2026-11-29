# RS-24 — Flash toast lifetime and icons without tinted circles

Status: done · Branch: `rs/rs-24-toast-icons` · Depends on: RS-23 (found the toast bug)

## Goal
1. A flash toast stays its full time on pages that load deferred props right after a save (`/kalender`) and closes only when the user really navigates away (`docs/fondasi/feedback.md`, `sigrak-feedback`).
2. No icons in tinted circles (`sigrak-ui` "never" list): plain icon in text or muted colour, hierarchy through type and layout, status colour only for a status.

## Scope
1. Fix the shared toast logic (`inertia/components/flash_toasts.tsx`, `inertia/lib/flash_visit.ts`), not the calendar page; a test that fails before and passes after; check the other pages with deferred props.
2. Redesign the console dashboard "Perlu ditindaklanjuti" cards and every other tinted-circle icon in `inertia/`.
3. Screenshots at 360 and 1280 px in `docs/screenshots/rs24/`.

## Result
- Toast, root cause: `FlashToasts` reacted to every Inertia `start` event and to every new `flash` object. The first half (deferred props, partial, async and prefetch visits closed the toast) was fixed in d549816. The second half remained: Inertia 3 copies the flash into every deferred props response (`pageResponse.flash = { ...page.get().flash }`), so `usePage().flash` changed and the effect showed the toast again for each deferred group. A toast the user had closed, or one that had timed out, came back when slow deferred data arrived (reproduced with a 3 s deferred delay: closed, then back).
- Fix: `createFlashTracker()` in `inertia/lib/flash_visit.ts` shows each flash once per real visit. A real visit starting closes the toast and forgets it (the same message after a second save shows again); deferred props, `only`/`except`/`reset` reloads, polling and prefetches neither close it nor show it again. `FlashToasts` keeps one tracker per mount. Checked in the browser on `/kalender`: the success toast and the undo toast ("Urungkan") stay their full time through the deferred reload, a closed toast stays closed, and a click to another page closes it.
- Test: `tests/unit/flash_visit.spec.ts` (8 tests); against the previous `flash_visit.ts` 5 of them fail.
- Other pages with deferred props or reloads: console dashboard (`attention`), Kesehatan sistem (deferred + polling), Peta uji coba (`counts`), timetable draft (polling), AI demo (`router.reload`). All show flash through the same `FlashToasts`, so the fix covers them; none has its own toast logic.
- Tinted-circle icons removed: console dashboard "Perlu ditindaklanjuti" cards (`inertia/pages/admin/home.tsx`: label with a plain muted icon, count in large type, muted when 0, warning border stays as the status), `EmptyState` (`inertia/components/patterns/empty_state.tsx`, used on every list page: plain muted icon), error page (`inertia/pages/errors/error.tsx`: plain muted icon), Peran matrix marks (`inertia/pages/console/access_matrix.tsx`: plain icon in the status colour, words for screen readers kept). Left as they are: the avatar initials in the account menu (no icon), the bottom navigation's active pill (navigation state), the numbered stepper in the curriculum version page (solid step markers, not a tint behind an icon).
- Screenshots: `docs/screenshots/rs24/` (the error page only renders in production, not shown).
- Seen in passing: adding a calendar event whose title and date already exist shows an error toast with the internal key ("“CAL-SCH-…” sudah ada di daftar."), which users cannot act on.
