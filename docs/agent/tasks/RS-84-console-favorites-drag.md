# RS-84 — Console follow-ups: drag and drop for Favorit, no context line

- **Phase:** R (side task, before R5, D-566)
- **Status:** done
- **Tier:** medium (D-542): sidebar UI on the existing favourites save (`PUT /akun/favorit-konsol`); no new write path, no permission change.
- **Owner:** igi/charming-volta-unizjo
- **Agents and skills:** orchestrator (main session); `frontend` (sidebar, layout, translations, tests) with `sigrak-ui` and `sigrak-feedback`; `qa` for the review (`sigrak-review`)
- **Approver:** owner (UI/UX, D-541); developer for the code
- **Approving PR:** #228
- **Depends on:** RS-77 (done)
- **Can run in parallel with:** RS-91, RS-92, RS-46 part d, RS-130, RS-116, RS-113 (other sessions; no shared files)
- **Context budget:** small (under 80K); read files by excerpt (D-556)

## Goal

Favourites in the console sidebar's Favorit group are reordered by drag and drop, with "Naikkan" and "Turunkan" kept in the item menu for keyboard and phone (D-587); the coloured context line under the console top bar goes, the context colour stays on the picker button only (D-588).

## Read first

- `docs/agent/decisions/product.md`: D-587, D-588
- `docs/agent/tasks/RS-77-console-structure.md` (favourites save: `PUT /akun/favorit-konsol`, route `console.favorites.update`, optimistic save, a failed save puts the list back and says so in the Favorit group)
- `inertia/components/data_table/column_settings.tsx` (the existing dnd-kit pattern)

## Output

Only these files (other sessions own the rest; `inertia/lib/navigation.ts`, `package.json` and the lockfile stay untouched):
- `inertia/components/shell/console_favorites.tsx`, `inertia/components/shell/console_nav_parts.tsx`
- `inertia/layouts/console_layout.tsx` (no `contextLine` passed to the header)
- `resources/lang/id/console.json` (drag handle label, Indonesian screen-reader announcements)
- their tests in `tests/unit/`

## Done when

- [x] The Favorit group in the expanded sidebar is a sortable list on the `@dnd-kit` packages already installed (no new dependency); a drag handle shows on hover and focus; reduced motion is respected; screen-reader instructions and announcements in Indonesian come from `console.json`.
- [x] A drop saves the new order through the same optimistic flow as Naikkan/Turunkan; a failed save puts the list back and says so in the Favorit group.
- [x] Naikkan, Turunkan and Lepas dari favorit stay in the item menu; the icon rail and the phone sheet keep the menu actions only where drag does not fit.
- [x] No coloured line under the console top bar; the picker button keeps its colour, icon and level word.
- [x] Tests for the reorder and the failed-save rollback; lint, typecheck, tests and build pass.
- [x] Screenshots at 360 and 1280 px, light and dark, in the PR; `qa` review in the PR body.

## Result

Done in #228 (claim, work and review in the same PR).
- **Sortable Favorit:** the Favorit group in the expanded sidebar is a sortable list on the installed `@dnd-kit` packages, following `column_settings.tsx`. The drag handle shows on hover, on focus and always on touch, at 44 px on touch. Screen-reader instructions and announcements are in Indonesian, from `console.favorites.*` in `console.json`.
- **Save path:** a drop saves through the same `commitFavorites` queue as Naikkan and Turunkan. If the save fails, the list goes back and the Favorit group says so.
- **Motion:** dnd-kit animates the drop. Menu moves (Naikkan, Turunkan, pin, unpin, rollback) slide from the row's measured slot. Both are off under reduced motion.
- **Menu-only views:** the icon rail and the phone sheet keep the item menu only.
- **Context line (D-588):** the console layout no longer passes `contextLine`. The picker keeps its colour dot, icon and level word.
- **Tests:** `tests/unit/console_favorites_drag.spec.ts` covers the drop order, hidden pins, the optimistic save, the rollback, the queue order and stale saves.
- **Screenshots:** 360 and 1280 px, light and dark, taken in the session against a local dev server and sent to the owner in the conversation; described in the PR body, not committed (as in earlier UI PRs).
- **Review:** `qa` passed with notes at `34e622c6` (menu slide and touch target fixed in `012d543d`) and again at `a1e3bd04` (low findings fixed in `bb9258e4`); details in the PR body.
- **Follow-ups:** RS-136 removes the unused `contextLine` prop in `shell_header.tsx` and the 3 px line text in the design system (English and PDF source). RS-137 covers the English toast "Unauthorized access" seen once on the sign-in page.

