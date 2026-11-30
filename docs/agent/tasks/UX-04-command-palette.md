# UX-04 — Command palette and shortcuts

- **Status:** review
- **Owner:** `ux/ux-04-command-palette`
- **Depends on:** UX-01 (motion, `user_settings.keyboard_shortcuts`), UX-02 (base components incl. `kbd`); mounts in the shell that UX-03 rewrites (runs at the same time)
- **Plan:** [`ui-overhaul-plan.md` § UX-04](../../drafts/ui-overhaul-plan.md#ux-04--command-palette-and-shortcuts) · behaviour: [`interaction-patterns.md`](../../final/interaction-patterns.md#command-palette) · decision: D-505

## Goal

The command palette (`Mod+K`) and the keyboard shortcuts of `interaction-patterns.md` on app. and admin., built as self-contained pieces so UX-03 can move the trigger and the mount into its new header.

## Scope

1. **Packages:** `cmdk` 1.1.1, `@tanstack/react-query` 5.108.4, pinned, in `THIRD_PARTY_NOTICES.md`.
2. **Server search** `GET /cari?q=` on app. and admin.: JSON, permission-scoped on the server, tenant transaction on app., a staff ability per source on admin., at most 5 results per group, rate-limited per account, `no-store`.
   - app.: Kelas and Guru (operator), Kalender entries of the school (members of a school), Kabar the user may read.
   - admin.: Sekolah (`schools.view`), Pengguna (`users.view`), Staf (`staff.view`), Permintaan bantuan (`help_requests.view`).
   - Indonesian synonyms and old terms on the client for pages and commands (`palette.json` keywords).
3. **Recent items** (Terakhir dibuka, D-505): every page and record a person opens (palette or normal navigation), the last 8 per person (per school on app.), table `recent_items`; `GET /terakhir-dibuka`, `POST /terakhir-dibuka`, `POST /terakhir-dibuka/hapus`.
4. **Palette UI:** studio `command` on cmdk; dialog at the top third (glass, elevation 5) on laptops, full-height Vaul sheet on phones; groups Pergi ke, Buat, Cari, Terakhir dibuka, Bantuan, Perintah halaman; empty and no-result states; icon boxes and shortcut hints.
5. **`inertia/lib/shortcuts.ts`:** one registry (global and page shortcuts, `G` sequences, clash check in development), the `?` sheet, `/` (page search) and `C` (page create) hooks, single-key shortcuts off with the *Pintasan keyboard* switch, never in text fields or IME.
6. **Akun > Tampilan:** the *Pintasan keyboard* switch row with the list.
7. **Shell:** only a trigger button in the header and one mount in `app_layout.tsx` and `console_layout.tsx`.

Out of scope: Panduan articles and "Tanya asisten" (their slices; hook points ready, D-505), `Mod+Enter` side sheets (no target supports them yet), data-table keys (UX-05), autosave `Mod+S` (UX-06).

## Result

Done 2026-11-30 on `ux/ux-04-command-palette`; owner answers recorded as D-505.

**Built**

- **Server** (`app/palette/`, `start/routes/palette.ts`): `GET /cari` on app. and admin. returns JSON, no-store, at most 5 per group, 120 requests a minute per account (JSON 429; CSRF failures on fetch get JSON 419). app.: Kelas and Guru (operator), Kalender entries of the current academic year (members of a school; link `/kalender?tahun=…`, the page has no month parameter yet), Kabar the user may read (`/kabar/<slug>`), all in the school's tenant transaction. admin.: Sekolah, Pengguna, Staf, Permintaan bantuan, each with its view ability and the console's own scope helpers, read-only.
- **Recent items:** `recent_items` with RLS (own rows of the request's school only), last 8 per person (per school on app.); `GET/POST /terakhir-dibuka`, `POST /terakhir-dibuka/hapus`; token-bearing guest paths are never stored. The client records every page visit after its title is set (D-505).
- **Palette** (`inertia/components/command/`, `ui/command.tsx` on cmdk): dialog in the top third on laptops, full-height Vaul sheet on phones; groups Terakhir dibuka, Perintah halaman (`usePageCommands`), Pergi ke (with synonyms and old terms as search keywords only, `G` hints), Buat (`actions.ts`, by role and ability; `?aksi=buat` opens the page's create control), Cari (TanStack Query, 150 ms debounce), Bantuan (Minta bantuan with the query as `pesan`, Pintasan keyboard; `helpSources` is the hook point for Panduan and Tanya asisten).
- **Shortcuts** (`inertia/lib/shortcuts.ts`, `nav_shortcuts.ts`, `shortcut_root.tsx`, `shortcut_sheet.tsx`): one registry, `Mod+K`, `?`, `/` (`[data-page-search]`), `C` (`[data-page-create]`), `G` sequences per role/ability (app. never H, D, B, A, K), typing-target and IME guards, forbidden keys refused, clash check in development; single-key shortcuts off with the switch.
- **Akun > Tampilan:** the *Pintasan keyboard* switch saves at once (`keyboard_shortcuts`), with "Lihat daftar pintasan".

**How to mount (for UX-03).** Two pieces, both already used by `inertia/layouts/app_layout.tsx` and `console_layout.tsx`, marked with a `UX-04` comment:

1. `<PaletteTrigger />` from `~/components/command/palette_trigger` in the header (renders the laptop search field and the phone icon button itself; takes an optional `className` for the laptop button).
2. `<CommandCenter items={items} />` from `~/components/command/command_center` once per layout, where `items` is the role's `NavItem[]` (`appNavFor(role)` / `consoleNav(staffAbilities)`). It brings its own QueryClient and mounts the palette, the `?` sheet, the global shortcut listener and the recent-visit tracker. Render both only when `viewer` is set.

Anything else that should open the palette or the sheet calls `openPalette()` / `openShortcutSheet()` from `~/lib/command_ui`.

**Checks**

- `pnpm lint`, `pnpm typecheck`, `pnpm format:check`, `node ace build` pass; full suite 823 tests passed twice, the second time after the walk fixes (own database `sigrak_test_ux04`); new tests in `tests/functional/palette/` (22), `tests/unit/shortcuts.spec.ts` (26), `tests/unit/palette.spec.ts` (13).
- Screenshots and reduced-motion pass: `docs/screenshots/ux04/` (360 and 1280 px, light and dark, app. and admin.); no horizontal scroll at 360 px.
- Keyboard walk (1280 px, operator, scripted in Playwright): `Ctrl+K` and the trigger open the palette with focus in the field; arrows move, Enter on "kelas" opens Kelas and closes the palette; Esc closes and focus returns to the trigger; `G` then `L` opens Kalender; `?` outside fields opens the sheet (`role="dialog"`), Esc closes; typing `g l` in a field only types; `C` on Kelas focuses the class-name field; `/kalender?aksi=buat` focuses the event title. The walk found two bugs, both fixed: the palette sent focus to `body` on Esc (now returns to whatever opened it, `takeOpener()` in `command_ui.ts`), and `ResponsiveDialog` passed `role={undefined}`, which dropped Radix's `role="dialog"` from every responsive dialog in the app (now defaults to `dialog`).
- PDFs rebuilt: `data-model`, `design-system`, `interaction-patterns`.

**Open**

- The Kalender page has no month/date parameter, so a calendar result opens the year, not the entry's month (`app/palette/app_search.ts` adds it in one line once the page reads one).
- No page registers Perintah halaman or page shortcuts yet; `Mod+Enter` side sheets wait for targets that support them.
- The `C` key is not shown as a `kbd` hint next to create buttons yet (UX-03/UX-10 page headers).
- UX-03 moves the trigger into the new header; retake `docs/screenshots/ux04/` then.
