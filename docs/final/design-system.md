# Design System and UI Writing

- **Status:** final (approved 2026-10-31, D-123)
- **Task:** P1-06
- **Last updated:** 2026-11-29 (design tokens on the shadcn/studio contract with Apple system colours, modern minimal direction, D-495; studio files in `vendor/`, no CLI, D-494); 2026-11-27 (shadcn/studio Pro and Hugeicons Pro styles, D-434; status colours and margin profiles confirmed, D-445; stack mapping moved to the new stack, D-389, D-390, D-402, D-407; earlier: absensi banned, guru kelas / wali kelas, D-382, D-383; terms, status labels, and sound rules from D-210, D-263…D-311, D-322, D-353, D-358, D-371)
- **Sources:** [`Rebranding_dan_Perombakan_Fitur_Aplikasi_Lama.md`](../sources/Rebranding_dan_Perombakan_Fitur_Aplikasi_Lama.md), [`Catatan_Pengembang_Aplikasi_Lama_Design_System_Data_dan_AI.md`](../sources/Catatan_Pengembang_Aplikasi_Lama_Design_System_Data_dan_AI.md), [`Parafrase_Teks_UI_Sigrak.xlsx`](../sources/Parafrase_Teks_UI_Sigrak.xlsx)

## Purpose

This document defines how SIGRAK looks and speaks: tokens, components, mobile rules, voice, and terms. The rules come from the legacy app notes, adapted to the repo stack (React 19 + Inertia, Tailwind 4 + shadcn/ui; D-389, D-390); the tokens follow the shadcn/studio contract with Apple system colours (D-495). It is for anyone building screens or writing UI copy. UI copy itself is Indonesian and lives in `lang/id`. This doc is English, with the Indonesian copy quoted as data.

## Direction

Modern minimal in the shadcn/studio style (D-495): clean surfaces, one blue for actions, thin lines, and type that is easy to read on a phone. It is a calm work tool, not a poster. Colours come from Apple's system palette (Human Interface Guidelines); only the colour values are used, never Apple's logos, names or assets.

- **Surfaces:** Apple's grouped style. A light grey page (`--background`) with white cards (`--card`); in dark mode a black page with dark grey cards and slightly lighter menus and dialogs (`--popover`).
- **Depth:** cards and inputs may carry the studio's subtle `shadow-xs`; menus, dialogs and toasts use `shadow-lg`. No heavy or coloured shadows.
- **Shape:** the studio radius scale from one `--radius` (10 px): inputs and buttons 8 px, cards and dialogs 14 px, chips round.
- **Colour:** system blue for actions, links and the current place; status colours (green, orange, red, indigo) only where there is a status (D-445).
- The sigrak-ui "never" list still applies: no gradients, glow, glass, tinted icon circles or multi-colour cards.

| Remove (seen in the legacy app) | Use instead |
|---|---|
| Glassmorphism, gradients, glow, blur | Plain surfaces: light grey page, white cards, 1 px borders, at most a subtle shadow |
| A different accent colour per card or icon | One primary colour + status colours only |
| Icons inside tinted circles | The icon in `currentColor` next to the text |
| Tiny uppercase labels (`text-[9px] uppercase`) | Sentence-case labels, min 13 px, weight 600 |
| Icon-only buttons | Icon + text. Icon alone only for universal actions (close, search, menu) with `aria-label` |
| A "Kurang 232" badge on every row | Thin progress bar + "Belum lengkap: 232" (D-263). Colour only when late |
| `user-scalable=no` | Zoom allowed (accessibility) |
| Tailwind CDN, icon library loaded from a CDN at its latest version | Tailwind through the app's build. Icons pinned and bundled |

## Stack mapping

