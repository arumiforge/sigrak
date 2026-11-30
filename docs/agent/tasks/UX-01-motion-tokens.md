# UX-01 — Motion system, look tokens, page transitions

Status: done · Branch: `ux/ux-01-motion-tokens` · Depends on: D-501, D-503, D-495 · Plan: [`docs/drafts/ui-overhaul-plan.md`](../../drafts/ui-overhaul-plan.md)

## Goal

The foundation of the UI overhaul: Motion with one motion system, the look tokens of `design-system.md` (motion, glass, gradients, elevation glow, 8 category hues), the *Animasi* switch stored per person and applied before the first paint, page transitions with direction and shared elements, reduced-motion and reduced-transparency fallbacks, contrast checks for the new tokens, the browser target with the unsupported-browser notice, and the shimmer skeleton back on the studio component with Motion.

## Scope (from the plan, adjusted by D-503)

1. `motion` pinned (latest stable at least a day old), in `THIRD_PARTY_NOTICES.md`.
2. Tokens in `inertia/css/tokens.css` and the Tailwind theme in `inertia/css/app.css`; category hue tokens documented in `design-system.md`.
3. `inertia/lib/motion.ts`: springs, durations, stagger, shared variants.
4. `MotionConfig` driven by *Animasi* (Ikuti perangkat → `user`, Kurangi → `always`, Penuh → `never`) and `html[data-motion]` before the first paint.
5. *Animasi* in Akun > Tampilan stored per user; *Pintasan keyboard* storage only if trivial; `data-model.md` row.
6. Page transitions: back/forward direction, shared elements, reduced motion and `prefers-reduced-transparency` fallbacks.
7. `contrast.mjs`: text on `--gradient-brand` stops, on glass over the lightest and darkest content, category hue pairs.
8. Browserslist and the unsupported-browser notice (`web-baseline.md` §6).
9. Skeleton shimmer on studio `ui/shimmer-skeleton.tsx` with Motion.

## Result

Done 2026-11-30.

