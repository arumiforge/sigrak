# UX-05 screenshots (shared data table)

Taken with Playwright (preinstalled Chromium) on the development server after UX-05, signed in as the demo Owner on admin. (Staf, Kabar) and the demo operator of SD Negeri Contoh 1 on app. (Guru, Jadwal) (`node ace db:seed`). Device scale factor 2, light and dark from `prefers-color-scheme`, **reduced motion emulated for every shot** (the reduced-motion pass: chips, the bulk bar, menus and sheets appear without movement, nothing is missing; the column list and the bulk bar keep their final positions). Sample data is the invented demo data. File names: `<view>-<width>-<theme>.png`. Checked by script: no horizontal page scroll at any width (`scrollWidth` equals the viewport: 360, 1280, 1440).

| View | Shots |
|---|---|
| Console Staf with the toolbar (search, Filter, Kolom, Kerapatan, Tampilan), sortable headers, row count; cards on phones | [360 light](staff-360-light.png) · [360 dark](staff-360-dark.png) · [1280 light](staff-1280-light.png) · [1280 dark](staff-1280-dark.png) · [1440 light](staff-1440-light.png) · [1440 dark](staff-1440-dark.png) |
| Search, a 2FA filter and two sort keys (Nama, then Email with Shift+click): chips with "Hapus semua filter", "11 dari 12 baris", sort numbers in the headers; on phones from the "Atur tabel" sheet | [360 light](staff-filtered-360-light.png) · [360 dark](staff-filtered-360-dark.png) · [1280 light](staff-filtered-1280-light.png) · [1280 dark](staff-filtered-1280-dark.png) |
| Filter popover by column type (multi select Peran and 2FA, single select Status) | [1280 light](staff-filter-popover-1280-light.png) · [1280 dark](staff-filter-popover-1280-dark.png) |
| Kolom: show or hide, drag handle, "Sematkan di kiri" (Nama pinned), "Geser ke kiri/kanan" buttons; Email hidden in the table behind | [1280 light](staff-columns-1280-light.png) · [1280 dark](staff-columns-1280-dark.png) |
| Tampilan menu after choosing Rapat: built-in views ("Semua", "Perlu tindak lanjut: 2FA wajib"), saved views, "Ada perubahan" on the trigger | [1280 light](staff-views-1280-light.png) · [1280 dark](staff-views-1280-dark.png) |
| "Simpan sebagai tampilan baru" dialog (name with a hint, "Buka tampilan ini setiap kali tabel dibuka") | [1280 light](staff-save-view-1280-light.png) · [1280 dark](staff-save-view-1280-dark.png) |
| No match: "Tidak ada yang cocok dengan filter ini" with "Hapus filter" | [360 light](staff-no-match-360-light.png) · [360 dark](staff-no-match-360-dark.png) · [1280 light](staff-no-match-1280-light.png) · [1280 dark](staff-no-match-1280-dark.png) |
| Phone "Atur tabel" bottom sheet: view choice, sort, filters | [360 light](staff-settings-sheet-360-light.png) · [360 dark](staff-settings-sheet-360-dark.png) |
| Console Kabar, all rows selected: selection column with the header checkbox, glass bulk bar ("3 dipilih", "Hapus draf", "Batal pilih") | [1280 light](kabar-bulk-bar-1280-light.png) · [1280 dark](kabar-bulk-bar-1280-dark.png) |
| Tier 4 confirmation naming the count ("Hapus 3 draf Kabar?"); bottom sheet on phones after "Pilih" | [360 light](kabar-bulk-confirm-360-light.png) · [360 dark](kabar-bulk-confirm-360-dark.png) · [1280 light](kabar-bulk-confirm-1280-light.png) · [1280 dark](kabar-bulk-confirm-1280-dark.png) |
| Refusing server: two of the three are published, the server refuses the whole batch, the hidden rows come back, one toast says why, the selection stays | [1280 light](kabar-bulk-refused-1280-light.png) · [1280 dark](kabar-bulk-refused-1280-dark.png) |
| Phone selection: "Pilih" turns on checkboxes on the cards, the bar sits at the bottom | [360 light](kabar-phone-select-360-light.png) · [360 dark](kabar-phone-select-360-dark.png) |
| Row keys: focus on a row, `J`, `X`, `J`, `Shift+X` (range) | [1280 light](kabar-row-keys-1280-light.png) · [1280 dark](kabar-row-keys-1280-dark.png) |
| `?` sheet with the table's row keys under "Halaman ini" while a table is on the page | [1280 light](kabar-shortcut-sheet-1280-light.png) · [1280 dark](kabar-shortcut-sheet-1280-dark.png) |
| School app: Guru (search, date filter on Bergabung, saved views per person and school) | [360 light](teachers-360-light.png) · [360 dark](teachers-360-dark.png) · [1280 light](teachers-1280-light.png) · [1280 dark](teachers-1280-dark.png) |
| School app: Jadwal classes (status and warnings filters) | [360 light](timetable-360-light.png) · [360 dark](timetable-360-dark.png) · [1280 light](timetable-1280-light.png) · [1280 dark](timetable-1280-dark.png) |

46 images. Loading (skeleton rows), error (message with "Coba lagi") and no-permission states are props of the table (`loading`, `error`) and the pages' own 403; they are not shown here because no page defers its rows yet.