- **Tokens are CSS custom properties** in `inertia/css/tokens.css`, one set for light (`:root`) and one for dark (`prefers-color-scheme` on `:root:not(.light)`, and `:root.dark`). They follow the shadcn/studio token contract, the same names as `vendor/shadcnstudio/ss-themes/*.json`, so studio `radix` components and blocks work without class changes (D-495). `inertia/css/app.css` maps them into Tailwind's theme (`@theme inline`) with the standard shadcn mapping: `bg-background`, `bg-card`, `text-foreground`, `text-muted-foreground`, `bg-primary`, `border-border`, `border-input`, `ring-ring`, `bg-sidebar-accent`, `rounded-md`/`lg`/`xl` from `--radius`, `shadow-xs`…`shadow-2xl`, plus SIGRAK's `text-success`, `bg-warning-soft`, `text-info`, `bg-destructive-soft`, `bg-overlay`.
- **Names to use:** surfaces `bg-background` (page), `bg-card` (cards, tables, header, bottom navigation), `bg-popover` (menus, dialogs, sheets), `bg-muted` (quiet fills, neutral hover on cards); text `text-foreground`, `text-muted-foreground`, `text-primary` (links); lines `border` (= `border-border`), `border-input` (field edges); selection and menu hover `bg-accent text-accent-foreground`. There are no SIGRAK-only aliases: `text-muted` would be the light fill colour used as text and must never be written. Check contrast after any token change with `node scripts/design-tokens/contrast.mjs`.
- **shadcn/ui (Radix) is the component base, not the look** (D-390). Its layout patterns (sidebar, header, tables, forms, modals) are used as React components themed with the tokens below. Decorative styles (gradients, multi-colour stat cards, heavy shadows) are not used.
- **shadcn/studio Pro replaces ProUI** as the source of ready-made blocks and components (D-434, D-494). The owner's files are kept whole in `vendor/shadcnstudio/`, exactly as received; there is no CLI registry and no licence key or account email in env or CI. Only the `radix` variants are used, never `base`. A component or block is copied from `vendor/` into `inertia/` when the app uses it and adapted there: tokens from `inertia/css/tokens.css`, Fondasi `ui.md`, copy from `lang/id`, icons through `inertia/components/icon.tsx`. Status colours in studio files (`green-600`, `amber-600`, `sky-600`, `text-white` on `bg-destructive`) become `success`, `warning`, `info` and `destructive-foreground`. Each one is recorded in `THIRD_PARTY_NOTICES.md` (component, where it is used). The names on offer are listed in [`shadcn-studio-catalog.md`](../drafts/shadcn-studio-catalog.md).
- **Internal console (`admin.`)** uses the same tokens. It is staff-only, so it does not have to match the school app pixel for pixel.
- **Icons:** Hugeicons Pro (D-402, D-434) from the owner's licensed files, bundled and self-hosted, 1.5 px stroke, 20 px (24 px in the bottom nav). Only two styles ship: Rounded Stroke for default UI icons (`inertia/icons/hugeicons/rounded-stroke/`) and Rounded Solid for active and selected states (`inertia/icons/hugeicons/rounded-solid/`). Components never import the SVG files directly; every icon comes through `inertia/components/icon.tsx`.
- **Font:** Plus Jakarta Sans, self-hosted through the build (no runtime CDN), with `font-variant-numeric: tabular-nums` in tables.

## Colour tokens

Values are OKLCH in `tokens.css`; the table gives the sRGB hex and the Apple system colour each one comes from. Every text pair meets WCAG AA (≥ 4.5:1) and every field edge, focus ring and chart mark meets 3:1, measured against the pair's own background by `scripts/design-tokens/contrast.mjs` (the table under [Contrast](#contrast) is its output).

