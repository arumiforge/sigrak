# Third-party notices

SIGRAK is proprietary software of Arumi Studios ([`LICENSE`](LICENSE)). It includes or depends on the third-party components below, which stay under their own licences. Every runtime dependency and font is added here when it is added to the repository (Fondasi F-009; licence check in CI comes in R1). Allowed without asking: MIT, BSD, Apache-2.0, ISC, BlueOak-1.0.0 (D-689), OFL for fonts. Ask the owner before GPL, AGPL or a commercial licence.

## Bundled in the repository

| Component | Version / source | Licence | Where | Notes |
|---|---|---|---|---|
| Noto Naskh Arabic (regular 400, bold 700) | Noto Project, [notofonts/arabic](https://github.com/notofonts/arabic), © 2022 The Noto Project Authors | SIL Open Font License 1.1 | `scripts/docs-pdf/fonts/` (full text in `scripts/docs-pdf/fonts/OFL.txt`) | Arabic text in the developer PDFs. May be bundled and embedded; may not be sold on its own. |
| Regions of Indonesia (`wilayah` 2026-02-13) | [cahyadsn/wilayah](https://github.com/cahyadsn/wilayah) via Fondasi, © 2025 cahya dsn | MIT | `docs/data/wilayah/` (`LICENSE.txt`) | Kemendagri codes and names down to villages, imported into `regions` (D-492). |
| Postal codes (`kodepos` 2025-06-30) | [cahyadsn/wilayah_kodepos](https://github.com/cahyadsn/wilayah_kodepos) via Fondasi, © 2024 Cahya DSN | MIT | `docs/data/kodepos/` (`LICENSE.txt`) | Postal code per village, imported into `regions.postal_code` (D-492). |
| Common passwords (`10k-most-common.txt`, fetched 2026-12-19) | [danielmiessler/SecLists](https://github.com/danielmiessler/SecLists), `Passwords/Common-Credentials`, © 2018 Daniel Miessler | MIT | `app/accounts/data/common_passwords.txt` (licence text in the file header) | Stored in lower case after SIGRAK's own Indonesian entries; new passwords on the list are refused while `security.password.block_common` is on (D-612). |

## Material from Arumi Studios' Fondasi

Copied from Fondasi at commit `fe88569`, with `docs/fondasi/decisions.md` and `school-admin.md` refreshed from `b68fd7f` (D-490, RS-64): docs in `docs/fondasi/`, the server scripts and templates in `deploy/server/base/`, and the skills in `.claude/skills/` (`sigrak-*` and `bahasa-indonesia-plain`). Fondasi has the same owner and the same proprietary licence (`LicenseRef-ArumiStudios-Proprietary`), so this material is covered by SIGRAK's [`LICENSE`](LICENSE) and is not a third-party component. Index and SIGRAK's changes: [`docs/fondasi/README.md`](docs/fondasi/README.md).

## Used under the owner's commercial licence

| Component | Licence | Where | Notes |
|---|---|---|---|
| Hugeicons Pro (Rounded Stroke and Rounded Solid only) | Commercial licence; licence holder: the owner of Arumi Studios (the licence certificate is kept in the password manager, not in git) (D-402, D-434) | `inertia/icons/hugeicons/` (bundled and self-hosted) | Not sublicensed by SIGRAK's `LICENSE`; may not be extracted, reused or redistributed. Any licence key lives in `stack.env` or a CI secret, never in git. |
| shadcn/studio Pro (`radix` variants) | Commercial licence; licence holder: the owner of Arumi Studios (D-434, D-494) | Files kept whole in `vendor/shadcnstudio/` (see `vendor/README.md`); components and blocks the app uses are copied into `inertia/` and adapted | The licence stays outside the repository; no CLI registry, no key in env or CI. Not sublicensed by SIGRAK's `LICENSE`. |

shadcn/studio Pro files used by the base components in `inertia/components/ui/` (RS-23, UX-01). Studio ships no `ui/` file for the first seven; its `radix` variants restyle the shadcn radix primitive, so each component is that primitive with the variants named here (paths under `vendor/shadcnstudio/ss-components/src/registry/radix/`):

- `button.tsx`: `components/button/` button-03 (pill), -04 and -16 (icon nudge), -15 (destructive outline), -17 (loading), -22, -24 and -37 (soft tones).
- `card.tsx`: `components/card/` card-05, -06 and -15 (edge-to-edge media), -05, -12 and -13 (footer stacking on phones), the `sm` size.
- `dialog.tsx`: `components/dialog/` dialog-04, -05, -06 and -08 (scrollable body with fixed title and footer).
- `drawer.tsx`: `components/drawer/` drawer-03 (every side), -04 … -07 and -09 … -14 (side panels).
- `dropdown_menu.tsx`: `components/dropdown-menu/` dropdown-menu-01 and -08 (sub-menus), -09 (destructive item), -10 (shortcuts), -13 (checkbox items), -14 (radio items).
- `skeleton.tsx`: `components/skeleton/` skeleton-01 … -12 (pulse); its `shimmer` variant renders `shimmer_skeleton.tsx`.
- `shimmer_skeleton.tsx`: `ui/shimmer-skeleton.tsx` (skeleton-08) with Motion, SIGRAK fill and light tokens, still under reduced motion (UX-01).
- `sonner.tsx`: `components/sonner/` sonner-09 … -12 (soft status toasts, through `richColors`).

Added in UX-02 (paths as above). Where the studio file needs a package SIGRAK does not add (cmdk, Base UI, react-phone-number-input, use-mask-input, react-resizable-panels, @stepperize/react), the look and structure are kept and the behaviour is rebuilt on Radix and plain React:

- `accordion.tsx`, `alert.tsx`, `avatar.tsx`, `badge.tsx`, `breadcrumb.tsx`, `collapsible.tsx`, `context_menu.tsx`, `input.tsx`, `kbd.tsx`, `popover.tsx`, `scroll_area.tsx`, `select.tsx`, `separator.tsx`, `sheet.tsx`, `textarea.tsx`, `tooltip.tsx`: the shadcn radix primitive with the variants of `components/<name>/<name>-NN.tsx` named in each file's comment.
- `tabs.tsx`: `ui/motion-tabs.tsx` and `ui/motion-highlight.tsx` (moving indicator) on the Radix Tabs primitive.
- `checkbox.tsx`, `switch.tsx`, `radio_group.tsx`: `ui/motion-checkbox.tsx`, `ui/motion-switch.tsx`, `ui/motion-radio-group.tsx`.
- `combobox.tsx`, `multi_select.tsx`, `autocomplete.tsx`, `option_list.tsx`: `components/combobox/`, `ui/multi-select.tsx`, `ui/autocomplete.tsx` (look only; Radix Popover and an ARIA listbox).
- `input_mask.tsx`, `phone_input.tsx`: `components/input-mask/`, `ui/phone-input.tsx` (Indonesian numbers only).
- `progress.tsx`: `components/progress/` and `ui/circular-progress.tsx`; `stepper.tsx`: `ui/stepper.tsx`, `components/stepper/`; `resizable.tsx`: `components/resizable/`.
- `calendar.tsx`, `date_picker.tsx`: `components/calendar/`, `components/date-picker/` on react-day-picker.
- `hover_card.tsx`: the shadcn Radix hover card (studio has none).
- `command.tsx`: the shadcn Radix command on cmdk (studio ships no `ui/command.tsx`), restyled after `components/command/` command-01 … -04 (UX-04); the palette in `inertia/components/command/` builds on it.
- Patterns `inertia/components/patterns/stat_card.tsx` and `bento_grid.tsx`: the layout of `dashboard-and-application/statistics-component` and `bento-grid/bento-grid-NN`.

shadcn/studio Pro blocks behind the public site and the sign-in pages (UX-12; paths under `vendor/shadcnstudio/ss-blocks/src/registry/radix/`), rebuilt on SIGRAK tokens, Indonesian copy and Hugeicons:

- `inertia/components/marketing/navbar.tsx`: `blocks/marketing-ui/navbar-component` (navbar-component-03: dropdown menus and the phone menu; navbar-component-16: the mega menu's columns, here opened on click and keyboard through the dropdown menu) and the hero-section-39 header (transparent over the hero, glass on scroll).
- `inertia/components/marketing/footer.tsx`: `blocks/marketing-ui/footer-component` (footer-component-02 columns) and `ecommerce/mega-footer` (four link columns with a bottom row, UX-12b).
- `inertia/components/marketing/sections.tsx` and the role, level, company and trust pages (`inertia/pages/public/for_*.tsx`, `level_*.tsx`, `about.tsx`, `security.tsx`, `ai_policy.tsx`, `help.tsx`; UX-12b): `blocks/marketing-ui/features-section` (text beside a panel in alternating rows, numbered steps, cards with icon boxes), `about-us-page` (mission and values grid), `contact-us-page` (help cards with one action each) and `cta-section` (closing band).
- `inertia/components/marketing/parts.tsx`: `ui/motion-preset.tsx` (scroll-in fade, as `Reveal` on the shared Motion variants), `ui/border-beam.tsx` and `ui/shine.tsx` (as the CSS `marketing-beam` and `marketing-shine` in `inertia/css/marketing.css`), `ui/bg-dot-grid.tsx` and the hero-section-39 backdrop (as the still CSS `bg-dots-fade`, `bg-grid-fade` and drifting colour fields).
- `inertia/pages/public/home.tsx`: `blocks/marketing-ui/hero-section` (hero-section-39 and -42 layout and entrance), `timeline-component` (Satu hari), `features-section` and `bento-grid` (Yang bisa Anda buat).
- `inertia/pages/public/features.tsx`: `blocks/marketing-ui/features-section` (grouped lists with icon boxes).
- `inertia/pages/public/pricing.tsx`: `blocks/marketing-ui/pricing-component` (plan cards), `faq-component` (conditions as open/close rows).
- `inertia/components/marketing/early_access_block.tsx`: `blocks/marketing-ui/waitlist-component` (waitlist-03, as a link to the application) and `cta-section` (closing band).
- `inertia/pages/public/announcements.tsx`, `events.tsx`, `stories.tsx`: `blocks/marketing-ui/blog-component` (card grid).
- `inertia/layouts/auth_layout.tsx`: `blocks/marketing-ui/login-page` (login-page-04: form beside a brand panel).
- `inertia/pages/errors/error.tsx`, `inertia/pages/public/not_found.tsx`: `blocks/marketing-ui/error-page` (error-page-03).
- `inertia/pages/public/contact.tsx` (UX-12c): `blocks/contact-us-page-04` (form card beside contact cards).
- `inertia/pages/public/pricing_calculator.tsx` (UX-12c): `blocks/marketing-ui/pricing-component` (plan cards as the payer choice, the summary card).
- `inertia/pages/public/demo.tsx` (UX-12c): `blocks/multi-step-form` (stepper and step panels) on the UX-02 `stepper.tsx` and `shimmer_skeleton.tsx`.

App shell (UX-03), paths under `vendor/shadcnstudio/ss-blocks/src/registry/radix/blocks/dashboard-and-application/`. Studio's shells sit on the shadcn `Sidebar` provider; SIGRAK keeps their structure and look (icon-rail collapse with tooltips, section labels, header with breadcrumb, search field with `kbd`, avatar menu) on its own small components:
- `inertia/components/shell/sidebar.tsx`, `shell_parts.tsx`: `application-shell` (application-shell-23, -24: collapsible rail, grouped menu, collapse trigger) and `dashboard-sidebar` (dashboard-sidebar-08).
- `inertia/components/shell/shell_header.tsx`, `palette_slot.tsx`: `dashboard-header` (breadcrumb header with a search trigger and shortcut).
- `inertia/components/shell/account_menu.tsx`, `notification_bell.tsx`: `dashboard-dropdown` (profile and notification dropdowns).

Data table (UX-05), paths under `vendor/shadcnstudio/ss-blocks/src/registry/radix/components/blocks/` and `vendor/shadcnstudio/ss-components/src/registry/radix/components/data-table/`. The studio blocks are demos on TanStack Table 8 with sample data; SIGRAK keeps their look and structure (toolbar with search, filter popover and column menu, removable filter chips, sortable headers with direction icons, a sortable column list with drag handles, the selection column with an indeterminate header checkbox, expandable rows) on its own component in `inertia/components/data_table/` (TanStack Table 9, TanStack Virtual, dnd-kit):
- `toolbar.tsx`, `filters.tsx`: `datatable-filtering` (datatable-filtering-01 … -07) and `datatable-advanced` (datatable-advanced-01 … -10).
- `column_settings.tsx`: `datatable-columns` (datatable-columns-01 … -06) and `datatable-drag-and-drop` (datatable-drag-and-drop-01 … -04: drag handles on dnd-kit).
- `data_table.tsx`, `bulk_bar.tsx`: `datatable-advanced`, `datatable-expansion` (datatable-expansion-01 … -03), `datatable-infinite-scroll` (virtualised rows) and `components/data-table` (data-table-01 … -13).

## Front-end libraries (bundled into the app)

| Component | Version | Licence | Where | Notes |
|---|---|---|---|---|
| Motion for React (npm `motion`, with its `framer-motion` and `motion-dom` packages) | 14.14.0 | MIT | `inertia/` (`motion/react`): `MotionConfig` in `inertia/components/motion_root.tsx`, `inertia/lib/motion.ts`, `shimmer_skeleton.tsx`; the studio components that use it (UX-01, D-501) | © 2024 Motion B.V. (motion.dev); licence text in the package. |
| React DayPicker (npm `react-day-picker`, with its `@date-fns/tz` 1.5.0 dependency) | 10.0.2 | MIT | `inertia/components/ui/calendar.tsx`, `date_picker.tsx` (UX-02) | © Giampaolo Bellavite; Indonesian locale `react-day-picker/locale/id`. Luxon stays for the app's own date logic. |
| date-fns | 4.4.0 | MIT | Used by React DayPicker (calendar math and the Indonesian locale) | © Sasha Koss and Lesha Koss. |
| cobe (npm `cobe`) | 2.0.1 | MIT | `inertia/components/marketing/hero_globe.tsx`: the 3D globe of the home hero, loaded lazily through `inertia/components/client_only.tsx`, never in the SSR bundle (UX-12, D-503) | © Shu Ding (github.com/shuding/cobe); licence text in the package. |
| cmdk (npm `cmdk`) | 1.1.1 | MIT | `inertia/components/ui/command.tsx` and the command palette in `inertia/components/command/` (UX-04) | © Paco Coursey; filtering and keyboard list of the palette (studio `command`). |
| TanStack Query (npm `@tanstack/react-query`, with `@tanstack/query-core`) | 5.108.4 | MIT | `inertia/components/command/`: search results and recent items of the palette only (allowed for search and the chatbot, D-390) (UX-04) | © Tanner Linsley; licence text in the package. |
| TanStack Table (npm `@tanstack/react-table`, with `@tanstack/table-core` and `@tanstack/react-store`) | 9.3.1 | MIT | `inertia/components/data_table/data_table.tsx`: the sorted row model of the shared data table (UX-05) | © Tanner Linsley; licence text in the package. |
| TanStack Virtual (npm `@tanstack/react-virtual`, with `@tanstack/virtual-core`) | 3.14.29 | MIT | `inertia/components/data_table/data_table.tsx`: rows and phone cards rendered only in view above 60 rows (UX-05) | © Tanner Linsley; licence text in the package. |
| dnd-kit (npm `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`, `@dnd-kit/modifiers`) | 6.3.1, 10.0.0, 3.2.2, 9.0.0 | MIT | `inertia/components/data_table/column_settings.tsx`: reordering table columns with pointer, touch and keyboard, with Indonesian announcements (UX-05); UX-07 builds on it | © Claudéric Demers; licence text in each package. |

## Server libraries (run on the server, not bundled into the browser)

| Component | Version | Licence | Where | Notes |
|---|---|---|---|---|
| read-excel-file (npm `read-excel-file`, with `fflate` 0.8.4, `saxen` 12.1.0, `unzipper-esm` 0.13.3, `worker-f` 0.1.26 and `node-int64` 0.4.0, all MIT, and `graceful-fs` 4.2.12, BlueOak-1.0.0) | 9.3.29 | MIT | `app/imports/sheet.ts`, `app/imports/xlsx_guard.ts`: reading uploaded `.xlsx` import files (RS-91, D-687) | © 2018 gitlab.com/catamphetamine; licence text in each package. |
| write-excel-file (npm `write-excel-file`, with `archiver-node` 9.0.1 and its `zip-stream`, `compress-commons`, `crc32-stream`, `tar-stream`, `readable-stream`, `streamx` and smaller stream and buffer helpers, MIT; `crc-32`, `readdir-glob`, `b4a`, `text-decoder`, `events-universal` and the `bare-*` packages, Apache-2.0; `ieee754`, BSD-3-Clause; `minimatch` and `@isaacs/nonrecursive-glob-match`, BlueOak-1.0.0) | 4.1.18 | MIT | `app/imports/template.ts`: the Excel import templates (RS-91, D-150, D-687) | © 2018 gitlab.com/catamphetamine; licence text in each package. The `bare-*` packages serve the Bare runtime and are not loaded on Node. |

## Development tools (not shipped in the app)

| Component | Licence | Where |
|---|---|---|
| Playwright 1.63.0 | Apache-2.0 | `scripts/docs-pdf/` (builds the developer PDFs) |
| Pandoc (system tool, not bundled) | GPL-2.0-or-later | Called by `scripts/docs-pdf/build.cjs`; only run as a separate program, nothing linked or shipped |
| tippecanoe 2.79.0 ([felt/tippecanoe](https://github.com/felt/tippecanoe), built locally) | BSD-2-Clause | `scripts/data/boundaries/tiles.sh` (builds the map tiles, RS-14); not shipped |
| go-pmtiles 1.31.2 ([protomaps/go-pmtiles](https://github.com/protomaps/go-pmtiles)) | BSD-3-Clause | `scripts/data/boundaries/tiles.sh` (basemap extract, archive stats); not shipped |

## Maps (RS-14 spike, D-437)

| Component | Version / source | Licence | Where | Notes |
|---|---|---|---|---|
| MapLibre GL JS | 6.20.0 (npm `maplibre-gl`) | BSD-3-Clause | Bundled into the map page chunk and its worker | Licence header kept in the bundle. |
| PMTiles (JavaScript) | 4.5.0 (npm `pmtiles`) | BSD-3-Clause | Bundled into the map page chunk | Reads the tile archives with HTTP Range requests. |
| Boundaries of villages, districts and regencies | Badan Informasi Geospasial, edition 2026-06-15 (`docs/data/boundaries/`) | Informasi Geospasial Dasar, open by law (UU 4/2011), F-035 | Built into `batas-jateng-*.pmtiles` on the public disk (not in git) | Credit "Sumber: Badan Informasi Geospasial" wherever the map shows; never presented as a legal boundary. |
| Basemap (optional) | Protomaps daily build of OpenStreetMap, Jawa Tengah extract z0–10 | ODbL 1.0 (data, © OpenStreetMap contributors) | `dasar-jateng-*.pmtiles` on the public disk (not in git) | Attribution "© OpenStreetMap contributors" shown with the map whenever the basemap is on. |
