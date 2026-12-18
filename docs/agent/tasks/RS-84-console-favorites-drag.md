# RS-84 — Console follow-ups: drag and drop for Favorit, no context line

- **Phase:** R (side task, before R5, D-566)
- **Status:** in-progress
- **Tier:** medium (D-542): sidebar UI on the existing favourites save (`PUT /akun/favorit-konsol`); no new write path, no permission change.
- **Owner:** igi/charming-volta-unizjo
- **Agents and skills:** orchestrator (main session); `frontend` (sidebar, layout, translations, tests) with `sigrak-ui` and `sigrak-feedback`; `qa` for the review (`sigrak-review`)
- **Approver:** owner (UI/UX, D-541); developer for the code
- **Approving PR:** this task's PR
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

- [ ] The Favorit group in the expanded sidebar is a sortable list on the `@dnd-kit` packages already installed (no new dependency); a drag handle shows on hover and focus; reduced motion is respected; screen-reader instructions and announcements in Indonesian come from `console.json`.
- [ ] A drop saves the new order through the same optimistic flow as Naikkan/Turunkan; a failed save puts the list back and says so in the Favorit group.
- [ ] Naikkan, Turunkan and Lepas dari favorit stay in the item menu; the icon rail and the phone sheet keep the menu actions only where drag does not fit.
- [ ] No coloured line under the console top bar; the picker button keeps its colour, icon and level word.
- [ ] Tests for the reorder and the failed-save rollback; lint, typecheck, tests and build pass.
- [ ] Screenshots at 360 and 1280 px, light and dark, in the PR; `qa` review in the PR body.

## Result

Filled in on finish.