| Token | Light | Dark | Apple source | Use |
|---|---|---|---|---|
| `--background` | #F2F2F7 | #000000 | systemGroupedBackground | Page |
| `--card` | #FFFFFF | #1C1C1E | secondarySystemGroupedBackground | Cards, tables, header, sidebar (`--sidebar`), bottom navigation |
| `--popover` | #FFFFFF | #2C2C2E | tertiarySystemGroupedBackground (dark) | Menus, dialogs, bottom sheets |
| `--foreground` (and `-card-`, `-popover-`, `-secondary-foreground`) | #1C1C1E | #F2F2F7 | label, softened to systemGray6 dark / light | Main text |
| `--muted-foreground` | #636366 | #98989F | secondaryLabel (light: darker, systemGray2 dark) | Secondary text, hints, section labels |
| `--muted` | #F2F2F7 | #2C2C2E | systemGray6 / systemGray5 | Quiet fills, neutral hover on cards, disabled fields |
| `--secondary` | #E5E5EA | #3A3A3C | systemGray5 / systemGray4 | Secondary (grey) button |
| `--border` | #E5E5EA | #38383A | systemGray5 / opaqueSeparator | 1 px lines |
| `--input` | #8A8A8E | #7C7C80 | secondaryLabel on white / systemGray2 increased contrast | Field edges (3:1) |
| `--primary` | #0068DB | #409CFF | systemBlue (light: darker; dark: increased contrast) | Primary button, links, current place |
| `--primary-foreground` | #FFFFFF | #000000 | — | Text on primary |
| `--accent` | #E6F2FF | #18314B | systemBlue 10 % on white / 20 % on card | Selected row, active sidebar item, menu hover, text selection |
| `--accent-foreground` | #0040DD | #9ECBFF | systemBlue increased contrast (light) | Text on accent |
| `--ring` | #007AFF | #0A84FF | systemBlue | Focus outline |
| `--destructive` | #D70015 | #FF6961 | systemRed, increased contrast | Errors, delete, blocking checks |
| `--success` | #037D2E | #30D158 | systemGreen (light: darker) | Done, complete |
| `--warning` | #A05C01 | #FF9F0A | systemOrange (light: darker) | Late, needs attention |
| `--info` | #5856D6 | #8890FF | systemIndigo (dark: lighter) | Read, in progress, hints |
| `--*-foreground` (status) | #FFFFFF | #000000 | — | Text on a solid status colour |
| `--*-soft` (status) | #FCEBEC, #EBF5EE, #F7F2EB, #F2F1FC | #402829, #1F3927, #40311B, #2D2F42 | the status colour 8 % on white / 16 % on card | Chip, banner and toast backgrounds (destructive, success, warning, info) |
| `--chart-1…5` | #007AFF, #D97300, #0896AD, #D30F45, #8944AB | #0A84FF, #DB8910, #1AB1C9, #D30F45, #A23ED2 | systemBlue, systemOrange, systemTeal, systemPink, systemPurple | Chart series, in this order |
| `--sidebar-*` | as card, primary, accent, border, ring | as card, primary, accent, border, ring | — | Sidebar (studio contract) |
| `--overlay` | black 40 % | black 60 % | — | Behind dialogs and sheets |

**Info colour:** system indigo. It is a calm, cool colour that is clearly not the primary blue for most readers, and it stays apart from success green for red–green colour blindness (system teal would sit close to green there). It passes AA on white as Apple ships it. Status always comes with a text label, so no reader depends on telling indigo from blue.

**Charts:** five Apple hues in a fixed order, re-stepped where needed so that neighbouring series stay apart for protanopia, deuteranopia and tritanopia (OKLab ΔE ≥ 15 light, ≥ 17 dark), any two series stay apart for red–green colour blindness (ΔE ≥ 7) and every mark has 3:1 against the card; checked with a colour-blindness palette validator. Charts always carry a legend or direct labels, never colour alone.

### Deviations from Apple's values

Where an Apple value fails WCAG AA for its use, the nearest passing shade is used: Apple's own "increased contrast" variant when it passes, otherwise the same OKLCH hue at a lower (light) or higher (dark) lightness.

