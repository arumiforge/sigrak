# UX-04 — Command palette and shortcuts

- **Status:** done (PR #61, merged 2026-11-30)
- **Owner:** `ux/ux-04-command-palette`
- **Depends on:** UX-01 (motion, `user_settings.keyboard_shortcuts`), UX-02 (base components incl. `kbd`); mounts in the shell that UX-03 rewrites (runs at the same time)
- **Decision:** D-506 (D-505 went to UX-03, merged first)
- **Plan:** [`ui-overhaul-plan.md` § UX-04](../../drafts/ui-overhaul-plan.md#ux-04--command-palette-and-shortcuts) · behaviour: [`interaction-patterns.md`](../../final/interaction-patterns.md#command-palette)

## Goal

The command palette (`Mod+K`) and the keyboard shortcuts of `interaction-patterns.md` on app. and admin., built as self-contained pieces so UX-03 can move the trigger and the mount into its new header.

## Scope

1. **Packages:** `cmdk` 1.1.1, `@tanstack/react-query` 5.108.4, pinned, in `THIRD_PARTY_NOTICES.md`.
2. **Server search** `GET /cari?q=` on app. and admin.: JSON, permission-scoped on the server, tenant transaction on app., a staff ability per source on admin., at most 5 results per group, rate-limited per account, `no-store`.
   - app.: Kelas and Guru (operator), Kalender entries of the school (members of a school), Kabar the user may read.
   - admin.: Sekolah (`schools.view`), Pengguna (`users.view`), Staf (`staff.view`), Permintaan bantuan (`help_requests.view`).
   - Indonesian synonyms and old terms on the client for pages and commands (`palette.json` keywords).
3. **Recent items** (Terakhir dibuka, D-506): every page and record a person opens (palette or normal navigation), the last 8 per person (per school on app.), table `recent_items`; `GET /terakhir-dibuka`, `POST /terakhir-dibuka`, `POST /terakhir-dibuka/hapus`.
4. **Palette UI:** studio `command` on cmdk; dialog at the top third (glass, elevation 5) on laptops, full-height Vaul sheet on phones; groups Pergi ke, Buat, Cari, Terakhir dibuka, Bantuan, Perintah halaman; empty and no-result states; icon boxes and shortcut hints.
5. **`inertia/lib/shortcuts.ts`:** one registry (global and page shortcuts, `G` sequences, clash check in development), the `?` sheet, `/` (page search) and `C` (page create) hooks, single-key shortcuts off with the *Pintasan keyboard* switch, never in text fields or IME.
6. **Akun > Tampilan:** the *Pintasan keyboard* switch row with the list.
7. **Shell:** mounted through UX-03's palette slot; no layout or header changes.

Out of scope: Panduan articles and "Tanya asisten" (their slices; hook points ready, D-506), `Mod+Enter` side sheets (no target supports them yet), data-table keys (UX-05), autosave `Mod+S` (UX-06).

## Result

Done 2026-11-30 on `ux/ux-04-command-palette`; owner answers recorded as D-506.

**Built**

- **Server** (`app/palette/`, `start/routes/palette.ts`): `GET /cari` on app. and admin. returns JSON, no-store, at most 5 per group, 120 requests a minute per account (JSON 429; CSRF failures on fetch get JSON 419). app.: Kelas and Guru (operator), Kalender entries of the current academic year (members of a school; link `/kalender?tahun=…`, the page has no month parameter yet), Kabar the user may read (`/kabar/<slug>`), all in the school's tenant transaction. admin.: Sekolah, Pengguna, Staf, Permintaan bantuan, each with its view ability and the console's own scope helpers, read-only.
- **Recent items:** `recent_items` with RLS (own rows of the request's school only), last 8 per person (per school on app.); `GET/POST /terakhir-dibuka`, `POST /terakhir-dibuka/hapus`; token-bearing guest paths are never stored. The client records every page visit after its title is set (D-506).
- **Palette** (`inertia/components/command/`, `ui/command.tsx` on cmdk): dialog in the top third on laptops, full-height Vaul sheet on phones; groups Terakhir dibuka, Perintah halaman (`usePageCommands`), Pergi ke (with synonyms and old terms as search keywords only, `G` hints), Buat (`actions.ts`, by role and ability; `?aksi=buat` opens the page's create control), Cari (TanStack Query, 150 ms debounce), Bantuan (Minta bantuan with the query as `pesan`, Pintasan keyboard; `helpSources` is the hook point for Panduan and Tanya asisten).
- **Shortcuts** (`inertia/lib/shortcuts.ts`, `nav_shortcuts.ts`, `shortcut_root.tsx`, `shortcut_sheet.tsx`): one registry, `Mod+K`, `?`, `/` (`[data-page-search]`), `C` (`[data-page-create]`), `G` sequences per role/ability (app. never H, D, B, A, K), typing-target and IME guards, forbidden keys refused, clash check in development; single-key shortcuts off with the switch.
- **Akun > Tampilan:** the *Pintasan keyboard* switch saves at once (`keyboard_shortcuts`), with "Lihat daftar pintasan".

**Mount (in UX-03's shell).** UX-03 merged first with a slot for the palette (`inertia/components/shell/palette_slot.tsx`): its header `PaletteTrigger` shows once a palette registers and opens it with the `sigrak:open-palette` window event, and the layouts render `<PaletteMount />` once. UX-04 fills that slot: `PaletteMount` renders `CommandCenter` (`inertia/components/command/command_center.tsx`) with the menu the person sees (`appNavFor(role)` / `consoleNav(staffAbilities)`), and `CommandCenter` calls `registerPalette()` and answers the open event. `CommandCenter` brings its own QueryClient and mounts the palette, the `?` sheet, the global shortcut listener and the recent-visit tracker. No layout or header file changed in UX-04. Code that should open a layer calls `openPalette()` / `openShortcutSheet()` from `~/lib/command_ui` (the shell's `openPalette()` in `palette_slot.tsx` ends up there too).

**Checks**

- `pnpm lint`, `pnpm typecheck`, `pnpm format:check`, `node ace build` pass; full suite passes on its own database `sigrak_test_ux04`: 823 tests before and after the walk fixes, 838 after merging `main` (UX-03); new tests in `tests/functional/palette/` (22), `tests/unit/shortcuts.spec.ts` (26), `tests/unit/palette.spec.ts` (13).
- Screenshots and reduced-motion pass: `docs/screenshots/ux04/` (360 and 1280 px, light and dark, app. and admin.); no horizontal scroll at 360 px.
- Keyboard walk (1280 px, operator, scripted in Playwright): `Ctrl+K` and the trigger open the palette with focus in the field; arrows move, Enter on "kelas" opens Kelas and closes the palette; Esc closes and focus returns to the trigger; `G` then `L` opens Kalender; `?` outside fields opens the sheet (`role="dialog"`), Esc closes; typing `g l` in a field only types; `C` on Kelas focuses the class-name field; `/kalender?aksi=buat` focuses the event title. The walk found two bugs, both fixed: the palette sent focus to `body` on Esc (now returns to whatever opened it, `takeOpener()` in `command_ui.ts`), and `ResponsiveDialog` passed `role={undefined}`, which dropped Radix's `role="dialog"` from every responsive dialog in the app (now defaults to `dialog`). After merging UX-03 the walk was repeated on the new shell (same results), and a phone check found the sheet focused its first control instead of the search field; it now focuses the field when it opens.
- PDFs rebuilt: `data-model`, `design-system`, `interaction-patterns`.

**Open**

- The Kalender page has no month/date parameter, so a calendar result opens the year, not the entry's month (`app/palette/app_search.ts` adds it in one line once the page reads one).
- No page registers Perintah halaman or page shortcuts yet; `Mod+Enter` side sheets wait for targets that support them.
- The `C` key is not shown as a `kbd` hint next to create buttons yet (UX-03/UX-10 page headers).
