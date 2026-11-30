# UX-04 screenshots (command palette and shortcuts)

Taken with Playwright (preinstalled Chromium) on the development server after UX-04, signed in as the demo operator of SD Negeri Contoh 1 on app. and the demo Owner on admin. (`node ace db:seed`; twelve classes 1A…6B added by hand for the search shots). Device scale factor 1, light and dark from `prefers-color-scheme`, reduced motion emulated (every shot is a reduced-motion pass: the palette and sheet appear without movement and nothing is missing). Before the shots the operator opened Kelas, Tahun ajaran, Guru and Akun, so Terakhir dibuka has entries. Sample data is invented. File names: `<view>-<width>-<theme>.png`. Taken on UX-03's shell (merged before UX-04), with the palette in its header slot.

| View | 360 light | 360 dark | 1280 light | 1280 dark |
|---|---|---|---|---|
| Header with UX-03's palette trigger, shown once the palette registers (search field with `Ctrl K` on laptops, icon button on phones) | [view](header-trigger-360-light.png) | [view](header-trigger-360-dark.png) | [view](header-trigger-1280-light.png) | [view](header-trigger-1280-dark.png) |
| Palette, empty query: Terakhir dibuka (the open page left out), Pergi ke with `G` hints, Buat, Bantuan; full-height sheet on phones | [view](palette-empty-360-light.png) | [view](palette-empty-360-dark.png) | [view](palette-empty-1280-light.png) | [view](palette-empty-1280-dark.png) |
| Server search "4A": Kelas result from `/cari` (operator) | [view](palette-search-360-light.png) | [view](palette-search-360-dark.png) | [view](palette-search-1280-light.png) | [view](palette-search-1280-dark.png) |
| No results: "Tidak ada hasil untuk …" with Minta bantuan (the query goes into the form) | [view](palette-no-result-360-light.png) | [view](palette-no-result-360-dark.png) | [view](palette-no-result-1280-light.png) | [view](palette-no-result-1280-dark.png) |
| Shortcut sheet: `?` on laptops, "Pintasan keyboard" from the palette on phones | [view](shortcut-sheet-360-light.png) | [view](shortcut-sheet-360-dark.png) | [view](shortcut-sheet-1280-light.png) | [view](shortcut-sheet-1280-dark.png) |
| Akun > Tampilan with the *Pintasan keyboard* switch (element shot; on phones the fixed bottom navigation covers part of it, as when scrolling) | [view](account-switch-360-light.png) | [view](account-switch-360-dark.png) | [view](account-switch-1280-light.png) | [view](account-switch-1280-dark.png) |
| Console (admin.) search "contoh": Pergi ke, Sekolah, Pengguna and Permintaan bantuan (Owner abilities) | [view](console-search-360-light.png) | [view](console-search-360-dark.png) | [view](console-search-1280-light.png) | [view](console-search-1280-dark.png) |

28 images. Checked by script at 360 px: no horizontal scroll (`scrollWidth` 360) in light and dark.
