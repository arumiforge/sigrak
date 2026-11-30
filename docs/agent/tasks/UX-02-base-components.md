# UX-02 — Base components from studio

Status: done · Branch: `ux/ux-02-base-components` · Depends on: UX-01, D-494, D-501, D-503 · Plan: [`docs/drafts/ui-overhaul-plan.md`](../../drafts/ui-overhaul-plan.md)

## Goal

Replace or add the base components with their shadcn/studio Pro `radix` versions in `inertia/components/ui/`, and add the shared patterns `IconBox`, `Eyebrow`, `StatCard` (counting number), `BentoGrid` and `AutosaveStatus` in `inertia/components/patterns/`, so the area tasks (UX-03 onwards) build screens from one set.

## Scope

Badge, tabs (motion), tooltip, popover, hover card (shadcn Radix, studio has none), sheet, select, combobox, multi-select, autocomplete, checkbox and switch (motion), radio group, input, textarea, input mask, phone input, kbd, avatar, accordion, collapsible, context menu, scroll area, resizable, progress and circular progress, stepper, calendar and date picker, breadcrumb, separator, alert; the five patterns; `react-day-picker` (+ `date-fns`); Hugeicons only; Indonesian copy; tests; a components showcase with screenshots.

## Result

Done 2026-11-30.

- **Package:** `react-day-picker` 10.0.2 (published 2026-09-30, latest) and `date-fns` 4.4.0 (latest stable), exact pins; `@date-fns/tz` 1.5.0 comes with react-day-picker. Listed in `THIRD_PARTY_NOTICES.md`. Luxon stays for app date logic.
- **Base components** (`inertia/components/ui/`, snake_case): `badge`, `tabs`, `tooltip`, `popover` (+ `ResponsivePopover`: bottom sheet below 640 px), `hover_card` (+ `HoverPreview`: popover on touch), `sheet`, `select`, `combobox`, `multi_select`, `autocomplete`, `option_list` (shared ARIA listbox), `checkbox`, `switch`, `radio_group` (+ `RadioCard`), `input` (+ `InputGroup`, `controlClass`), `textarea` (grows, counter), `input_mask`, `phone_input`, `kbd` (+ `Shortcut`), `avatar` (+ `AvatarGroup`, `initials`), `accordion`, `collapsible`, `context_menu`, `scroll_area`, `resizable`, `progress` (+ `CircularProgress`), `stepper`, `calendar`, `date_picker` (+ `DateRangePicker`), `breadcrumb` (+ `Breadcrumbs`), `separator`, `alert`. Table of what is where: `design-system.md` "Built components (UX-02)".
- **Patterns** (`inertia/components/patterns/`): `icon_box` with `icon_box_tones.ts` (4 sizes; neutral, primary, 4 status, 8 category hues, `category-other`, brand, glass; `categoryTone(index, total)` for the 8-hue rule), `eyebrow`, `stat_card` (+ `CountUp`), `bento_grid` (`BentoGrid`, `BentoCell`), `autosave_status`.
- **Plain logic for tests** (`inertia/lib/`): `count_up.ts`, `input_mask.ts`, `option_filter.ts`, `panel_sizes.ts`, `phone.ts` (re-exports `app/accounts/phone.ts`, which gains `formatPhoneInput`), and `isoToLocalDate`/`localDateToIso` in `dates.ts`. ESLint allows the `app/accounts/phone` import in the browser (no imports of its own).
- **Icons:** ten Hugeicons Rounded Stroke names added to `icon.tsx` (`minus`, `unfold`, `drag-handle`, `arrow-up`, `arrow-down`, `cloud-upload`, `offline`, `phone`, `keyboard`, `chart-up`). No lucide anywhere.
- **Copy:** `common.components.*` (shared, so every page can use the components); gallery copy in its own namespace `dev_gallery` (loaded only on that route).
- **Callers:** no existing API changed. `controlClass` moved from `patterns/form_field.tsx` to `ui/input.tsx` and is re-exported from `form_field.tsx`, so its 29 callers stay as they are. `dropdown_menu.tsx` (RS-28 phone sub-menu) untouched. No UX-12 page (`inertia/pages/public|auth`) touched.
- **Gallery:** `/komponen` on app. (`start/routes/dev.ts`, page `inertia/pages/dev/components.tsx`), registered only when not in production (staging runs in production mode, so not there either), signed-in school users. Shows every component and pattern with sample data.
- **Screenshots:** `docs/screenshots/ux02/` (22 files, README): gallery, combobox, multi-select, date picker and sheet at 360 and 1280 px in light and dark, tooltip at 1280. Checked at 360 px: no horizontal scroll.
- **Tests:** `tests/unit/ui_components.spec.ts` (icon box sizes and tones from tokens only, the 8 category hues and "Lainnya", category tokens present; count-up duration equals `--duration-count`, final value at once under reduced motion, rise and exact end; masks; search and keyboard skipping; panel resizing with minimums; date round-trip and "25 November 2026"), `tests/unit/phone.spec.ts` (`formatPhoneInput`), `tests/functional/dev_gallery.spec.ts` (gallery renders with its copy, guests go to sign in).
- **Checks:** `pnpm lint`, `pnpm typecheck`, `node ace test`, `pnpm build`, `node scripts/design-tokens/contrast.mjs`, `pnpm exec prettier --check .` pass.

## Choices made (no decision needed; listed for review)

- **No extra packages beyond the plan.** Studio's combobox/autocomplete (Base UI), multi-select (cmdk), phone input (react-phone-number-input), input mask (use-mask-input), resizable (react-resizable-panels) and stepper (@stepperize/react) need packages UX-02 did not list. Their look and structure are kept; the behaviour is rebuilt on Radix Popover and plain React (WAI-ARIA combobox/listbox, window splitter). cmdk comes with UX-04 for the palette; the combobox can move onto it then if wanted.
- **Tabs** keep studio's moving indicator but run on the Radix Tabs primitive instead of studio's hand-made buttons (arrow keys, `aria-selected`, `aria-controls`).
- **Phone input** takes Indonesian mobile numbers only (no country list), formats as typed with the same code the server uses to display numbers.
- **Masks:** NIK, NISN stay unbroken digits (as on KTP/Dapodik); NPSN allows a leading letter.
- **Combobox and multi-select stay popovers on phones** (they follow the field's width and keep the on-screen keyboard usable); the date pickers use the bottom sheet on phones because the calendar is wider than 320 px (D-503).
- **Reduced motion:** Motion's reduced mode only stops transforms, so progress fills, the count-up and the bento entrance check `useReducedMotionPreference()` and show the final state at once.
- **Gallery** sits behind sign-in inside the app shell (real context for screenshots) and is never registered in production; its chunk is still in the production bundle through the page glob but cannot be reached.

## Follow-ups

- Translate the new `design-system.md` "Built components" section into `docs/pdf/src/` and rebuild the PDF.
- Move existing hand-made inputs, selects, textareas, checkboxes, radios and tab bars to the new components (UX-06 forms, UX-10 school pages).
- UX-06: the autosave state machine behind `AutosaveStatus`.
- UX-04: shortcuts registry may reuse `Shortcut`/`keyLabel` from `ui/kbd.tsx`.