| Token | Apple value | Fails because | Used | Ratio now |
|---|---|---|---|---|
| `--primary` light | systemBlue #007AFF | 4.02 on white as text; white text on it 4.02 | #0068DB (same hue, darker; apple.com uses #0066CC for links) | 5.24 on white, 4.70 on the page, white on it 5.24 |
| `--primary` dark | systemBlue #0A84FF | 3.82 on popover; white text on it 3.65 | #409CFF (increased contrast) with black text | 4.91 on popover, black on it 7.40 |
| `--muted-foreground` light | secondaryLabel #3C3C4399 (#8A8A8E on white) | 3.44 on white | #636366 (systemGray2 dark) | 5.98 on white, 5.37 on the page |
| `--success` light | systemGreen #34C759 (increased contrast #248A3D) | 2.22 (4.40) on white | #037D2E (same hue, darker) | 5.29 on white, 4.75 on soft |
| `--warning` light | systemOrange #FF9500 (increased contrast #C93400) | 2.20 on white; #C93400 passes but turns red, too close to destructive | #A05C01 (same hue, darker) | 5.22 on white, 4.68 on soft |
| `--destructive` light | systemRed #FF3B30 | 3.55 on white | #D70015 (increased contrast) | 5.38 on white, 4.67 on soft |
| `--destructive` dark | systemRed #FF453A | 4.09 on popover | #FF6961 (increased contrast) with black text | 4.93 on popover |
| `--info` dark | systemIndigo #5E5CE6 (increased contrast #7D7AFF) | 3.36 (4.94) on card, 2.75 (4.05) on popover | #8890FF (same hue, lighter) | 6.07 on card, 4.97 on popover |
| `--input` light | systemGray #8E8E93 | 2.92 on the page (field edge needs 3:1) | #8A8A8E (secondaryLabel on white) | 3.43 on white, 3.08 on the page |
| `--accent-foreground` dark | — | no Apple text colour for a blue tint | #9ECBFF (systemBlue, lighter) | 7.87 on accent |
| `--chart-2/3/5` light, `--chart-2/3/4/5` dark | systemOrange, systemTeal, systemPurple, systemPink | below 3:1 on the card or too close for colour-blind readers | deeper or lighter steps of the same hues (table above) | ≥ 3.18 on the card |

Not a contrast fix but a choice: main text uses #1C1C1E / #F2F2F7 instead of Apple's pure black / white label, for a softer look (15–19:1).

### Contrast

Output of `node scripts/design-tokens/contrast.mjs --markdown`:

| Pair | Needs | Light | Dark |
|---|---|---|---|
| `foreground` on `background` | 4.5 | 15.28 | 18.84 |
| `foreground` on `muted` | 4.5 | 15.28 | 12.50 |
| `card-foreground` on `card` | 4.5 | 17.03 | 15.28 |
| `popover-foreground` on `popover` | 4.5 | 17.03 | 12.50 |
| `muted-foreground` on `background` | 4.5 | 5.37 | 7.33 |
| `muted-foreground` on `card` | 4.5 | 5.98 | 5.94 |
| `muted-foreground` on `popover` | 4.5 | 5.98 | 4.86 |
| `muted-foreground` on `muted` | 4.5 | 5.37 | 4.86 |
| `primary-foreground` on `primary` | 4.5 | 5.24 | 7.40 |
| `primary` on `background` | 4.5 | 4.70 | 7.40 |
| `primary` on `card` | 4.5 | 5.24 | 6.00 |
| `primary` on `popover` | 4.5 | 5.24 | 4.91 |
| `primary` on `accent` | 4.5 | 4.62 | 4.68 |
| `secondary-foreground` on `secondary` | 4.5 | 13.55 | 10.19 |
| `accent-foreground` on `accent` | 4.5 | 6.68 | 7.87 |
| `sidebar-foreground` on `sidebar` | 4.5 | 17.03 | 15.28 |
| `sidebar-primary-foreground` on `sidebar-primary` | 4.5 | 5.24 | 7.40 |
| `sidebar-accent-foreground` on `sidebar-accent` | 4.5 | 6.68 | 7.87 |
| `sidebar-foreground` on `sidebar-accent` | 4.5 | 15.01 | 11.92 |
| `destructive-foreground` on `destructive` | 4.5 | 5.38 | 7.43 |
| `destructive` on `background` | 4.5 | 4.83 | 7.43 |
| `destructive` on `card` | 4.5 | 5.38 | 6.03 |
| `destructive` on `popover` | 4.5 | 5.38 | 4.93 |
| `destructive` on `destructive-soft` | 4.5 | 4.67 | 4.78 |
| `success-foreground` on `success` | 4.5 | 5.29 | 10.40 |
| `success` on `background` | 4.5 | 4.75 | 10.40 |
| `success` on `card` | 4.5 | 5.29 | 8.43 |
| `success` on `popover` | 4.5 | 5.29 | 6.90 |
| `success` on `success-soft` | 4.5 | 4.75 | 6.21 |
| `warning-foreground` on `warning` | 4.5 | 5.22 | 10.20 |
| `warning` on `background` | 4.5 | 4.68 | 10.20 |
| `warning` on `card` | 4.5 | 5.22 | 8.27 |
| `warning` on `popover` | 4.5 | 5.22 | 6.77 |
| `warning` on `warning-soft` | 4.5 | 4.68 | 6.10 |
| `info-foreground` on `info` | 4.5 | 5.66 | 7.49 |
| `info` on `background` | 4.5 | 5.08 | 7.49 |
| `info` on `card` | 4.5 | 5.66 | 6.07 |
| `info` on `popover` | 4.5 | 5.66 | 4.97 |
| `info` on `info-soft` | 4.5 | 5.06 | 4.69 |
| `input` on `card` | 3 | 3.43 | 4.10 |
| `input` on `background` | 3 | 3.08 | 5.06 |
| `input` on `popover` | 3 | 3.43 | 3.36 |
| `ring` on `card` | 3 | 4.01 | 4.66 |
| `ring` on `background` | 3 | 3.60 | 5.75 |
| `ring` on `popover` | 3 | 4.01 | 3.81 |
| `chart-1` on `card` | 3 | 4.01 | 4.66 |
| `chart-2` on `card` | 3 | 3.28 | 6.17 |
| `chart-3` on `card` | 3 | 3.52 | 6.64 |
| `chart-4` on `card` | 3 | 5.36 | 3.18 |
| `chart-5` on `card` | 3 | 6.02 | 3.36 |

