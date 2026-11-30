# UX-05 — Advanced data table

- **Phase:** R (UI overhaul, D-501)
- **Status:** in-progress
- **Owner:** ux/ux-05-data-table
- **Depends on:** UX-02 (done)
- **Can run in parallel with:** UX-12b, UX-12c, RS-37, RS-38, RS-39

## Goal

The shared table of `docs/final/interaction-patterns.md` on TanStack Table + Virtual, replacing `inertia/components/patterns/data_table.tsx` and moving its current users over.

## Read first

- `docs/drafts/ui-overhaul-plan.md` § UX-05 and "Acceptance for every task"
- `docs/final/interaction-patterns.md` (data table, bulk actions, saved views, in-place editing), `docs/final/design-system.md`
- Skills `sigrak-ui`, `sigrak-feedback`, `sigrak-web` (permissions, ownership)
- Studio sources named in the plan under `vendor/shadcnstudio/`

## Output

- `inertia/components/data_table/` (or the path the plan names): filters and chips, multi-sort, multi-select with the glass bulk bar, column visibility/order/resize/pinning, density, expansion and grouping, in-place cell editing, phone cards, URL state, virtualisation.
- Saved views per user: `table_views` migration (forward-only, RLS where tenant data), model, policy, routes, tests.
- Export: hidden until the export job pipeline exists (plan note).
- Current users of the old `data_table.tsx` moved over; old file removed.
- Packages pinned exactly (`@tanstack/react-table`, `@tanstack/react-virtual` if not present, `@dnd-kit/*` from the plan), listed in `THIRD_PARTY_NOTICES.md`.
- Copy in `resources/lang/id`; `docs/final/interaction-patterns.md`/`design-system.md` "Built components" updated if the API differs, with the matching lines in `docs/pdf/src/` and rebuilt PDFs.
- Screenshots `docs/screenshots/ux05/` (360/1280/1440, light/dark, README).

## Done when

- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm format:check`, full `node ace test`, `node ace build` pass
- [ ] Acceptance list 1–9 of the plan covered in the Result (keyboard walk, reduced motion, refusing server for in-place edits and bulk actions)

## Result

(filled by the agent)