- **Package:** `motion` 14.14.0 (published 2026-11-13, latest on npm), exact pin; `THIRD_PARTY_NOTICES.md` has a new "Front-end libraries" table and the shimmer skeleton line.
- **Tokens** (`tokens.css`): `--duration-instant…count`, `--ease-standard/enter/exit`, `--stagger`; `--glass`, `--glass-strong`, `--glass-border`, `--glass-blur-sm/-/lg`, `--overlay-glass`, `--overlay-blur`; `--gradient-brand`, `-brand-soft`, `-surface`, `-spotlight`, `-text`, `-chart-1…5` (interpolated in OKLCH, following the theme through the colour tokens); `--shadow-glow`; `--category-1…8` and `--category-other` in light and both dark blocks. **Theme and utilities** (`app.css`): colours `category-*`, `glass*`, `overlay-glass`; `ease-*`; `shadow-glow`; utilities `glass`, `glass-strong`, `glass-blur-sm/lg`, `overlay-glass`, `bg-gradient-*`, `text-gradient`, each with a solid or plain fallback (`@supports not (backdrop-filter)`, `prefers-reduced-transparency`, forced colours). Tailwind's `motion-safe:`/`motion-reduce:` are redefined to follow `html[data-motion]` as well as the device. The header (app and console) and the bottom navigation use `glass-strong` until UX-03.
- **Motion library** `inertia/lib/motion.ts`: modes and the `reducedMotionFor`/`isMotionReduced` mapping, `duration`, `ease`, `spring` (snappy, smooth, gentle, bouncy), `STAGGER`/`staggerDelay` (8-item cap), `transition`, `variants` (`fadeUp`, `fade`, `scaleIn`, `list`, `listItem`), `press`, `hoverLift`, `shake`, `sharedElementName`. Only type imports from Motion, so the unit test loads it in Node.
- ***Animasi* switch:** table `user_settings` (one row per school user or staff member, CHECK exactly one owner, `motion` CHECK `device|reduce|full`, `keyboard_shortcuts` default true), model `UserSetting`, `app/accounts/display_settings.ts`, `DisplaySettingsController` on POST `/akun/tampilan` for app. and admin., `displaySettingsValidator`. Shared prop `display` (`{ motion, keyboardShortcuts }`, defaults for guests, pupils and a failed read). `inertia_layout.edge` writes `<html data-motion>` from the page props, so it is in the first HTML with or without SSR. Browser side: `inertia/lib/motion_preference.ts` (store, `useMotionMode`, `useReducedMotionPreference`, `motionIsReduced`), `inertia/components/motion_root.tsx` (`MotionConfig` with the mapping and the standard transition), `inertia/app.tsx` syncs on every `navigate`. UI: `inertia/components/display_settings.tsx` on Akun (app) and Konsol › Akun: three radio cards with an icon box, hint and tick, applied at once as a preview, "Simpan tampilan" stores it, a failed save reverts. Copy in `common.display.*`. The boundary map now uses `useReducedMotionPreference()`.
- ***Pintasan keyboard*:** storage only (`user_settings.keyboard_shortcuts`, `display.keyboardShortcuts`); the Akun row and the shortcuts are UX-04's.
- **Page transitions** (`inertia/lib/page_transitions.ts`, `app.css`): every full page visit runs in a view transition (also under reduced motion, where the CSS makes it a 160 ms cross-fade and shared elements jump). Forward: out 16 px left in `--duration-fast`/`--ease-exit`, in from 24 px right in `--duration-slow`/`--ease-enter`; back reverses (`html[data-nav-direction]`). Back/forward buttons: Inertia restores history without a transition, so the popstate is held, a transition started and the event replayed to Inertia inside it (Navigation API index tells back from forward; 1.5 s safety). `markBackVisit()` marks a link as going back; `PageHeader`'s back link uses it. Shared elements: `sharedElementName(kind, id)` and `PageHeader titleTransitionName`, first used on Konsol › Sekolah → school name.
- **Contrast** (`scripts/design-tokens/contrast.mjs`): new rows for each category hue on page/card/popover and on its 14 % tint, `primary-foreground` on `--gradient-brand` and `foreground` on `--gradient-brand-soft` at every OKLCH stop, `--gradient-text` on page and card, and `foreground`/`muted-foreground`/`primary` on `--glass`/`--glass-strong` composited over white and black. All pass; table in `design-system.md`.
- **Browsers:** `browserslist` in `package.json` (last 2 Chrome, Edge, Firefox, Safari major, iOS major, Samsung, Chrome Android); Vite `build.target` floor `chrome136, edge136, firefox145, safari26, ios26`. Unsupported browsers: a hidden notice in `inertia_layout.edge` with an old-style nonced feature test (View Transitions, OKLCH, `color-mix`, `:has()`, container queries, `backdrop-filter`), copy `common.browser.*`, links to Chrome, Firefox, Edge and a line for Safari.
- **Shimmer:** `inertia/components/ui/shimmer_skeleton.tsx` copied from studio `ui/shimmer-skeleton.tsx` (`radix`) with Motion on `--shimmer-x`, SIGRAK fill and light, still under reduced motion; `Skeleton variant="shimmer"` renders it; the CSS shimmer utility is gone. Vendor file untouched.
- **Docs:** `design-system.md` (stack mapping, look utilities, category hues table, contrast look rows, motion library, page transitions, reduced motion, user switches storage and flow, glass values and fallbacks, gradient utilities, glow), `data-model.md` (`user_settings` row), plan marked done, screenshots `docs/screenshots/ux01/` (22 files, README).
- **Tests:** `tests/unit/motion.spec.ts` (mode mapping, unknown values, server/browser modes equal, durations equal to `tokens.css`, stagger cap, shared names) and `tests/functional/accounts/display_settings.spec.ts` (default, save and change one row, `<html data-motion>` and the notice in the first HTML, refused value, guests, staff on admin. apart from school users).
- **Checks:** `pnpm lint`, `pnpm typecheck`, `node ace test` (716 passed), `pnpm build`, `node scripts/design-tokens/contrast.mjs`, `pnpm exec prettier --check .` pass.
- **Keyboard path (Akun › Tampilan, by construction, not walked in a browser):** native radio inputs inside labels, so Tab reaches the group, the arrows move between the three choices (each previews), Tab goes on to "Simpan tampilan"; the card shows the focus ring through `has-focus-visible`. A recorded keyboard walk is left for UX-03, when the shell around it changes.

## Choices made (no decision needed; listed for review)

- `--glass-strong` is 94 % (light) / 92 % (dark) instead of the planned 88 % / 82 %: at the planned values muted text and links fail AA over white or black content. `--glass` carries main text and icons only.
- Category hues avoid the status families (green, orange, red, indigo); order cyan, pink (toward magenta), yellow, purple, mint, brown, teal, blue (blue last, close to the primary). Light-mode AA makes some neighbours close (smallest ΔE about 4); icon and label stay the main cue (D-503).
- Display settings live in a new `user_settings` table (the data model's "User settings" record), shared by school users and staff, instead of columns on `users`.
- The *Animasi* row previews a choice at once and stores it with a button (no autosave), like the other Akun sections.
- Page transitions also run under reduced motion, as a short cross-fade (the design system's fallback), instead of being skipped as before.

## Follow-ups

- Done (branch `docs/ux-01-pdf`): translate the changed `design-system.md` and `data-model.md` sections into `docs/pdf/src/` and rebuild the two PDFs.
- UX-04: the *Pintasan keyboard* row in Tampilan (the storage and prop are ready).
- UX-03: the shell redesign replaces the interim `glass-strong` header and bottom navigation.
