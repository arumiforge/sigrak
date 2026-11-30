# UX-03 — App shell redesign

- **Phase:** R (UI overhaul, D-501)
- **Status:** review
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

- [x] Shell on app. and admin. as above, phone and laptop, light and dark, reduced motion
- [x] Sidebar collapse stored per person; notification bell with unread Kabar and help replies
- [x] Palette mount point documented for UX-04
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm format:check`, full tests, build pass; screenshots in `docs/screenshots/ux03/`

## Result

Done 2026-11-30, waiting for the owner's review (PR into `main`). Owner choices: D-505.

- **Shell parts** (`inertia/components/shell/`): `sidebar.tsx` (`ShellSidebar`, `useSidebarCollapse`), `shell_parts.tsx` (`SkipLink`, `BrandMark`, `Wordmark`, `SidebarNav` with a sliding active highlight and tooltips in the icon rail), `shell_header.tsx` (sticky glass header, breadcrumb from 1024 px), `shell_state.tsx` (page title for the breadcrumb, set by `PageHeader`), `notification_bell.tsx`, `palette_slot.tsx`, `account_menu.tsx` (gradient-initial avatar, name and role in the menu head; the help dot moved into the bell), `bottom_nav.tsx` (pill slides between slots).
- **Layouts:** `app_layout.tsx` and `console_layout.tsx` share the structure; content up to `max-w-7xl`. The console sidebar is dark in both themes (`.sidebar-console` in `tokens.css`) with a "Konsol tim" tag; its phone menu sheet is dark too.
- **Breadcrumb:** `crumbsFor` in `inertia/lib/navigation.ts` (section › menu item › page title), unit-tested in `tests/unit/shell_navigation.spec.ts`.
- **Page header:** `PageHeader` gains `eyebrow` and `eyebrowIcon`, and registers its title for the breadcrumb. Pages do not set eyebrows yet (area tasks UX-08…UX-11).
- **Sidebar collapse (D-505):** `user_settings.sidebar_collapsed` (migration `1764900000002`), `display.sidebarCollapsed` shared prop, `POST /akun/tampilan/sidebar` on app. and admin.; button at the sidebar foot and `Mod+B` (ignored in text fields), optimistic with a revert on a failed save.
- **Notifications (D-505):** `GET /notifikasi/ringkasan` on app. (`app/accounts/notification_summary.ts`): up to 5 unread Kabar and 5 help requests with unread replies, counts equal to `kabarUnread`/`helpUnread`, `Cache-Control: no-store`. The bell (badge = sum, number in the accessible name) opens a glass popover on laptops and a bottom sheet on phones, fetched on each open, with skeleton, error with "Coba lagi", and empty states.
- **Palette mount point for UX-04:** `inertia/components/shell/palette_slot.tsx`. The header renders `<PaletteTrigger />` and each layout renders `<PaletteMount />` (now `null`). UX-04 replaces `PaletteMount`'s body with the cmdk dialog, which calls `registerPalette()` on mount (returns the unregister function) and listens for the `sigrak:open-palette` window event (`PALETTE_OPEN_EVENT`, sent by `openPalette()`). The trigger stays hidden until a palette registers, so no dead button ships. `Mod+K` / `/` and moving `Mod+B` into `inertia/lib/shortcuts.ts` belong to UX-04.
- **Copy:** `nav.sidebar.*`, `nav.palette.*`, `nav.notifications.*`, `nav.console.badge` in `resources/lang/id/nav.json`.
- **Docs:** `design-system.md` "Layouts › App shell"; its Indonesian translation in `docs/pdf/src/` (including the untranslated UX-02/UX-12 passages) and the PDF rebuilt; `THIRD_PARTY_NOTICES.md` lists the studio blocks.
- **Keyboard walk (laptop, teacher):** skip link → brand → menu items → collapse button → bell → role switch → account menu → page; focus ring visible on each; Enter opens the bell panel, `Esc` closes it and focus returns to the bell; `Mod+B` toggles the rail.
- **Checks:** `pnpm lint`, `pnpm typecheck`, `pnpm exec prettier --check .`, `node ace test` (777 passed, own database `sigrak_test_ux03`), `node ace build` pass.
- **Reduced motion:** the active highlight, bottom-nav pill and column width jump instead of moving; the bell list shows at once.
