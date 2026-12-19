# Design System and UI Writing

- **Status:** final (approved 2026-10-31, D-123)
- **Task:** P1-06
- **Last updated:** 2026-12-07 (logo installed, J-01, D-515); 2026-11-30 (UX-05: data table row in "Built components"); 2026-11-30 (UX-04: *Pintasan keyboard* row built); 2026-11-30 (UX-02: base components and patterns built, "Built components" table under Components, gallery `/komponen` in development); 2026-11-30 (UX-12: server-side rendering of the public, sign-in and error pages, `ClientOnly` in code, public site decoration); 2026-11-30 (UX-01: motion, glass, gradient, glow and category tokens in `tokens.css`, `inertia/lib/motion.ts`, the *Animasi* switch stored in `user_settings`, page-transition directions and shared elements, glass-strong at 94 % / 92 %, category hues, contrast rows); 2026-11-30 (charts, tooltips and popovers, client-only blocks, the *Animasi* and *Pintasan keyboard* switches, D-503); 2026-11-30 (UI open for a full overhaul, D-501: Direction, motion system, glass, gradients, icon boxes, eyebrows and badges, elevation, layouts, Components and Mobile rules rewritten; interaction patterns in [`interaction-patterns.md`](interaction-patterns.md)); 2026-11-29 (design tokens on the shadcn/studio contract with Apple system colours, modern minimal direction, D-495; studio files in `vendor/`, no CLI, D-494); 2026-11-27 (shadcn/studio Pro and Hugeicons Pro styles, D-434; status colours and margin profiles confirmed, D-445; stack mapping moved to the new stack, D-389, D-390, D-402, D-407; earlier: absensi banned, guru kelas / wali kelas, D-382, D-383; terms, status labels, and sound rules from D-210, D-263…D-311, D-322, D-353, D-358, D-371)
- **Sources:** [`Rebranding_dan_Perombakan_Fitur_Aplikasi_Lama.md`](../sources/Rebranding_dan_Perombakan_Fitur_Aplikasi_Lama.md), [`Catatan_Pengembang_Aplikasi_Lama_Design_System_Data_dan_AI.md`](../sources/Catatan_Pengembang_Aplikasi_Lama_Design_System_Data_dan_AI.md), [`Parafrase_Teks_UI_Sigrak.xlsx`](../sources/Parafrase_Teks_UI_Sigrak.xlsx)

## Purpose

This document defines how SIGRAK looks, moves and speaks: tokens, motion, components, mobile rules, voice, and terms. The rules come from the legacy app notes, adapted to the repo stack (React 19 + Inertia, Tailwind 4 + shadcn/ui; D-389, D-390); the tokens follow the shadcn/studio contract with Apple system colours (D-495). It is for anyone building screens or writing UI copy. UI copy itself is Indonesian and lives in `lang/id`. This doc is English, with the Indonesian copy quoted as data.

## Direction

A modern, rich web app on modern technology (D-501), built on the shadcn/studio Pro style and the Apple system colours of D-495. The old restraint is gone: the UI is open for a full overhaul with no limits and no exceptions, and nothing is held back "for old devices" (supported browsers and devices: [`web-baseline.md`](../fondasi/web-baseline.md) §6). SIGRAK should feel like the turning point for teachers as the spearhead of digital education: alive, fast, polished, and still plain to use.

