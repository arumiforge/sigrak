# Interaction Patterns

- **Status:** final (owner's direction D-501, 2026-11-30)
- **Task:** RS-34
- **Last updated:** 2026-12-13 (RS-72: console palette sources and navigation, D-565, D-569); 2026-11-30 (UX-05: data table built, "Built (UX-05)" under Data tables); 2026-11-30 (UX-04: palette and shortcuts built, D-506); 2026-11-30 (*Pintasan keyboard* switch, tooltips and popovers, charts, D-503)
- **Related:** [`design-system.md`](design-system.md) (look, motion, tokens), [`docs/fondasi/feedback.md`](../fondasi/feedback.md) (feedback tiers), [`docs/fondasi/ui.md`](../fondasi/ui.md), skills `sigrak-ui` and `sigrak-feedback`

## Purpose

D-501 makes command palettes, keyboard shortcuts, optimistic UI, autosave with undo, advanced data tables, drag and drop and in-place editing standard in SIGRAK. This document defines each pattern once, so every screen behaves the same and each pattern is built as one shared component.

It is a separate document, not a section of `design-system.md`, because it is a behaviour contract rather than a look: it covers state, server responses, versions and keyboard handling that backend and frontend both build against, and each section maps to one shared component in the [overhaul plan](../drafts/ui-overhaul-plan.md). `design-system.md` stays the reference for how things look and move.

## Libraries

| Need | Library | State |
|---|---|---|
| Animation | `motion` (Motion for React) | To add (used by 500+ studio files) |
| Command palette | `cmdk` | Installed (studio `command` component, UX-04) |
| Drag and drop | `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`, `@dnd-kit/modifiers` | Installed (column order in the data table, UX-05; used by studio `sortable`, `kanban`, `datatable-drag-and-drop`, `event-calendar`, `gantt-chart`) |
| Tables | `@tanstack/react-table`, `@tanstack/react-virtual` | Installed (`inertia/components/data_table/`, UX-05) |
| Sheets and dialogs | Radix (`radix-ui`), `vaul` | Installed |
| Toasts | `sonner` | Installed |
| Charts | `recharts` through the shadcn Chart component; `echarts` only for heavy charts, lazy-loaded ([design system](design-system.md#charts)) | To add (D-503) |
| Search results in the palette | TanStack Query (allowed for search and chatbot only, D-390) | Installed (UX-04) |

New packages are pinned exactly, wait one day after release (D-422), and are listed in `THIRD_PARTY_NOTICES.md`. All of the above are MIT.

## Command palette

Opened with `Mod+K` anywhere in the app and the console (and the search button in the header on phones). On admin. the Cari group searches Sekolah (name, NPSN), Pengguna, Staf and Permintaan bantuan, later also Wilayah and Usulan perubahan, each only with the staff member's view ability (D-506, D-565). Built on `cmdk` from the studio `command` component, shown at elevation 5 with the glass overlay; on phones a full-height Vaul sheet.

| Group | What it finds | Source |
|---|---|---|
| Pergi ke | Every page the role may open (menus, settings, portal pages); on admin. also "Semua layanan" | Navigation config (`inertia/lib/navigation.ts`), filtered by the role |
| Buat | Create actions: Buat RPM, Buat LKPD, Tambah murid, Tambah acara, … | Action registry, filtered by permission and plan (D-500) |
| Cari | Pupils, classes, documents, staff, Kabar, calendar entries | Server search endpoint, scoped by tenant and permission; debounced 150 ms |
| Terakhir dibuka | The last 8 records and pages this user opened, from the palette or normal navigation (D-506) | Stored per user on the server (`recent_items`, per school on app.); the user can clear it |
| Bantuan | Minta bantuan and Pintasan keyboard; Panduan articles and "Tanya asisten" (hands the query to the chatbot, D-393) join when those features exist (D-506) | Help index |
| Pengaturan (admin.) | Settings by label, key, synonym or group: "masa uji coba" opens that setting in the editor, field highlighted, in the current context; the row shows its group and where the value comes from ("Ikut Nasional") (D-565) | Configuration registry, filtered by the staff member's powers and scope |
| Tindakan (admin.) | Actions the staff member holds: Matikan fitur…, Ganti konteks…, Buat paket pengaturan, Buka Persetujuan (D-565) | Action registry, filtered by powers and scope |
| Perintah halaman | Actions of the current page (Ekspor, Pilih semua, Ubah tampilan) | Registered by the page while it is open |

- Results show only what the user may already see; the server does the check, never the client. A setting or action outside the staff member's powers is never listed.
- An action never applies a change from the palette: it opens the same Ringkasan perubahan as the page (D-560).
- Matching is forgiving: Indonesian synonyms and old terms find the new name ("absensi" finds Kehadiran, "modul ajar" finds RPM), without showing banned words as results.
- Each result shows its icon box, its group and its shortcut (if any). Enter opens; `Mod+Enter` opens in a side sheet where the target supports it.
- An empty query shows Terakhir dibuka and the page's own commands; no results shows "Tidak ada hasil untuk …" and a link to search Panduan.

## Console navigation (admin.)

The staff console adds four ways to find a place and to see where you are (D-565, D-569, [admin-panel.md §2, §3, §5](../drafts/admin-panel.md#2-console-shell)):

- **"Semua layanan":** a button at the top of the sidebar and a palette command. It opens a wide panel (desktop) or a full-height sheet (phone) with the search field focused, then every service the staff member may open in group columns, each with its icon box, name and one-line description. The search also matches the palette keywords. `Esc` closes.
- **Favourites:** a star on each service in "Semua layanan" ("Sematkan ke favorit" / "Lepas dari favorit"). Pinned services show under "Favorit" in the sidebar, in the order the person drags them; with the keyboard, "Naikkan" and "Turunkan" in the item's menu. Stored per person in `user_settings` (D-569). Empty: "Sematkan layanan yang sering Anda buka dari Semua layanan."
- **Breadcrumbs:** group › service › record › tab under the top bar; on phones only the parent link ("‹ Sakelar fitur").
- **Context picker:** in the top bar, always showing the active context (the national level, a region or a school) with icon, colour marker and full name ([design system](design-system.md#category-hues)). Every page follows it; a page without levels shows "Sama untuk semua konteks". The context is part of the URL (`?konteks=wilayah-3319`, `?konteks=sekolah-…`), so links and the back button keep it, and the last one is remembered per person (D-569). Changing context with unsaved edits asks first.

## Keyboard shortcuts

`Mod` is `Ctrl` on Windows, Linux and ChromeOS and `⌘` on macOS and iPadOS; hints show the right key through the `kbd` component.

| Shortcut | Action | Where |
|---|---|---|
| `Mod+K` | Command palette | Everywhere |
| `?` | Shortcut sheet for this page | Everywhere |
| `G` then `H` / `D` / `B` / `A` / `K` | Hari Ini / Di Kelas / Buat / Asesmen / Kelas Saya (portal and console sequences listed in the sheet). Until those menus exist (R5), `G` then a letter opens today's menus per role or ability; H, D, B, A, K stay reserved on app. (D-506, letters in `inertia/lib/nav_shortcuts.ts`) | Everywhere |
| `/` | Focus the page's search or filter field | Pages with a list |
| `C` | The page's main create action | Pages with one |
| `Mod+S` | Save now (forms with autosave flush at once; stops the browser's save dialog) | Forms and editors |
| `Mod+Enter` | Send the form or the chat message | Forms, chat |
| `Mod+Z` / `Mod+Shift+Z` | Undo / redo in editors; outside text fields, `Mod+Z` runs the visible "Urungkan" | Editors, after an undoable action |
| `Esc` | Close the top layer (menu, sheet, dialog, palette) or cancel an edit | Everywhere |
| `J` / `K` or `↓` / `↑` | Move the row focus | Data tables, lists |
| `X` | Select or unselect the focused row; `Shift+X` or Shift+click selects a range | Data tables |
| `Mod+A` | Select all rows on the page (when the table has focus) | Data tables |
| `Enter` / `F2` | Open the row / edit the focused cell | Data tables |
| `Delete` | Archive or remove the selected rows (with undo, or the tier 4 dialog when it cannot be undone) | Data tables, kanban |

Rules:

- Single-key shortcuts never fire while focus is in a text field, a `contenteditable` or during IME composition.
- **The *Pintasan keyboard* switch** in Akun > Tampilan (on by default, D-503) turns every single-key shortcut off (WCAG 2.1.4); `Mod` shortcuts and `Esc` keep working. The switch's row shows the full shortcut list, the same sheet that `?` opens anywhere; with the switch off, the sheet still opens from the help menu and the command palette ("Pintasan keyboard") ([design system](design-system.md#user-switches)).
- Never take keys the browser, the operating system or screen readers need (`Mod+T/W/N/L/R/D/F/P`, `Alt+letter`, `F6`, `Tab`). `Mod+P` stays the browser's print.
- Every shortcut has a visible control that does the same; tooltips name the shortcut as `kbd`, but never as the only place it is listed ([tooltip rules](design-system.md#tooltips-popovers-and-hover-cards)).
- Shortcuts are declared in one registry (`inertia/lib/shortcuts.ts`, built with the palette), which also feeds the `?` sheet and checks for clashes in development.

## Optimistic updates

With Inertia's optimistic visits (`optimistic` on `router` visits; SIGRAK's helper `postWithUndo` in `inertia/components/patterns/undo.ts`), the page shows the result at once and the server confirms afterwards.

**Allowed** when the server's answer is predictable and the change is reversible: toggles and switches, kehadiran marks, status changes, renames and simple field edits, reorder and move, archive and restore, mark as read, add to or remove from a list, drag and drop drops.

**Not allowed** (wait for the server, show progress): anything irreversible or destructive (permanent delete, publishing results, sending to parents or all staff), payments and plan changes, AI generation, anything with effects outside SIGRAK (email, WhatsApp, exports), actions whose result the server computes (scores, rankings, conflict checks across schools), and sign-in and security settings.

**Rollback:** when the server refuses, Inertia restores the previous props; the item shows the reason and "Coba lagi" in place, or a toast when it is out of view ([feedback mapping](../fondasi/feedback.md#sigrak-optimistic-changes-autosave-and-undo-d-501)). The user's input is kept.

**Order:** writes to the same record run one at a time in order; a newer edit of the same field replaces a queued one.

**Conflicts:** every record that can be edited by more than one person carries a version (`updated_at` or a version number) that the client sends back. On a mismatch the server answers 409 with the current record; the client reloads just that record (partial reload) and shows a banner on it: "Data ini baru saja diubah oleh {nama}." with "Lihat perubahan". Single fields that only one person owns may use last-write-wins.

## Autosave, drafts and undo

**Where:** editors and long forms (RPM and LKPD sections, Bank Soal items, jurnal, catatan, letters, long settings forms, wizards). Short forms and high-risk settings (security, roles, payments, plan) keep an explicit save button.

- **When:** 1 s after the last change, on blur, on `Mod+S`, when the tab is hidden, and before an Inertia visit leaves the page.
- **Where to:** a server draft (a draft state of the record or a draft row, per feature) plus a local copy on the device (IndexedDB, per user and record) so nothing is lost offline. Sensitive fields (passwords, NIK, KK) never go into the local copy ([web-baseline.md](../fondasi/web-baseline.md) §10).
- **Validation:** a draft saves even when incomplete; full validation runs on "Kirim", "Sahkan" or "Terbitkan".
- **Status** in the editor header, tier 0 with `aria-live="polite"`: "Menyimpan…", "Tersimpan 07.30", "Belum tersimpan — koneksi terputus. Perubahan tersimpan di perangkat ini." Never a toast per save.
- **Restore:** opening a record with a newer local copy than the server draft offers "Pulihkan perubahan dari perangkat ini?" with both choices.
- **Undo:** inside an editor, `Mod+Z` and `Mod+Shift+Z` walk an in-memory history for the session; across sessions, Riwayat lists saved versions with compare and restore. For actions (archive, move, bulk changes), the tier 2 toast with "Urungkan" (at least 10 s), `Mod+Z` while it is visible, and Riwayat or Sampah afterwards. The server keeps such actions undoable (soft delete or delayed commit).

## Data tables

One shared component, `DataTable` in `inertia/components/data_table/` (TanStack Table + Virtual; it replaced `inertia/components/patterns/data_table.tsx` in UX-05), started from the studio `datatable-*` blocks.

| Feature | Behaviour |
|---|---|
| Data source | Client-side up to about 5,000 rows; above that server-side paging, sorting and filtering through Inertia partial reloads. Table state (filters, sort, page, view) lives in the URL query, so a link reproduces the view |
| Search and filters | A search field (`/` focuses it) and column filters by type: text, single and multi select, date range, number range, yes/no. Active filters show as removable chips with "Hapus semua filter" |
| Sorting | Click a header to sort; Shift+click adds a second sort; `aria-sort` on headers |
| Multi-select | A checkbox column, Shift range, "Pilih semua di halaman ini", then "Pilih semua 1.234 murid" for every matching row. The selection count is announced |
| Bulk actions | A glass bar (elevation 3) at the bottom with the count and actions; reversible actions run optimistically with one undo toast; irreversible ones open the tier 4 dialog naming the count |
| Saved views | Per user and table: name, filters, sort, columns, order, density; one default view; stored on the server (a `table_views` table, added by the table task). Built-in views per table ("Semua", "Perlu tindak lanjut") |
| Columns | Show or hide, reorder by drag (dnd-kit) or "Geser ke kiri/kanan", resize, pin the first column; saved in the view |
| Density | Lapang, Sedang, Rapat (row heights 56 / 44 / 36 px); Rapat only with a mouse or trackpad, touch keeps 44 px |
| Export | "Ekspor" sends the current filters and visible columns to an export job on `worker-exports` (Excel or CSV with Indonesian headings, D-150; PDF with Typst, D-450) and ends with a toast and a Kabar entry; never a client-side spreadsheet library |
| Row actions | A menu at the row end and a context menu (right click); in-place editing per column (below) |
| Expanding and grouping | Rows may expand into detail (layout animation) and group by a column with counts, from the studio `datatable-expansion` and `datatable-grouping` blocks |
| States | Skeleton rows while loading, an empty state that tells what to do, "Tidak ada yang cocok dengan filter ini" with "Hapus filter", an error with retry |
| Phones | A card list below 640 px (as today), filters and view choice in a bottom sheet, multi-select from a "Pilih" button |
| Performance | Rows virtualised above 60; sorting and filtering of 5,000 rows stays within the INP target on the reference laptop |
| Accessibility | A real `<table>` with headers; `role="grid"` only once cell-by-cell keyboard moves exist; `aria-rowcount` and `aria-rowindex` with virtualisation |

**Built (UX-05).** `DataTable` takes `rows`, `columns`, `getRowId` and `caption` as before; a column adds `value` (sort, search, filter), `filter` (`text`, `select`, `multi`, `date`, `number`, `boolean`, with `options`), `filterValue` (several values, such as roles), `hidden`, `hideable`, `size`. An `id` (the table key, `console_staff`) turns on the toolbar, the URL state and saved views; `builtInViews` adds views after "Semua"; `bulkActions` adds the selection column and the glass bar (`optimistic: 'hide'` with `undo`, or `confirm` for the tier 4 dialog; `run` returns a promise, `postAsPromise` wraps an Inertia POST); `rowMenu` adds the row menu and the right-click menu; `renderExpanded` adds expandable rows; `loading` and `error` show the skeleton and the retry state. The URL keys are `cari`, `urut` (`nama,-status`), `filter` (JSON), `kolom` (visible columns in order, only when changed), `kerapatan` (`lapang`, `sedang`, `rapat`) and `tampilan` (the view), with `urlPrefix` when two tables share a page. Saved views live in `table_views` (per person and table, per school on app., row-level security as `recent_items`) behind `GET/POST /tampilan-tabel`, `POST /tampilan-tabel/{id}` and `POST /tampilan-tabel/{id}/hapus`. Row keys (`J`/`K`, arrows, `X`, `Shift+X`, `Mod+A`, `Enter`, `Delete`, `Esc` clears the selection) work while a row has focus and are listed in the `?` sheet while a table is on the page. Not built yet: server-side paging for tables above about 5,000 rows (paged pages keep their own filters and pages), grouping, in-place cell editing (no page has a field that needs it yet) and "Ekspor" (hidden until the export job pipeline exists).

## Drag and drop

`@dnd-kit` (the library the studio `sortable`, `kanban`, `datatable-drag-and-drop`, `event-calendar` and `gantt-chart` files use). File drops onto upload zones use the browser's own drop events.

**Uses:** the timetable editor (lessons between slots), kanban boards (Pusat Tindak Lanjut, help requests, planning), reordering (RPM sections, questions in a set, menu items, table columns), calendar entries between days.

- **Keyboard:** the keyboard sensor: `Space` picks up, arrows move, `Space` drops, `Esc` cancels; announcements and instructions in Indonesian through dnd-kit's `announcements` and `screenReaderInstructions`.
- **A way without dragging** (WCAG 2.5.7): every draggable item also has "Pindahkan ke…" in its menu, and lists have up and down buttons.
- **Touch:** a 200 ms press with 5 px tolerance before a drag starts, so scrolling still works; auto-scroll near the edges.
- **Look:** the drag overlay at elevation 4 with a slight tilt, drop targets highlighted with border and text ("Lepas di sini"), not colour alone; the `snappy` spring on drop.
- **Rules:** an invalid drop (a clash in the timetable) snaps back and says why next to the target; a valid drop is optimistic with an undo toast; conflicts follow [Optimistic updates](#optimistic-updates).
- **Reduced motion:** no fly-back or tilt; the item appears in its new place.

## In-place editing

For single simple values: names, titles, numbers, dates, a status select, a short note. Longer text or fields that need context open a side sheet instead.

- The editable value shows a pencil icon and "Ubah" tooltip on hover and focus; on touch a tap opens the edit. Only fields the user may change show it.
- `Enter`, `F2` or a click starts editing; `Enter` saves, `Esc` cancels, `Tab` saves and moves to the next editable field, blur saves.
- Validation shows under the field at once; the save is optimistic with the tier 0 status "Tersimpan"; a refusal rolls back with the reason in place.

## Sheets, dialogs and pages

| Use | Laptop | Phone |
|---|---|---|
| Confirm an irreversible action (tier 4) | Centred dialog | Bottom sheet ([feedback.md](../fondasi/feedback.md)) |
| A short blocking task (one to three fields, a choice) | Centred dialog | Bottom sheet |
| Details or a quick edit while keeping the list in view | Side sheet on the right, 420–640 px, resizable | Bottom sheet, full height |
| Filters and view settings | Inline above the table; popover for one filter | Bottom sheet |
| Pickers, small menus, hover previews | Popover, dropdown, hover card ([rules](design-system.md#tooltips-popovers-and-hover-cards)) | Bottom sheet (popovers wider than about 320 px) or full-screen picker; hover cards open on tap |
| Long forms, multi-step flows, editors, anything that ends with a result | Full page with its own URL | Full page |
| Command palette | Dialog at the top third | Full-height sheet |

- A sheet that shows one record has a URL (`?murid=123`), so Back closes it and the link can be shared.
- At most one sheet and one dialog open at a time; a dialog may open over a sheet, never the other way.
- Focus moves into the layer and back to its trigger on close; `Esc` closes the top layer.

## Toasts and feedback

Toasts and other feedback follow [`feedback.md`](../fondasi/feedback.md) and the `sigrak-feedback` skill: one component per event, undo toasts ("Urungkan") for reversible actions, inline errors with a summary for forms, dialogs only for irreversible actions, banners for page states, result pages at the end of long flows. The mapping for optimistic changes, autosave, conflicts and undo is in its section "SIGRAK: optimistic changes, autosave and undo".