Rules:

- One primary colour per screen.
- Status colours appear only when there is a status (late, failed, incomplete).
- Menu cards and icons never get different colours.
- Dark mode is its own set, not an inversion.
- Studio blocks that put `text-white` on a colour use the matching `-foreground` token instead (dark mode uses black text on the light status colours).

## Type, space, shape

- **Type scale:** 13 / 15 / 17 / 20 / 24 / 30 px. Reading text is 16 px on phones. Labels are at least 13 px, weight 600, sentence case.
- **Print documents** use the school's print font, Arial (default) or Times New Roman (D-125). The letterhead is an uploaded image (D-031), so its fonts and logo are whatever the school or teacher designed.
- **Math and Arabic:** KaTeX for formulas and fractions; Noto Naskh Arabic (or Amiri) for Arabic text in PAI material.
- **Space:** multiples of 4 px.
- **Radius** (studio scale from `--radius: 0.625rem`): `rounded-sm` 6 px, `rounded-md` 8 px (inputs, buttons, menu items), `rounded-lg` 10 px (menus, small panels), `rounded-xl` 14 px (cards, dialogs), `rounded-2xl` 16 px (top of bottom sheets), `rounded-full` (chips, avatars).
- **Shadow:** `shadow-xs` on cards, inputs and outline buttons; `shadow-lg` on menus, dialogs, sheets and toasts. Nothing heavier, never coloured.

## Components