- **Studio first.** Screens start from shadcn/studio Pro `radix` blocks and components and keep their structure and motion; SIGRAK supplies tokens, Indonesian copy, icons and real data (D-494).
- **Motion is maximal.** Page transitions, layout animations, shared elements, staggered lists, counting numbers, hover and press feedback, animated studio components and animated backgrounds, all from one motion system ([Motion](#motion)).
- **Depth and light.** Apple's grouped surfaces (light grey page, white cards; black page and dark grey cards in dark mode) with a real elevation scale ([Elevation](#elevation)), glass and blur on floating layers ([Glass and blur](#glass-and-blur)) and soft gradients from the D-495 colours ([Gradients](#gradients)).
- **Expressive structure.** Icons in soft boxes and circles ([Icon boxes](#icon-boxes)), eyebrows and badges above headings ([Eyebrows and badges](#eyebrows-and-badges)), bento grids for dashboards and overviews, animated stats ([Layouts](#layouts)).
- **Power-user interaction.** Command palette and shortcuts, optimistic UI and autosave with undo, advanced data tables, drag and drop and in-place editing are standard ([`interaction-patterns.md`](interaction-patterns.md)).
- **Laptops first for complex work, phones complete** ([Mobile rules](#mobile-rules)).
- **Colour:** system blue for actions, links and the current place; status colours (green, orange, red, indigo) only where there is a status (D-445). Colours come from Apple's system palette (Human Interface Guidelines); only the colour values are used, never Apple's logos, names or assets.
- **Still required** (D-501): `prefers-reduced-motion` honoured, WCAG 2.2 AA contrast (also on glass, gradients and images), visible focus and full keyboard use, plain Indonesian (EYD V), every screen's loading/empty/error/success states, no information by colour alone. The forbidden list is in the `sigrak-ui` skill.

| Still removed (seen in the legacy app) | Use instead |
|---|---|
| Tiny uppercase labels (`text-[9px] uppercase`) | Labels and eyebrows at least 13 px; uppercase only through CSS on eyebrows |
| Icon-only buttons without a name | Icon + text. Icon alone for universal actions (close, search, menu) and dense toolbars, always with `aria-label` and a tooltip |
| A "Kurang 232" badge on every row | Thin progress bar + "Belum lengkap: 232" (D-263). Colour only when late |
| Colour as the only sign of a state | Colour + text or icon |
| `user-scalable=no` | Zoom allowed (accessibility) |
| Tailwind CDN, icon library loaded from a CDN at its latest version | Tailwind through the app's build. Icons and every package pinned and bundled |

## Stack mapping

- **Tokens are CSS custom properties** in `inertia/css/tokens.css`, one set for light (`:root`) and one for dark (`prefers-color-scheme` on `:root:not(.light)`, and `:root.dark`). They follow the shadcn/studio token contract, the same names as `vendor/shadcnstudio/ss-themes/*.json`, so studio `radix` components and blocks work without class changes (D-495). `inertia/css/app.css` maps them into Tailwind's theme (`@theme inline`) with the standard shadcn mapping: `bg-background`, `bg-card`, `text-foreground`, `text-muted-foreground`, `bg-primary`, `border-border`, `border-input`, `ring-ring`, `bg-sidebar-accent`, `rounded-md`/`lg`/`xl` from `--radius`, `shadow-xs`…`shadow-2xl`, plus SIGRAK's `text-success`, `bg-warning-soft`, `text-info`, `bg-destructive-soft`, `bg-overlay`.
- **Names to use:** surfaces `bg-background` (page), `bg-card` (cards, tables, header, bottom navigation), `bg-popover` (menus, dialogs, sheets), `bg-muted` (quiet fills, neutral hover on cards); text `text-foreground`, `text-muted-foreground`, `text-primary` (links); lines `border` (= `border-border`), `border-input` (field edges); selection and menu hover `bg-accent text-accent-foreground`. There are no SIGRAK-only aliases: `text-muted` would be the light fill colour used as text and must never be written. Check contrast after any token change with `node scripts/design-tokens/contrast.mjs`.
- **shadcn/ui (Radix) is the component base; shadcn/studio Pro is the look** (D-390, D-494, D-501). Layout patterns (sidebar, header, tables, forms, modals) are React components themed with the tokens below; the studio's decorative styles (gradients, glass, icon boxes, animated components) are used through SIGRAK's tokens below.
- **shadcn/studio Pro replaces ProUI** as the source of ready-made blocks and components (D-434, D-494). The owner's files are kept whole in `vendor/shadcnstudio/`, exactly as received; there is no CLI registry and no licence key or account email in env or CI. Only the `radix` variants are used, never `base`. A component or block is copied from `vendor/` into `inertia/` when the app uses it and adapted there: tokens from `inertia/css/tokens.css`, Fondasi `ui.md`, copy from `lang/id`, icons through `inertia/components/icon.tsx`. Status colours in studio files (`green-600`, `amber-600`, `sky-600`, `text-white` on `bg-destructive`) become `success`, `warning`, `info` and `destructive-foreground`. Each one is recorded in `THIRD_PARTY_NOTICES.md` (component, where it is used). The names on offer are listed in [`shadcn-studio-catalog.md`](../drafts/shadcn-studio-catalog.md).
- **Internal console (`admin.`)** uses the same tokens. It is staff-only, so it does not have to match the school app pixel for pixel.
- **Icons:** Hugeicons Pro (D-402, D-434) from the owner's licensed files, bundled and self-hosted, 1.5 px stroke, 20 px (24 px in the bottom nav). Only two styles ship: Rounded Stroke for default UI icons (`inertia/icons/hugeicons/rounded-stroke/`) and Rounded Solid for active and selected states (`inertia/icons/hugeicons/rounded-solid/`). Components never import the SVG files directly; every icon comes through `inertia/components/icon.tsx`.
- **Font:** Plus Jakarta Sans, self-hosted through the build (no runtime CDN), with `font-variant-numeric: tabular-nums` in tables.
- **Motion:** the `motion` package (Motion for React, `motion/react`, pinned), the library the studio files use; one `MotionConfig` at the app root (`inertia/components/motion_root.tsx`) whose `reducedMotion` follows the user's *Animasi* switch ([User switches](#user-switches)); durations, easings, springs and variants only from `inertia/lib/motion.ts` and the [motion tokens](#motion). Hand-made animation (maps, canvases, Motion on custom properties) asks `useReducedMotionPreference()` (`inertia/lib/motion_preference.ts`). Page changes use the browser's View Transitions through Inertia (`inertia/app.tsx`, `inertia/lib/page_transitions.ts`).
- **Server-side rendering** (D-503, UX-12): the public site (`inertia/pages/public/`), the sign-in pages (`auth/`) and the error pages (`errors/`) render on the server through Inertia SSR (`config/inertia.ts` `SSR_PAGE_FOLDERS`, entry `inertia/ssr.tsx` with only those folders and their layouts from `inertia/layouts/guest_layouts.ts`) and hydrate in the browser; the signed-in app stays client-rendered (D-389). Code on those pages renders nothing from `window` or `document` and writes no module state during render; browser work goes in effects, heavy blocks in `ClientOnly` ([Client-only blocks](#client-only-blocks)). Scroll-in entrances use `Reveal` (`inertia/components/marketing/parts.tsx`): hidden in the server HTML until hydration, shown at once without JavaScript (`<noscript>` style in `inertia_layout.edge`), never on the first screen's text. Share previews come from `PublicHead` (title, description, canonical, Open Graph).
- **Public site decoration** (`inertia/css/marketing.css`): `bg-grid-fade`, `bg-dots-fade`, `.marketing-orb` (slowly drifting colour fields from `--primary`, `--info` and a category hue), `.marketing-beam` (moving light along a card edge, studio `border-beam`) and `.marketing-shine` (light across the main call to action, studio `shine`); decorative only, behind content, still under reduced motion, hidden in forced colours.
- **Look utilities** (`inertia/css/app.css`): `glass`, `glass-strong`, `glass-blur-sm`, `glass-blur-lg`, `overlay-glass`, `bg-gradient-brand`, `bg-gradient-brand-soft`, `bg-gradient-surface`, `bg-gradient-spotlight`, `bg-gradient-chart-1…5`, `text-gradient`; colours `text-category-1…8`, `bg-category-3/14`, `text-category-other`, `bg-glass`, `border-glass-border`; `shadow-glow`; `ease-standard`, `ease-enter`, `ease-exit` and durations as `duration-(--duration-base)`. Tailwind's `motion-safe:` and `motion-reduce:` follow the *Animasi* switch as well as the device.
- **Logo** (`inertia/components/brand/logo.tsx`, D-515, D-516): `LogoLockup` (mark and the lower-case word "sigrak", for the product itself) and `LogoMark` (the isometric mark alone, at least 24 px); the shell's `Wordmark` and the public site's header use them. The mark's tones are `--logo-front`, `--logo-side-up`, `--logo-side-down` (light `#0068DB`, `#0057B8`, `#004A9C`; dark theme and console sidebar `#409CFF`, `#2F86E8`, `#1F6CC4`); the word takes the text colour. Below 24 px only the flat favicon is used. Source files: `ai/generated/install/img/logo/`.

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
| `--env-staging` (and `-foreground`) | #FFB800, text #1C1C1E | #E0A100, text #000000 | amber, between systemOrange and systemYellow | Staging bar of the staff console only (D-569), with a diagonal stripe and the word "Staging" |

**Info colour:** system indigo. It is a calm, cool colour that is clearly not the primary blue for most readers, and it stays apart from success green for red–green colour blindness (system teal would sit close to green there). It passes AA on white as Apple ships it. Status always comes with a text label, so no reader depends on telling indigo from blue.

**Staging colour:** an amber fill, not a status colour, so the staging bar never reads as a warning about the page (D-569, [admin-panel.md §2](../drafts/admin-panel.md#2-console-shell)). The values are derived here, not taken from Apple: a hue between `--warning` (orange) and `--category-3` (yellow), lighter than `--warning` light so it is a fill, not text. Text on it is 9.81:1 (light) and 9.27:1 (dark), checked by hand; `scripts/design-tokens/contrast.mjs` gains the pair when the token is built. The stripe and the word keep it clear without colour (D-263). Owner to confirm (D-569).

**Charts:** five Apple hues in a fixed order, re-stepped where needed so that neighbouring series stay apart for protanopia, deuteranopia and tritanopia (OKLab ΔE ≥ 15 light, ≥ 17 dark), any two series stay apart for red–green colour blindness (ΔE ≥ 7) and every mark has 3:1 against the card; checked with a colour-blindness palette validator. Charts always carry a legend or direct labels, never colour alone.

### Category hues

Eight category hues for template types, subjects and menu groups (D-503), tokens `--category-1…8` plus the neutral `--category-other` ("Lainnya"). They come from the Apple system hues outside the status families (no green, orange, red or indigo, so a category never looks like a status) and are deepened in light mode and lightened in dark mode until each passes AA as text on the page, cards, popovers and its own 14 % tint (the category icon box and badge). Assign them in this order; with more than 8 categories the first 7 keep their hue and the rest use `--category-other`.

| Token | Light | Dark | Apple source |
|---|---|---|---|
| `--category-1` | #00659A | #64D2FF | systemCyan (light: deeper) |
| `--category-2` | #B50067 | #FF78CD | systemPink, turned toward magenta so it stays apart from `--destructive` |
| `--category-3` | #865600 | #FFD60A | systemYellow (light: deeper) |
| `--category-4` | #8F2EBC | #E581FF | systemPurple (deeper / lighter) |
| `--category-5` | #006C66 | #63E6E2 | systemMint (light: deeper) |
| `--category-6` | #785C37 | #C4A57E | systemBrown (deeper / lighter) |
| `--category-7` | #00697F | #40C8E0 | systemTeal (light: deeper) |
| `--category-8` | #0055D8 | #47AFFF | systemBlue (deeper / lighter); last, because it sits close to `--primary` |
| `--category-other` | #606065 | #AAAAAF | systemGray, "Lainnya" |

AA text in light mode pushes every hue towards the same lightness, so some hues stay close (smallest OKLab ΔE about 4, between `--category-3` and `--category-6` in light mode). That is accepted because D-503 makes the icon and the label the main cue; the hue only reinforces it. Use: `text-category-3` for the icon or label, `bg-category-3/14` for the box or badge fill.

**Context picker markers (staff console, D-569):** the context picker in the top bar marks the active context with a colour dot and a 3 px line under the top bar. The colour only reinforces the icon and the level word ([admin-panel.md §5](../drafts/admin-panel.md#5-context-picker-nasional--wilayah--sekolah-d-565-d-588-d-594)). Owner to confirm (D-569).

| Context | Token | Icon |
|---|---|---|
| Nasional | `--primary` | globe |
| Wilayah | `--category-4` | map |
| Sekolah | `--category-5` | school |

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

The look rows (UX-01) check the category hues, text on the gradients at every stop (sampled in OKLCH as the browser interpolates them) and text on glass over white and black content:

| Pair | Needs | Light | Dark |
|---|---|---|---|
| `category-1` on `background`, `card`, `popover` | 4.5 | 5.67 | 8.11 |
| `category-1` on its 14 % tint over `background`, `card`, `popover` | 4.5 | 4.63 | 5.94 |
| `category-2` on `background`, `card`, `popover` | 4.5 | 5.95 | 5.83 |
| `category-2` on its 14 % tint over `background`, `card`, `popover` | 4.5 | 4.63 | 4.60 |
| `category-3` on `background`, `card`, `popover` | 4.5 | 5.62 | 9.87 |
| `category-3` on its 14 % tint over `background`, `card`, `popover` | 4.5 | 4.62 | 6.95 |
| `category-4` on `background`, `card`, `popover` | 4.5 | 5.73 | 5.91 |
| `category-4` on its 14 % tint over `background`, `card`, `popover` | 4.5 | 4.63 | 4.62 |
| `category-5` on `background`, `card`, `popover` | 4.5 | 5.66 | 9.24 |
| `category-5` on its 14 % tint over `background`, `card`, `popover` | 4.5 | 4.63 | 6.59 |
| `category-6` on `background`, `card`, `popover` | 4.5 | 5.58 | 5.97 |
| `category-6` on its 14 % tint over `background`, `card`, `popover` | 4.5 | 4.62 | 4.61 |
| `category-7` on `background`, `card`, `popover` | 4.5 | 5.66 | 7.01 |
| `category-7` on its 14 % tint over `background`, `card`, `popover` | 4.5 | 4.63 | 5.32 |
| `category-8` on `background`, `card`, `popover` | 4.5 | 5.72 | 5.89 |
| `category-8` on its 14 % tint over `background`, `card`, `popover` | 4.5 | 4.62 | 4.61 |
| `category-other` on `background`, `card`, `popover` | 4.5 | 5.58 | 5.99 |
| `category-other` on its 14 % tint over `background`, `card`, `popover` | 4.5 | 4.63 | 4.61 |
| `primary-foreground` on `gradient-brand` (every stop) | 4.5 | 5.24 | 7.40 |
| `foreground` on `gradient-brand-soft` (every stop) | 4.5 | 15.01 | 11.79 |
| `gradient-text` (every stop) on `background`, `card` | 4.5 | 4.70 | 6.00 |
| `foreground` on `glass` over white and black content | 4.5 | 8.55 | 4.59 |
| `foreground` on `glass-strong` over white and black content | 4.5 | 14.90 | 12.14 |
| `muted-foreground` on `glass-strong` over white and black content | 4.5 | 5.23 | 4.72 |
| `primary` on `glass-strong` over white and black content | 4.5 | 4.59 | 4.77 |

Rules:

- One primary colour for actions per screen.
- Status colours appear only when there is a status (late, failed, incomplete).
- Categories (template types, subjects, menu groups) carry one of 8 fixed category hues in an icon box or badge, with the same hue for the same category everywhere and never a status colour. With more than 8 categories the first 7 keep their hue and the rest are neutral, grouped as "Lainnya" (Admin picks which get a hue). Each category also has its own icon; icon and label are the main cue, colour reinforces it. Labels show in headings, legends and filters; in dense lists the label becomes a tooltip and screen-reader text (D-503).
- Dark mode is its own set, not an inversion.
- Studio blocks that put `text-white` on a colour use the matching `-foreground` token instead (dark mode uses black text on the light status colours).

## Type, space, shape

- **Type scale:** 13 / 15 / 17 / 20 / 24 / 30 px. Reading text is 16 px on phones. Labels are at least 13 px, weight 600, sentence case.
- **Print documents** use the school's print font, Arial (default) or Times New Roman (D-125). The letterhead is an uploaded image (D-031), so its fonts and logo are whatever the school or teacher designed.
- **Math and Arabic:** KaTeX for formulas and fractions; Noto Naskh Arabic (or Amiri) for Arabic text in PAI material.
- **Space:** multiples of 4 px.
- **Radius** (studio scale from `--radius: 0.625rem`): `rounded-sm` 6 px, `rounded-md` 8 px (inputs, buttons, menu items), `rounded-lg` 10 px (menus, small panels), `rounded-xl` 14 px (cards, dialogs), `rounded-2xl` 16 px (top of bottom sheets), `rounded-full` (chips, avatars).
- **Shadow:** the [elevation scale](#elevation): `shadow-xs` on resting cards, inputs and outline buttons, more as a surface rises; a soft primary-tinted glow is allowed on the primary call to action and on focus of hero inputs (D-501).

## Motion

One motion system for the app (D-501), so everything moves alike. Tokens are CSS custom properties in `inertia/css/tokens.css` (for CSS and Tailwind) and the same values in `inertia/lib/motion.ts` (for Motion: `duration`, `ease`, `spring`, `STAGGER`, `staggerDelay()`, the shared `variants` `fadeUp`, `fade`, `scaleIn`, `list` and `listItem`, `press`, `hoverLift`, `shake`); a unit test keeps the two in step.

| Token | Value | Use |
|---|---|---|
| `--duration-instant` | 100 ms | Press feedback, checkbox ticks, colour changes |
| `--duration-fast` | 160 ms | Hover, tooltips, small fades, exits |
| `--duration-base` | 240 ms | Menus, popovers, toasts, expand and collapse |
| `--duration-slow` | 360 ms | Sheets, dialogs, page content, shared elements |
| `--duration-slower` | 600 ms | Hero entrances, chart draws |
| `--duration-count` | 900 ms | Counting numbers |
| `--ease-standard` | `cubic-bezier(0.2, 0, 0, 1)` | Moves within the screen |
| `--ease-enter` | `cubic-bezier(0.05, 0.7, 0.1, 1)` | Things arriving |
| `--ease-exit` | `cubic-bezier(0.3, 0, 0.8, 0.15)` | Things leaving (shorter than the enter) |
| `--stagger` | 40 ms, at most 8 items, the rest at once | Lists and grids appearing |

Springs (Motion, `inertia/lib/motion.ts`):

| Spring | Settings | Use |
|---|---|---|
| `snappy` | stiffness 500, damping 35 | Toggles, tabs indicator (`motion-tabs`, `motion-highlight`), drag drop |
| `smooth` | stiffness 260, damping 30 | Layout animations, reorder, expand, sheets |
| `gentle` | stiffness 140, damping 22 | Hover lift, decorative floats |
| `bouncy` | stiffness 400, damping 17 | Celebrations only (done, all present, streaks) |

- **Page transitions:** Inertia page visits run inside the View Transitions API (`inertia/app.tsx`, `inertia/lib/page_transitions.ts`). The persistent layout (sidebar, header, bottom navigation) stays still; `[data-page-content]` leaves 16 px to the left in `--duration-fast` with `--ease-exit` and the new page arrives from 24 px right in `--duration-slow` with `--ease-enter`. Going back reverses the direction (`html[data-nav-direction="back"]`): the browser's back and forward buttons (Inertia restores those pages without a transition, so the history event is replayed inside one; the Navigation API tells back from forward) and links that call `markBackVisit()`, such as the "Kembali" link of `PageHeader`. **Shared elements** carry a `view-transition-name` from a list row to the detail header (a pupil's avatar and name, a document card): `sharedElementName(kind, id)` from `inertia/lib/motion.ts` on both, `PageHeader titleTransitionName` for the title (first used on Konsol › Sekolah → school). Groups move in `--duration-slow` with `--ease-standard`. Motion's `AnimatePresence` is used inside a page, not to swap whole pages.
- **Layout animations:** Motion `layout` and `layoutId` for reordering, filtering, sorting, expanding rows, moving a tab indicator, a card opening into a sheet. `LayoutGroup` around related lists.
- **Entrances:** content fades up 8 px with `--stagger` on first view (`whileInView`, once); never on every scroll back.
- **Numbers:** stats count up once on first view (`--duration-count`, tabular figures); the final value is in the DOM from the start for screen readers and copying.
- **Feedback motion:** press scale 0.97, hover lift 2 px with `gentle`, a short shake (3 cycles, 4 px) on a failed field, success ticks drawn.
- **Decorative motion:** animated gradients, studio backgrounds (beams, grids, particles), Codex animations and 3D: on public pages, sign-in, empty states, dashboard heroes and celebrations; never behind dense text or tables; paused when off-screen or the tab is hidden.
- **Never:** an interaction that waits for an animation to finish; exits longer than 200 ms; flashing more than 3 times a second; animating layout properties in a loop; motion that moves the thing the user is about to click.

**Reduced motion** (`prefers-reduced-motion: reduce` while *Animasi* is "Ikuti perangkat", or *Animasi* set to "Kurangi"; see [User switches](#user-switches)): Motion's reduced mode turns transform and layout animations off; page changes cross-fade in `--duration-fast` without sliding and shared elements jump; CSS animations and transitions stop (`app.css`); the shimmer skeleton stays still; entrances and staggers show at once; numbers show their final value; decorative loops, parallax, auto-playing carousels and animated backgrounds stop on a still frame; drag and drop drops without the fly-back. Opacity and colour changes up to `--duration-fast` stay, so state changes are still visible.

## User switches

Two switches in Akun > Tampilan (D-503), stored on the server per user with the other display settings (D-285; table `user_settings`, one row per school user or staff member, so the switch works on app. and admin.) and applied before the first paint, so the page never animates first and stops after: the shared Inertia prop `display` (`{ motion, keyboardShortcuts }`) is written by `inertia_layout.edge` as `<html data-motion="device|reduce|full">` in the first HTML (with or without SSR), and `inertia/app.tsx` keeps the attribute and `MotionConfig` in step on every later visit. The *Animasi* row (`inertia/components/display_settings.tsx`, POST `/akun/tampilan`) shows three radio cards with an icon and a one-line hint; choosing one applies it at once as a preview, "Simpan tampilan" stores it, a failed save puts the stored choice back.

| Switch | Choices | Effect |
|---|---|---|
| *Animasi* | "Ikuti perangkat" (default), "Kurangi", "Penuh" | "Ikuti perangkat" follows `prefers-reduced-motion` (`MotionConfig reducedMotion="user"`); "Kurangi" always gives the [reduced-motion fallback](#motion) (`reducedMotion="always"`), even when the device allows motion; "Penuh" plays the full motion (`reducedMotion="never"`) even when the device asks for less. The same choice drives the CSS (`html[data-motion="reduce"]` next to the media query), the [client-only blocks](#client-only-blocks) and the decorative loops. Flashing limits and the "Never" rules of [Motion](#motion) apply under every choice. |
| *Pintasan keyboard* | On (default) / off | Off turns off every single-key shortcut (WCAG 2.1.4); `Mod` shortcuts and `Esc` stay. The row shows the shortcut list, which `?` also opens anywhere ([interaction-patterns.md](interaction-patterns.md#keyboard-shortcuts)). Stored in `user_settings.keyboard_shortcuts` (`display.keyboardShortcuts`); the row is its own small form that saves at once, with a "Lihat daftar pintasan" button (UX-04). |

## Glass and blur

Frosted glass for layers that float over moving content (D-501): the sticky header, bottom navigation, the bulk-action bar, floating toolbars, the command palette and sheet overlays, hero panels over illustrations.

| Token | Light | Dark | Use |
|---|---|---|---|
| `--glass` | `--card` at 72 % | `--card` at 64 % | Glass fill |
| `--glass-strong` | `--card` at 94 % | `--card` at 92 % | Glass that carries body text, muted text, links or controls |
| `--glass-border` | white 60 % | white 10 % | 1 px edge that catches light (`border-glass-border`) |
| `--glass-blur-sm` / `--glass-blur` / `--glass-blur-lg` | 8 / 16 / 28 px, `saturate(180%)` | same | Small chips / bars and menus / big panels |
| `--overlay-glass` | black 24 % + 8 px blur | black 48 % + 8 px blur | Behind dialogs, sheets and the command palette |

- Text on glass meets AA against the glass over the lightest **and** the darkest content that can scroll under it (checked over white and black by `contrast.mjs`). `--glass` carries only main text (`--foreground`: 8.55 light, 4.59 dark) and icons; muted text, links and controls need `--glass-strong`.
- `--glass-strong` was planned at 88 % / 82 %; at those values `--muted-foreground` and `--primary` fall to 4.0–4.6 (light) and 3.4–4.2 (dark) over white or black content, so it is 94 % / 92 % (`--muted-foreground` 5.23 / 4.72, `--primary` 4.59 / 4.77). The blur and saturation still show.
- Utilities `glass` and `glass-strong` set the fill and the blur; the sticky header and the bottom navigation use `glass-strong` (UX-03 shell).
- Fallback: `@supports not (backdrop-filter: blur(1px))` and `prefers-reduced-transparency: reduce` give the solid `--card` (the overlay turns into the solid `--overlay`).
- Glass sits on floating or sticky layers only, not on large scrolling surfaces or on elements that animate their size.

## Gradients

Soft gradients built only from the D-495 colours (D-501), as tokens in `inertia/css/tokens.css`, interpolated `in oklch` and following the theme through the colour tokens; utilities `bg-gradient-brand`, `bg-gradient-brand-soft`, `bg-gradient-surface`, `bg-gradient-spotlight`, `bg-gradient-chart-1…5` and `text-gradient` (plain `--primary` where clipping is missing or in forced colours):

| Token | Built from | Use | Text on it |
|---|---|---|---|
| `--gradient-brand` | `--primary` → `--info` (135°) | Hero panels, the primary feature card, onboarding, celebration surfaces | `--primary-foreground` (white light ≥ 5.24:1, black dark ≥ 7.40:1 at every stop) |
| `--gradient-brand-soft` | `--accent` → `--info-soft` | Section backgrounds, selected feature cards, empty states | `--foreground` |
| `--gradient-surface` | `--card` → `--muted` (180°) | Large cards, sticky panels, bento cells | `--foreground` |
| `--gradient-spotlight` | radial `--primary` 14 % → transparent | Decorative glow behind a hero, a stat or the sign-in card | — |
| `--gradient-chart-1…5` | `--chart-n` 32 % → 0 % (top to bottom) | Area charts and sparklines | — |
| `--gradient-text` | `--primary` → `--info` | Headline words on public pages, at least 24 px | Checked against the background at both stops |

- Status colours never become gradients; a gradient never carries a status.
- Text on a gradient is checked at every stop and over any decoration behind it.
- An animated gradient (slow hue shift or moving spotlight) counts as decorative motion and stops under reduced motion.

## Icon boxes

Icons may sit in soft boxes or circles (D-501). The icon is Hugeicons Pro through `inertia/components/icon.tsx`; it is `aria-hidden` when a text label sits next to it.

| Size | Box | Icon | Use |
|---|---|---|---|
| `sm` | 32 px, `rounded-lg` | 16 px | List rows, menu items, badges |
| `md` | 40 px, `rounded-xl` | 20 px | Cards, stats, settings rows |
| `lg` | 48 px, `rounded-xl` | 24 px | Feature cards, empty states, dashboard tiles |
| `xl` | 64 px, `rounded-2xl` | 32 px | Heroes, onboarding, result pages |

| Tone | Style | Use |
|---|---|---|
| `neutral` | `bg-muted text-foreground` | Default |
| `primary` | `bg-accent text-accent-foreground` | Actions, the current area, selected items |
| `status` | `bg-*-soft text-*` (success, warning, info, destructive) | Only when it shows a status, next to the status text |
| `category` | The category's hue (one of the 8 category hues, see the colour rules) at 14 % fill, icon in that hue | Template types, subjects, menu groups (same hue for the same category everywhere) |
| `brand` | `--gradient-brand` fill, icon in `--primary-foreground`, `shadow-md` | Heroes and the one feature to notice |
| `glass` | `--glass` fill, `--glass-border`, blur | Icons over illustrations or gradients |

Circles (`rounded-full`) for people, steps and avatars' stand-ins; boxes for things and actions. Icons inside boxes meet 3:1 against the box (non-text contrast).

## Eyebrows and badges

- **Eyebrow:** a short line (at most four words) above a heading that names the area or step ("Langkah 2 dari 4", "Asesmen", "Baru"). 13 px, weight 600, `text-primary` or `text-muted-foreground`; uppercase with 0.06 em tracking only through CSS (`uppercase`), so the source stays in sentence case and screen readers read it normally. A `<p>` before the heading inside the same `<hgroup>` or `<header>`, never part of the heading text.
- **Badge:** a pill (`rounded-full`, 13 px, weight 600) for counts, "Baru", "Beta", plan names and categories; status badges use the status tones with text (D-445). Badges may carry an icon and a soft gradient border (`border-beam` style) for a new feature.
- Neither replaces the heading: the heading alone still says what the section is.

## Elevation

| Level | Surface | Shadow | Use |
|---|---|---|---|
| 0 | `--background` | none | Page |
| 1 | `--card` | `shadow-xs` | Resting cards, tables, inputs |
| 2 | `--card` | `shadow-md` | Hovered or dragged-over cards (lift 2 px with `gentle`), bento highlights |
| 3 | `--glass` / `--card` | `shadow-lg` | Sticky header, bottom navigation, bulk-action bar, floating toolbars |
| 4 | `--popover` | `shadow-lg` | Menus, popovers, tooltips, toasts, the drag overlay |
| 5 | `--popover` | `shadow-2xl` + `--overlay-glass` | Dialogs, sheets, the command palette |

The primary call to action may add a soft glow (`shadow-glow`: `0 8px 24px -8px` in `--primary` at 45 %). Dark mode relies more on the lighter surface than on the shadow.

## Layouts

- **App shell (UX-03, D-505)** for app. and admin. (`inertia/layouts/app_layout.tsx`, `console_layout.tsx`, parts in `inertia/components/shell/`):
  - **Sidebar** from 1024 px, 256 px wide (`--sidebar-width`): brand mark and name, grouped menu with uppercase section headings, the active item on `sidebar-accent` with a 3 px `sidebar-primary` bar that slides between items (Motion `layoutId`, `spring.snappy`) and its Rounded Solid icon. It collapses to a 72 px icon rail (`--sidebar-width-collapsed`) with the collapse button at its foot or `Mod+B` (not inside text fields); names become tooltips on the right, headings become thin lines. The choice is stored per person (`user_settings.sidebar_collapsed`, POST `/akun/tampilan/sidebar`) and applied optimistically. The column width animates in `--duration-base` (none under reduced motion).
  - **Console sidebar** is dark in both themes (`.sidebar-console` in `tokens.css`, the dark sidebar values) with a "Konsol tim" tag under the name; tooltips and menus opened from it keep the page theme.
  - **Header:** sticky, `glass-strong`, 56 px. Below 1024 px the brand (console: a menu button opening the menu as a bottom sheet); from 1024 px the breadcrumb (`crumbsFor` in `inertia/lib/navigation.ts`: section › menu item › page title from `PageHeader`). On the right the command palette button (`PaletteTrigger`, shown once UX-04's palette registers), the notification bell (app.: unread Kabar and help replies, D-505), the role switch (≥ 768 px) and the account menu (gradient-initial avatar, name ≥ 640 px).
  - **Bottom navigation** below 1024 px: full-width `glass-strong` bar on the bottom edge with the safe area, at most five slots (the fifth "Lainnya" opens a bottom sheet), 24 px icons with labels, the active slot's pill slides between items.
  - **Page header** (`PageHeader`): optional back link, optional eyebrow (area or step), title (also the tab title and the last breadcrumb), intro, actions on the right (under the title on phones).
  - **Content** up to 1280 px wide (`max-w-7xl`), 16 px side padding on phones, 32 px from 1024 px; only `[data-page-content]` moves on page changes.
- **Bento grids** for Hari Ini, portal summaries, the console home and public feature pages: a 12-column grid with cells of 1×1, 2×1, 1×2 and 2×2; the most important cell is the largest and first in the DOM. Below 640 px the grid becomes one column in DOM order; 640–1024 px two columns.
- **Stats:** a number with its label, a change against the last period (text "naik 12 %" plus an arrow, never colour alone), an optional sparkline (`--gradient-chart-*`) and an icon box. Counting animation as in [Motion](#motion).
- **Multi-pane work screens** (laptop): list on the left, detail in a side sheet or right pane (resizable, studio `resizable`), filters above the list; the selected row stays visible.
- **Reading width:** long text at most about 75 characters a line, left-aligned, even on wide screens.

## Components

Every component starts from its shadcn/studio Pro `radix` version (D-494); the studio file it came from is listed in `THIRD_PARTY_NOTICES.md`. Patterns that span components (palette, tables, drag and drop, autosave) are specified in [`interaction-patterns.md`](interaction-patterns.md).

| Group | Components |
|---|---|
| Actions | Button (primary with optional glow, secondary, soft, outline, ghost, destructive, loading; studio animated buttons such as `shimmer-button` for the one main call to action of a hero), icon button with `aria-label` and tooltip, button group, split button |
| Navigation | App shell (studio `application-shell`, `dashboard-sidebar`), collapsible sidebar with sections, sticky glass header with breadcrumbs, bottom navigation on phones, command palette (cmdk), tabs with a moving indicator (`motion-tabs`), shortcut hints (`kbd`) |
| Forms | Input, Select, Combobox and multi-select (curriculum pickers), date and range pickers, Checkbox and Switch (studio motion variants), Radio cards (wizard choices), Textarea with counter (the optional AI note), input mask (NIK, phone), file upload with drop zone (studio `file-upload`), stepper and multi-step form (studio `multi-step-form`), autosave status |
| Structure | Bento grid, cards with icon boxes, Tabs, Accordion, Resizable panes, Side sheet, Bottom sheet (Vaul), Dialog, Tooltip, Popover, Hover card ([rules](#tooltips-popovers-and-hover-cards)), Context menu |
| Data | Advanced data table (TanStack Table + Virtual: filters, sorting, multi-select with bulk bar, saved views, column settings, density, export) with a card list on phones; charts (shadcn Chart on Recharts, studio `charts-component`; see [Charts](#charts)); statistics and widgets (studio `statistics-component`, `widgets-component`); kanban (studio `kanban-app`); calendar (studio `event-calendar`); timeline |
| Feedback | Toast with "Urungkan", inline error and error summary, banner, result page, Empty state with illustration or icon box, Skeleton (pulse, or shimmer from studio `ui/shimmer-skeleton.tsx` with Motion, still under reduced motion), Progress ("Langkah 2 dari 4", rings), Status chip (text + colour, see [Status labels](#status-labels)) |
| Content engine | Template gallery (bento, category icon boxes), Section editor with autosave and "Perbaiki bagian ini", Revision compare (old/new) with restore, Generation status panel with live progress |
| AI keys | Key row (label, project, last 4, status chip, cooldown time), Add-key sheet with test result and the multi-key consent box |
| TKA exam | Session card, exam card sheet (print), proctor panel (current token with countdown, participant list with status), result table |
| Print | Letterhead upload with A4/F4 preview and resolution warning, "Buat kop otomatis" (D-284), print settings form with margin profiles (D-283) |
| Policy (from P5-04, D-358) | Dasar Kebijakan panel (CP, TP, DPL, principles, rule-set version); Cek Keselarasan lines: **block** (`--destructive`, cannot save), **warning** (`--warning`), **hint** (`--info`), each with an icon and a text label, never colour alone; "Contoh" tag on example defaults (D-353) |

Margin profiles by template (D-283, confirmed by D-445): **Buku administrasi** for book-type documents and Berkas, **Dokumen ajar** for RPM, LKPD and question sets, **Lembar tunggal** for letters and single sheets.

### Built components (UX-02)

Where each component of the table above lives, so screens use these and never hand-made copies. Base components are in `inertia/components/ui/` (snake_case file names), patterns in `inertia/components/patterns/`. Every one is shown with sample data in the components gallery `/komponen` (app., development and test only; screenshots in `docs/screenshots/ux02/`). UI copy of the components is in `common.components.*`.

| Component | File | Notes |
|---|---|---|
| Badge | `ui/badge.tsx` | Solid, secondary, outline, soft, status tones (with text), `new` (brand-gradient edge), `count` |
| Tabs | `ui/tabs.tsx` | Radix Tabs with a Motion `layoutId` indicator (`snappy`); `pill` (segmented) or `line`; 44 px on phones |
| Tooltip | `ui/tooltip.tsx` | `Hint` for the common case; 300 ms delay; only short hints and `kbd` ([rules](#tooltips-popovers-and-hover-cards)) |
| Popover | `ui/popover.tsx` | `ResponsivePopover` becomes a Vaul bottom sheet below 640 px |
| Hover card | `ui/hover_card.tsx` | `HoverPreview`: hover card where the pointer can hover, popover on tap |
| Sheet | `ui/sheet.tsx` | Side sheet on Radix Dialog with the glass overlay; phones use `drawer.tsx` |
| Input, textarea | `ui/input.tsx`, `ui/textarea.tsx` | `controlClass` lives here (re-exported by `form_field.tsx`); textarea grows and counts "12 dari 500 karakter" |
| Input mask, phone | `ui/input_mask.tsx`, `ui/phone_input.tsx` | Masks from `lib/input_mask.ts` (`nik`, `nisn`, `npsn`, `postalCode`, `time`); phone grouped `0812-3456-7890` with the server's own formatter |
| Select | `ui/select.tsx` | Radix Select, tick on the chosen item |
| Combobox, multi-select, autocomplete | `ui/combobox.tsx`, `ui/multi_select.tsx`, `ui/autocomplete.tsx` | One ARIA listbox (`ui/option_list.tsx`); search ignores case and accents and reads `keywords` (`lib/option_filter.ts`); `name` posts hidden inputs |
| Checkbox, switch, radio | `ui/checkbox.tsx`, `ui/switch.tsx`, `ui/radio_group.tsx` | Studio motion variants; indeterminate checkbox; `RadioCard` for wizard choices; 44 px hit areas |
| Calendar, date pickers | `ui/calendar.tsx`, `ui/date_picker.tsx` | react-day-picker 10, Indonesian locale, weeks from Senin; values `YYYY-MM-DD`; shown as "25 November 2026"; sheet on phones |
| Kbd | `ui/kbd.tsx` | `Shortcut keys="Mod+S"`: ⌘ on Apple, Ctrl elsewhere |
| Avatar | `ui/avatar.tsx` | Initials fallback (no placeholder photos), `AvatarGroup` with "+n" |
| Accordion, collapsible | `ui/accordion.tsx`, `ui/collapsible.tsx` | Height animation in `--duration-base`; `variant="card"` |
| Context menu | `ui/context_menu.tsx` | Styled like the dropdown menu; never the only path to an action |
| Scroll area | `ui/scroll_area.tsx` | `focusable` when nothing inside takes focus |
| Resizable panes | `ui/resizable.tsx` | Built in (no extra package): WAI-ARIA window splitter, pointer and arrow keys, minimum sizes |
| Progress, ring | `ui/progress.tsx` | `Progress` and `CircularProgress`, status tones, fill at once under reduced motion |
| Stepper | `ui/stepper.tsx` | Data-driven; "Langkah 2 dari 4", `aria-current="step"`, done steps clickable |
| Breadcrumb | `ui/breadcrumb.tsx` | `Breadcrumbs` folds the middle into a "…" menu; phones show the last two places |
| Separator, alert | `ui/separator.tsx`, `ui/alert.tsx` | Separator with a label ("atau"); alert with status icon, title and actions |
| Icon box | `patterns/icon_box.tsx` | Sizes and tones in `icon_box_tones.ts`; `categoryTone(index, total)` applies the 8-hue rule (D-503) |
| Eyebrow | `patterns/eyebrow.tsx` | `<p>` before the heading; uppercase by CSS only |
| Stat card | `patterns/stat_card.tsx` | `CountUp` counts once in view; final value at once under reduced motion and always in the DOM |
| Bento grid | `patterns/bento_grid.tsx` | `BentoGrid` / `BentoCell` (`1x1`, `2x1`, `1x2`, `2x2`; `card`, `gradient`, `brand`); 4 / 2 / 1 columns |
| Autosave status | `patterns/autosave_status.tsx` | Display only (`dirty`, `saving`, `saved`, `offline`, `error`); the autosave logic comes with UX-06 |
| Data table | `data_table/data_table.tsx` | UX-05: toolbar, filters and chips, multi-sort, columns (show, order by drag or buttons, resize, pin), density, saved views, URL state, selection with the glass bulk bar, phone cards; API in [interaction-patterns.md](interaction-patterns.md#data-tables) "Built (UX-05)" |

### Tooltips, popovers and hover cards

Three floating layers with different jobs (D-503). All sit at elevation 4, may use the glass tokens (`--glass-strong` when they carry text), keep 8 px collision padding from the viewport edge and flip or shift instead of being cut off.

| Layer | Opens on | Holds | On phones |
|---|---|---|---|
| **Tooltip** (Radix Tooltip) | Hover and keyboard focus, after about 300 ms (`delayDuration` 300; moving between tooltips opens the next at once); closes on `Esc`, blur or pointer leave | Only a short, non-essential hint: the name of an icon-only button, a truncated label, a shortcut shown as `kbd` ("Simpan `Mod+S`") | Not shown (touch screens do not hover), so nothing in it may be needed |
| **Popover** (Radix Popover) | Click or tap on its trigger | Interactive or longer content: small forms, one filter, details, a colour or date choice | A bottom sheet (Vaul) when the content is wider than about 320 px; a small popover stays a popover |
| **Hover card** (Radix HoverCard) | Hover on laptops only (`(hover: hover) and (pointer: fine)`), same delay as tooltips | A rich preview of a linked record: a person, a school, a document | A tap opens the same preview as a popover or bottom sheet |

- A tooltip never holds controls, links or the only copy of information. An icon-only button still has its own `aria-label`; the tooltip is linked with `aria-describedby` (Radix does this) and repeats or extends it.
- A popover moves focus into itself on open, closes on `Esc` or an outside click and returns focus to its trigger; the trigger carries `aria-expanded` and `aria-controls`.
- A hover card is a shortcut, not the only path: its trigger is a link to the full record, and screen-reader and keyboard users get the same content there.
- Motion: fade and scale from the trigger side in `--duration-fast` (tooltip) or `--duration-base` (popover, hover card); under reduced motion a fade only.

### Charts

| Where | Library | Notes |
|---|---|---|
| App dashboards, score analysis, portal summaries, charts in teaching content (app and exam client) | **Recharts** through the shadcn Chart component, as the studio blocks use it | The standard. Colours only from `--chart-1…5` (and the category hues for categories); `ChartTooltip`, `ChartLegend` or direct labels always present |
| Heavy charts Recharts does not cover well: calendar heatmaps, sankey, gauges, thousands of points | **Apache ECharts** | Imported lazily only on the pages that need it, as a [client-only block](#client-only-blocks); themed from the same tokens |
| Charts in generated PDFs | **Typst's own plotting** | Drawn server-side by the PDF pipeline (D-450); no browser chart library |

ApexCharts is no longer used (D-503). Every chart has a title, a legend or direct labels (never colour alone), a text summary or data table for screen readers, an empty and a loading state, and draws once with `--duration-slower` (no draw under reduced motion).

### Client-only blocks

3D (three.js, react-three-fiber, cobe), MapLibre maps and canvas charts (ECharts) never render on the server (D-503). Under Inertia SSR each one sits in one shared `ClientOnly` wrapper (`inertia/components/client_only.tsx`, UX-12: `load` a dynamic import, `poster`, `aspectRatio`, `needsWebgl`; the block receives `reducedMotion`, `active` and `onFail`; first user: the home hero globe, `inertia/components/marketing/hero_globe.tsx`):

1. **Poster first.** The server and the first paint show a poster of a fixed aspect ratio (`aspect-ratio` on the box): a still image of the scene, map or chart, or a skeleton of the same shape. No layout shift when the live block replaces it.
2. **Lazy import near the viewport.** After hydration the heavy chunk is imported with a dynamic `import()` only when the block comes near the viewport (`IntersectionObserver` with a margin of about one screen), never on page load.
3. **Capability check.** 3D and maps start only when WebGL is available (a `webgl2`, else `webgl`, context can be created); otherwise the poster stays with a short note if the block carries information.
4. **Reduced motion.** When motion is reduced ([User switches](#user-switches)) the block shows a still frame: no auto-rotation, no camera flights, no animated globe; the user may still drag or zoom on purpose.
5. **Errors.** An error boundary around the live block falls back to the poster; a lost WebGL context does the same.
6. **Cost while running.** react-three-fiber uses `frameloop="demand"` (or pauses its loop) and renders only on change; any scene stops rendering when offscreen or when the tab is hidden; the device pixel ratio is capped (`dpr={[1, 2]}`).
7. **Clean up.** On unmount, geometries, materials, textures, the renderer and the map instance are disposed so GPU memory is released.
8. **Bundle.** These libraries stay out of the SSR bundle and out of the main client chunk (imported only inside the lazy chunk); the `ClientOnly` wrapper is the only place that imports them.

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

Laptops first for complex work, a complete experience on phones (D-501).

- **Laptop first** for large-screen work: timetables, data tables, document and RPM editors, planning, analysis, imports and the console are designed at 1280–1440 px first (multi-pane, dense tables, shortcuts, side sheets) and must still work at 1024 px.
- **Phones complete** for what people do on them: Hari Ini, Di Kelas (kehadiran, jurnal, catatan), reading documents, approvals, Kabar, notifications and the chatbot are designed for the phone as carefully as for the laptop.
- Complex editors on a phone open read-only with the simple edits available and a note that the full editor works best on a laptop, on the same URL. Never a dead end, never a broken layout, never a feature that silently disappears.
- Touch targets are at least 44 px.
- On phones the five teacher menus are a glass bottom nav. On laptops the same order is a sidebar.
- Tables become card lists below 640 px; filters open in a bottom sheet; multi-select starts from a "Pilih" button.
- Forms are one column, and the main action button sticks to the bottom of the screen.
- Wizards show one step per screen, with "Kembali" and the next action always visible.
- Dialogs and side sheets become Vaul bottom sheets; every gesture (swipe, long-press, drag) has a button alternative.
- Di Kelas screens must work one-handed: large rows and an "all present" default.

## Game runtime style

Games (Quiz Battle and later ones) are played by children on a projector or a phone. They get **their own style**, separate from the app shell:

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
