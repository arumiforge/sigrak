# UX-03 — App shell redesign

- **Phase:** R (UI overhaul, D-501)
- **Status:** in-progress
- **Owner:** ux/ux-03-app-shell
- **Depends on:** UX-01, UX-02 (both merged)
- **Can run in parallel with:** UX-04 (palette mounts in the header slot left here), UX-05, UX-06, UX-07, UX-09

## Goal

A new shell for the school app (`app.`) and the staff console (`admin.`): collapsible sidebar with sections and Rounded Solid active icons, sticky glass header with breadcrumbs, the palette mount point, the notification bell and the account dropdown, a glass bottom navigation on phones, a page header with eyebrow and actions, shared-element page transitions. Owner choices: D-505.

## Read first

- `docs/drafts/ui-overhaul-plan.md` § UX-03
- `docs/final/design-system.md`, `docs/final/interaction-patterns.md` (command palette, shortcuts)
- `.claude/skills/sigrak-ui/SKILL.md`
- Studio: `vendor/shadcnstudio/ss-blocks/src/registry/radix/blocks/dashboard-and-application/{application-shell,dashboard-sidebar,dashboard-header,dashboard-dropdown}`

## Output

- `inertia/layouts/app_layout.tsx`, `inertia/layouts/console_layout.tsx`
- `inertia/components/shell/` (sidebar, header, breadcrumbs, notification bell, account menu, bottom nav, palette slot)
- `inertia/components/patterns/page_header.tsx` (eyebrow)
- `user_settings.sidebar_collapsed` (migration, display settings, route), notification summary endpoint on app.
- `resources/lang/id/nav.json` copy, tests, `docs/screenshots/ux03/`

## Not in scope

- The command palette and `inertia/lib/shortcuts.ts` (UX-04). UX-03 leaves `PaletteTrigger` in `inertia/components/shell/palette_slot.tsx` as the mount point.

## Done when

- [ ] Shell on app. and admin. as above, phone and laptop, light and dark, reduced motion
- [ ] Sidebar collapse stored per person; notification bell with unread Kabar and help replies
- [ ] Palette mount point documented for UX-04
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm format:check`, full tests, build pass; screenshots in `docs/screenshots/ux03/`

## Result

Filled in on finish.