| Group | Components |
|---|---|
| Actions | Button (primary, secondary, text), icon button (close/search/menu only) |
| Forms | Input, Select, Combobox (curriculum pickers), Checkbox, Radio cards (wizard choices), Textarea with counter (the optional AI note) |
| Structure | Tabs, Table + card list for phones, Stepper (wizards), Bottom sheet, Dialog |
| Feedback | Toast (one line, auto-hide), inline error, Empty state, Skeleton, Progress ("Langkah 2 dari 4"), Status chip (text + colour, see [Status labels](#status-labels)) |
| Content engine | Template card (gallery), Section editor with "Perbaiki bagian ini", Revision compare (old/new), Generation status panel |
| AI keys | Key row (label, project, last 4, status chip, cooldown time), Add-key sheet with test result and the multi-key consent box |
| TKA exam | Session card, exam card sheet (print), proctor panel (current token with countdown, participant list with status), result table |
| Print | Letterhead upload with A4/F4 preview and resolution warning, "Buat kop otomatis" (D-284), print settings form with margin profiles (D-283) |
| Policy (from P5-04, D-358) | Dasar Kebijakan panel (CP, TP, DPL, principles, rule-set version); Cek Keselarasan lines: **block** (`--destructive`, cannot save), **warning** (`--warning`), **hint** (`--info`), each with an icon and a text label, never colour alone; "Contoh" tag on example defaults (D-353) |

Margin profiles by template (D-283, confirmed by D-445): **Buku administrasi** for book-type documents and Berkas, **Dokumen ajar** for RPM, LKPD and question sets, **Lembar tunggal** for letters and single sheets.

## Status labels

A status is always a text label plus a colour, never colour alone (D-263). The colour follows the status tokens (`success`, `warning`, `destructive`, `info`, each as text on its `-soft` tint); grey is `--muted-foreground` on `--card`.

| Where | Labels and colour | Decision |
|---|---|---|
| Completeness (teacher, portals) | Lengkap (success), Belum lengkap: n (warning when late), Belum dimulai (grey), Tidak berlaku (grey) | D-263 |
| RPM readiness | Siap (success), Segera habis (warning), Perlu RPM (destructive, names the first empty date); grey Tidak ada jadwal / Belum ada ATP. Hari Ini shows only yellow and red | D-270 |
| Pengingat | Terkirim (grey), Dibaca (info), Ditindaklanjuti (success) | D-311 |
| Help request | Baru (grey), Diproses (info), Selesai (success) | D-320 |
| Pengesahan dokumen | Disahkan (success), Berubah setelah disahkan (warning) | D-281 |

The owner confirmed these status colours as written (D-445); D-495 moved them to Apple's green, orange, red and indigo.

## Sound and notifications

When an AI generation finishes or fails, an export or Berkas Administrasi is ready, or an answer-sheet sync finishes (D-285):

- There is always a toast and a Kabar entry. Sound only adds to that, so no information depends on sound.
- Sound is on by default with the *Lembut* pattern. There are three Web Audio patterns (*Lembut*, *Lonceng*, *Tegas*), and a failure sounds different from a success. Sound plays only while the tab is visible.
- A screen notification shows only while the tab is hidden. Permission is asked at the first generation, not on sign-in.
- Settings live in Akun > Tampilan and are stored on the server per user. Web Push is out of scope.

## Mobile rules

- Touch targets are at least 44 px.
- On phones the five teacher menus are a bottom nav. On laptops the same order is a sidebar.
- Tables become card lists below 640 px.
- Forms are one column, and the main action button sticks to the bottom of the screen.
- Wizards show one step per screen, with "Kembali" and the next action always visible.
- Di Kelas screens must work one-handed: large rows and an "all present" default.

## Game runtime style

Games (Quiz Battle and later ones) are played by children on a projector or a phone. They get **their own style**, separate from the calm app shell:

- Brighter colours, bigger type, and motion are allowed. The palette comes from a designer, briefed together with the logo (D-154).
- Still accessible: AA contrast for all text, no flashing above 3 Hz, a timer that is not conveyed by colour alone, and a sound toggle.
- The runtime bundle carries its own CSS, so a downloaded game looks the same offline.

## Exam site style (TKA practice)

The exam site is a separate front end for students (D-027). It should feel like the national TKA exam client, so the practice carries over:

- Plain and distraction-free: the question on the left, stimulus text or figure where the question needs it, answer options as large touch targets.
- A number grid for jumping between items. Items are coloured *answered*, *ragu-ragu* (flagged), or *not answered*, with a text label too, never colour alone.
- A visible countdown, with a warning 5 minutes before the end.
- Font size control (A−, A, A+) and full keyboard use.
- No brand promotion, no links to the teacher app, no AI wording.
- Copy is short and child-friendly: "Masukkan token dari pengawas", "Kirim jawaban", "Waktu tersisa 5 menit".

**TKA result levels (D-371).** Teachers and students see four levels, each with a short text (copy in `lang/id`):

| Level | Meaning shown |
|---|---|
| Istimewa | The top predicate (score 95,00 or more) |
| Baik | Good command of the tested competencies |
| Memadai | Basic command, with material to improve |
| Kurang | Needs further improvement |

Exports store the official category (Baik, Memadai, Kurang) and the Istimewa predicate separately (D-371). Every result screen notes that these are practice results, and that the official TKA results (SHTKA) complement and validate rapor scores in jalur prestasi and SPMB.

## Voice and tone

Sigrak speaks like a quick, polite fellow teacher: straight to the point, courteous, never showing off technology.

| Sigrak is | Not |
|---|---|
| Quick: short sentences, verb first | Hasty: cutting important information |
| Friendly: addresses "Anda", uses "silakan" when needed | Over-familiar: "Yuk, Bapak/Ibu kece!" |
| Clear: school terms teachers use | Technical: Cloud, Firestore, sinkronisasi, inject, generate, prompt |
| Calm: errors explained with a way out | Blaming: "Input tidak valid!" |
| Helpful: offers the next step | Preachy: "Anda harus…" without a reason |

## UI writing rules

1. Titles and buttons use verbs: "Buat RPM", "Simpan jurnal", "Unduh PDF", "Tayangkan".
2. Capitals only at the start of a sentence and in proper nouns. No ALL-CAPS buttons.
3. One term per thing (list below).
4. Error = what happened + what to do. Technical codes go behind "Lihat detail".
5. A delete confirmation names the item and the consequence, and its button names the action ("Hapus jurnal"), never "Ya".
6. A success message is one line that disappears by itself, never a dialog to close.
7. No emoji, no stacked exclamation marks, no "cerdas", "canggih", or "AI" as decoration. When the AI features need a name, use "Kunci AI" and plain verbs ("Buat", "Perbaiki").
8. "Anda" for every role. "Bapak/Ibu" only in broadcasts from the principal.
9. **Never ask the teacher for a prompt.** Wizard questions are pedagogical and come with defaults (see [`content-engine.md`](content-engine.md#wizard-rules)).

10. **No pressure words.** Money and follow-up copy stays supportive: "Sumbangan sukarela", "Sisa dari kesepakatan", "Pengingat". The [banned words](#banned-words) never appear.
11. **Label example defaults "Contoh"** (D-353), so teachers see what is theirs to change.

| Situation | Before | After |
|---|---|---|
| Main button | GENERATE MODUL | Buat RPM |
| Error | Gagal memproses AI: {pesan} | RPM belum berhasil dibuat. Periksa kunci AI Anda, lalu coba lagi. |
| All keys at limit | — | Semua kunci AI Anda sedang mencapai batas. Coba lagi pukul {jam}. |
| Confirmation | Hapus jurnal? / Ya, Hapus | Hapus jurnal 12 Okt? Jurnal ini tidak bisa dikembalikan. / Hapus jurnal |
| Empty | Data belum tersedia | Belum ada murid. Tambahkan satu per satu atau impor dari Excel. |

## Terms

These are the standard terms from the spreadsheet's *Istilah* sheet (37 entries; the full list stays in the spreadsheet), updated for the new concept. New entries are marked **new**.

| Old / avoid | Use | Note |
|---|---|---|
| Download | Unduh | |
| Generate / GENERATE MODUL | Buat (Buat RPM, Buat soal, Buat LKPD) | |
| Modul Ajar / Modul | RPM | One name for the planning document |
| Modul mandiri / Mode Manual | RPM lepas jadwal | |
| Bank Modul / Arsip / Penyimpanan Lokal | Dokumen Saya | |
| Worksheet | LKPD | Official curriculum term |
| Bank Soal (menu) | Bank Soal template under Buat; "Buat soal" shortcut in Asesmen | **Updated**: soal now live in the template gallery |
| Rencana (menu) | Buat | **New** (D-021) |
| Template | Templat | **New**. KBBI spelling, used in all UI copy (D-151) |
| Game mode / Play | Tayangkan (present), Unduh game (file) | **New** (D-011) |
| CBT / ujian online TKA | Simulasi TKA | **New** (D-026). Never "TKA" alone, so it is not confused with the official test |
| Username/password ujian | Kartu login | **New**. Same name as in TKA |
| Token ujian | Token | **New**. "Token dari pengawas" in student copy |
| Proktor | Pengawas (to students), Proktor (to teachers) | **New** |
| Kop surat / letterhead | Kop | **New**. "Unggah kop", "Kop sekolah", "Kop saya" |
| Ragu-ragu | Ragu-ragu | **New**. Same as TKA |
| Prompt, generate, AI generator | (never shown) | **New**. Use "Buat" and pedagogical questions |
| API Key / API Key Gemini | Kunci AI | Plural "kunci AI", one per Google project |
| Google Cloud Project | Project Google | **New**. The label teachers type for each key |
| Penilaian (menu) | Asesmen | |
| Administrasi Kelas | Kelas Saya (+ Di Kelas for kehadiran, jurnal, catatan) | |
| Pemberitahuan / broadcast board | Kabar | School to teacher |
| Pemberitahuan (principal to teacher) / teguran | Pengingat | **Updated**. Never "teguran" (D-311) |
| Tutorial | Bantuan | |
| Pengaturan / Pengaturan Portal | Akun (personal) / Pengaturan Sekolah (school) | |
| Dashboard | Ringkasan (portal) / Hari Ini (teacher) | |
| Password / Username / Login | Kata sandi / Nama pengguna / Masuk | |
| Instansi | Sekolah | |
| Super Admin (to teachers) | Tim Sigrak / admin sekolah | Whoever really decides |
| Role / Hak Akses | Peran | |
| Cloud / Firestore / Firebase / sinkronisasi | tersimpan di akun | Technology names never shown |
| Edit / Reset / Timpa | Ubah / Kembalikan, Atur ulang / Ganti | |
| Absensi / Presensi | Kehadiran | **Updated**. Menu name (D-302); "Daftar hadir" stays for prints; help search still finds "absensi" |
| Mutasi siswa | Pindah dan keluar | |
| Master + old app name | Kurikulum bawaan | |
| Gagal … | … belum berhasil | Calmer, still clear |
| Siswa | Murid | **New**. UI term under Permendikdasmen 1/2026 (D-210); "siswa" only in table names and legacy quotes |
| P5 / Projek Penguatan Profil Pelajar Pancasila | Kokurikuler | **New** (D-210, D-322) |
| Taraf serap | Daya serap | **New** (D-322); print "Analisis Daya Serap" (D-295) |
| Download Paket / Paket Administrasi | Berkas Administrasi | **New** (D-278). "Paket" stays for Paket Soal TKA |
| Tanda tangan elektronik / TTE / Pengesahan elektronik | Pengesahan dokumen | **New** (D-281). An internal approval with a code, not a legal e-signature |
| Regu piket | Kelompok piket | **New** (D-297) |
| Keuangan lain / iuran | Sumbangan sukarela | **New** (D-300) |
| Kurang bayar / tunggakan / belum lunas | Sisa dari kesepakatan | **New** (D-300). Shown only when an agreed amount is set |
| Kurang 182 | Belum lengkap: 182 | **New** (D-263) |
| Tingkat TKA (four categories) | Istimewa, Baik, Memadai, Kurang | **New** (D-371). See [TKA result levels](#exam-site-style-tka-practice) |
| `...` / `&` | `…` (one character) / "dan" | |

### Banned words

These never appear in UI copy, prints, or `lang/id`; the banned-terms test fails on them (D-098):

- tunggakan, kurang bayar, belum lunas (D-300)
- teguran (D-311)
- tanda tangan elektronik (D-281)
- siswa, P5, taraf serap in UI copy (D-210, D-322)
- absensi (D-382; help search may still find it)

## Copy source and localization

- `Parafrase_Teks_UI_Sigrak.xlsx` holds 1,499 old → new strings across 10 legacy app pages (Administrasi Kelas 608, Beranda & akun 272, Portal Kepala Sekolah 199, Generator RPM 112, shared 70, Super Admin 65, Tutorial 62, Bank Soal 58, Worksheet/LKPD 27, Portal Pengawas 26).
- When a screen is built, its strings move into the Indonesian translation files (`lang/id`) with English keys (repo convention). The spreadsheet's "Teks baru" column is the starting copy, checked against the terms above.
- `{…}` placeholders in the spreadsheet become named parameters of the translation keys.
- Strings for pages that no longer exist (Super Admin → internal console, Tutorial → Bantuan) are used only where the new screen still needs them.

## Open questions

- [x] UI copy uses "Templat" (KBBI), not "template" (D-151).
- [x] Game runtime palette: a designer task, briefed together with the logo (D-154).
- [x] Student term: "murid" (D-210). Attendance menu: *Kehadiran* (D-302); "absensi" banned (D-382).
- [x] The teacher who holds one class: "guru kelas" in SD, "wali kelas" in MI, from the Profil Jenjang (D-383).
