# UX-05 — Advanced data table

- **Phase:** R (UI overhaul, D-501)
- **Status:** done (PR #69)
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

- [x] `pnpm lint`, `pnpm typecheck`, `pnpm format:check`, full `node ace test`, `node ace build` pass
- [x] Acceptance list 1–9 of the plan covered in the Result (keyboard walk, reduced motion, refusing server for in-place edits and bulk actions)

## Result

**Status: review** (branch `ux/ux-05-data-table`). Owner's answers of 2026-12-01 recorded as D-510 (Arsipkan with Urungkan on Acara and Cerita Sekolah, in-place editing waits for R5, phones pick saved views only); D-511 (reserved) is unused.

**Built**

- `inertia/components/data_table/` (replaces `inertia/components/patterns/data_table.tsx`, removed): `data_table.tsx` (TanStack Table 9 sorted row model + TanStack Virtual above 60 rows, real `<table>` with `aria-sort`, `aria-rowcount`/`aria-rowindex`, cards below 640 px), `toolbar.tsx` (search with `/`, Filter popover, Kolom, Kerapatan, Tampilan; on phones search plus an "Atur tabel" bottom sheet with views, sort and filters), `filters.tsx` (text, select, multi, date range in WIB, number range, yes/no; removable chips, "Hapus semua filter"), `column_settings.tsx` (show/hide, reorder by dnd-kit drag with keyboard sensor, 200 ms touch delay and Indonesian announcements, or "Geser ke kiri/kanan" buttons, pin up to 3 columns), resize handles (pointer, arrow keys, double click resets), density Lapang/Sedang/Rapat (Rapat stays 44 px on touch), `views_menu.tsx` + `use_table_state.ts` + `views_api.ts` (saved views, URL state), `bulk_bar.tsx` + `bulk.ts` + `visit.ts` (selection with Shift ranges, glass bar, optimistic hide with rollback, one toast, tier 4 confirm), row menu + right-click menu (`rowMenu`), expandable rows (`renderExpanded`), `loading`/`error` states, row keys (`table_shortcuts.ts`, listed in the `?` sheet).
- URL keys `cari`, `urut`, `filter`, `kolom`, `kerapatan`, `tampilan` (`urlPrefix` for two tables), written with `history.replaceState` (no request, no history spam). A view id alone opens the view; no keys opens the person's default view.
- Saved views: migration `1764930000001_create_table_views_table.ts` (forward-only; RLS: own user in the transaction's school, staff policies), model `TableView`, `app/table_views/` (service, `ownsView` policy, validators, view-state cleaner with an 8 KB cap, controller), routes `GET/POST /tampilan-tabel`, `POST /tampilan-tabel/{id}`, `POST /tampilan-tabel/{id}/hapus` on app. and admin., limit 60/min per account, 20 views per table, unique names (case-insensitive), one default.
- First real bulk action: "Hapus draf" on console Kabar (`POST /kabar/hapus-draf`, all or nothing, drafts only, area rules, logged per Kabar).
- **Arsip on Acara and Cerita Sekolah (D-510):** forward-only migration `1764960000001_add_archived_to_events_and_stories.ts` (`archived_at`, `archived_by_staff_id` FK SET NULL, CHECK, partial indexes for the public pages). Bulk **"Arsipkan"** (also `Delete`) hides the rows at once and shows one toast "{n} acara diarsipkan." with **"Urungkan"** (10 s); `POST /acara/arsipkan`, `/acara/pulihkan`, `/cerita-sekolah/arsipkan`, `/cerita-sekolah/pulihkan` (`setPostsArchived` in `app/publishing/posts.ts`: rows locked, all or nothing, status kept, `event.archived`/`story.restored`… logged per item). Refusals (already archived or restored, unknown id, limit) come back as an error on `ids`: the rows return with the reason in one toast. The redirect goes back to the page it came from (list or Arsip with the table's URL state, or the editor), never elsewhere. Tabs "Daftar" / "Arsip (n)" above the table; `/acara/arsip` and `/cerita-sekolah/arsip` list archived rows with "Diarsipkan {waktu} oleh {nama}" and bulk **"Pulihkan"** (undo archives again); an archived post's editor shows a banner with "Pulihkan" and its back link goes to the Arsip. Public list and detail pages and the console default lists exclude archived rows. Per-account limit for every console bulk action, 30 a minute (`app/publishing/bulk.ts`, also on "Hapus draf"), checked inside the action so a refusal reaches the table as a reason, not a flash. Copy in `publishing.json` (`archive.*`, `events.list.*`, `stories.list.*`, `*.form.archived_*`); icon `archive`.
- Pages: all 18 users moved; full toolbars (id, values, filters, views) on Staf (`console_staff`, built-in "Perlu tindak lanjut: 2FA wajib"), Kabar (`console_announcements`, "Draf", bulk delete), Acara, Cerita Sekolah, Guru (`school_teachers`), Jadwal (`school_timetable_classes`). Server-paged pages (Bantuan, Log aktivitas, Bank Masalah, Sesi bantuan) and small reference tables stay plain (sorting where a column has a value), since client search over one server page would mislead.
- Packages: `@dnd-kit/core` 6.3.1, `@dnd-kit/sortable` 10.0.0, `@dnd-kit/utilities` 3.2.2, `@dnd-kit/modifiers` 9.0.0 (exact, all published 2023–2024); TanStack Table/Virtual and dnd-kit and the studio `datatable-*` sources listed in `THIRD_PARTY_NOTICES.md`. Icons added: filter, sort, columns, density, pin, bookmark, edit.
- Docs: interaction-patterns.md "Built (UX-05)" and packages table, design-system.md "Built components" row, matching lines in `docs/pdf/src/` and rebuilt `interaction-patterns.pdf`, `design-system.pdf`.

**Acceptance (plan 1–9)**

1. Screenshots: `docs/screenshots/ux05/` (66 images, 360/1280/1440, light and dark, README), including the Arsip action, undo toast, Arsip view and editor banner (D-510).
2. Reduced motion: every shot taken with `prefers-reduced-motion: reduce`; chips, bulk bar, menus and sheets appear without movement, the drag overlay has no tilt (`motion-reduce:rotate-0`), the expand chevron does not animate; nothing is lost. Glass bar uses `glass-strong` with the tokens' reduced-transparency fallback.
3. Keyboard walk (Staf/Kabar, 1280): `Tab` to the search (`/` also focuses it) → Filter (Enter opens, Tab through checkboxes and radios, Esc closes back to the trigger) → Kolom (drag handle: Space picks up, arrows move, Space drops, Esc cancels, announced in Indonesian; arrow buttons and pin buttons reachable) → Kerapatan (menu radios) → Tampilan (menu; "Simpan sebagai tampilan baru" opens a dialog with focus in the name field, Esc closes) → header sort buttons (Enter sorts; Shift+click adds a second key) and resize separators (arrow keys) → the select-all checkbox → the rows (one tab stop; `J`/`K`/arrows/Home/End move, `X` selects, `Shift+X` selects a range, `Mod+A` selects all, `Enter` opens the row's link, `Delete` runs the bulk action flagged `deleteKey`, `Esc` clears the selection) → the bulk bar buttons. Focus is always visible (ring drawn on the row's cells), no trap; letter keys follow the *Pintasan keyboard* switch.
4. Contrast: `node scripts/design-tokens/contrast.mjs` passes (no token changes). Selected rows use `bg-accent` (opaque token, text unchanged); sticky cells stay opaque; the bar's text sits on `glass-strong`.
5. States: loading (skeleton rows, `loading` prop), empty (page's EmptyState), no match ("Tidak ada yang cocok dengan filter ini" + "Hapus filter", screenshots), error (`error` prop with "Coba lagi"), views failing to load ("Tampilan tersimpan belum bisa dimuat." + "Coba lagi" in the menu), success (bulk toast / server flash), no permission (pages keep their 403; bulk action hidden without `can.write`; the server refuses staff without the ability).
6. Feedback tiers: visible optimistic hide needs no toast; refusal brings rows back with one error toast (server reason, e.g. "Hanya draf yang bisa dihapus…") and keeps the selection (screenshot `kabar-bulk-refused`); irreversible bulk delete uses the tier 4 dialog naming the count (bottom sheet on phones); reversible actions get one "Urungkan" toast for 10 s; saving a view reports errors under the name field (409 name taken), deleting a view offers "Urungkan". Tested against a refusing server: `tests/unit/data_table.spec.ts` (runner rollback, network fallback) and `tests/functional/publishing/announcement_bulk.spec.ts` (all-or-nothing refusals), plus the browser run in the screenshots.
7. Performance: client logic on 5,000 rows (Node, shared 4 vCPU under load): search 4.6 ms median, three filters 2.2 ms, sort 4.1 ms, two-key sort 3.5 ms; rows virtualised above 60. Lighthouse/trace on the reference devices not run in this container (follow-up for the coordinator's device pass).
8. Copy in `resources/lang/id/table.json` (shared namespace `table`) plus page keys in `staff.json`, `publishing.json`, `timetable.json`; translation and EYD tests pass. Studio sources and packages in `THIRD_PARTY_NOTICES.md`.
9. `pnpm lint` pass, `pnpm typecheck` pass, `pnpm format:check` pass, full `node ace test` 863 passed / 0 failed (after D-510), `node ace build` pass.

**Tests added:** `tests/functional/table_views/table_views.spec.ts` (6: CRUD and default, cleaning and size cap, another person's and another school's view refused (404), RLS hides and refuses rows past the query filter, staff isolation, limit/CSRF/guest), `tests/functional/publishing/announcement_bulk.spec.ts` (3), `tests/functional/publishing/post_archive.spec.ts` (6: archive and restore with list, Arsip, public pages, editor and audit log; stories; all-or-nothing refusals with the reason; redirect back to the page it came from only; staff without the ability, guests and missing CSRF; per-account limit), `tests/unit/data_table.spec.ts` (10).

**Follow-ups (not built)**

- Server-side paging, sorting and filtering through Inertia partial reloads for tables above about 5,000 rows; then toolbars on the paged console pages (Bantuan, Log aktivitas, Bank Masalah, Sesi bantuan).
- Grouping by a column with counts (studio `datatable-grouping`).
- In-place cell editing (`Enter`/`F2`, optimistic save, refusal in place): built with the first R5 page that has single-value fields (grades, attendance), D-510.
- "Ekspor" (hidden until the export job pipeline on `worker-exports` exists).
- Toolbars on the remaining small console tables (IP allowlist, Akses awal, Forum, Kurikulum) when their pages are redesigned.
- Lighthouse and an interaction trace on the reference devices (`web-baseline.md` §6).
