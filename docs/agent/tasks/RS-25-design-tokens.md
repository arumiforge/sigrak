# RS-25 — Design tokens: shadcn/studio contract, Apple system colours (D-495)

Status: done · Branch: `rs/rs-25-design-tokens` · Depends on: RS-23

## Goal
Replace SIGRAK's old token set with the shadcn/studio token contract, coloured from Apple's system palette, in a modern minimal studio style.

## Scope
1. `inertia/css/tokens.css` and `inertia/css/app.css`: full shadcn/studio contract in OKLCH for light and dark (`:root`, `prefers-color-scheme`, `.dark`, `.light`), plus status tokens; Tailwind `@theme` mapping.
2. Migrate every use of the old names across `inertia/` (classes and CSS variables) to the new ones; no aliases left.
3. WCAG AA for every text pair; list each deviation from Apple's values.
4. Update `docs/final/design-system.md` (Direction, Colour tokens, Type/space/shape), `.claude/skills/sigrak-ui/SKILL.md` and `docs/fondasi/README.md` if a copied rule changes.
5. Screenshots before/after at 360 and 1280 px, light and dark.

## Result
Done 2026-11-29.

- **Tokens** (`inertia/css/tokens.css`): the full studio contract in OKLCH (background, foreground, card, popover, primary, secondary, muted, accent, destructive, border, input, ring, chart-1…5, sidebar-*, radius 0.625rem, shadow-2xs…2xl as in the studio themes) plus `destructive-foreground`/`-soft`, `success`, `warning`, `info` (each with `-foreground` and `-soft`), overlay, shimmer and the shell sizes; light, `prefers-color-scheme` dark and `.dark`. Grouped style: page #F2F2F7 / #000000, cards #FFFFFF / #1C1C1E, menus and dialogs #2C2C2E in dark. Primary systemBlue, success systemGreen, warning systemOrange, destructive systemRed, info systemIndigo (calm, clearly not green for red–green colour blindness, passes on white as shipped), greys from systemGray…systemGray6 and the label colours. Charts: blue, orange, teal, pink, purple, re-stepped and checked with a colour-blindness validator.
- **Contrast:** every text pair ≥ 4.5:1 and every field edge, focus ring and chart mark ≥ 3:1, light and dark. New `scripts/design-tokens/contrast.mjs` prints the table (and `--markdown` for the doc) and exits 1 on a failing pair or when the two dark sets drift apart. Deviations from Apple's values (light primary #0068DB, light secondary text #636366, light green #037D2E, light orange #A05C01, Apple's increased-contrast red #D70015 / #FF6961 and dark blue #409CFF with black text, dark indigo #8890FF, field edge #8A8A8E, charts) are listed with ratios in `docs/final/design-system.md`.
- **Mapping and migration:** `app.css` uses the standard shadcn `@theme inline` names, radius `sm/md/lg/xl` from `--radius`, shadows from the tokens, and no longer scans `docs/` or `.claude/`. 933 replacements in 116 files of `inertia/` and `resources/views/` (367 `text-muted`, 107 `bg-surface`, 80 `text-brand-strong`, 42 `text-text`, 42 `bg-brand-tint`, …, 37 CSS variables), StatusChip tones renamed to `success`/`warning`/`destructive`/`primary` (about 80 call sites), the email template and the trial map colours (sequential blue ramp) moved to the new values. A grep for the old classes and variables in `inertia/` and `resources/views/` finds nothing, and the built CSS has no `text-muted`, `bg-surface`, `brand`, `ok`/`warn`/`danger` rules.
- **Look:** cards and panels `rounded-xl` with `shadow-xs` (60 hand-built panels too), inputs and outline buttons `shadow-xs`, secondary button grey (`bg-secondary`), ghost and menu hover on `accent`, menus/dialogs/sheets on `popover`, the sidebar on the `sidebar-*` tokens. Icons in tinted circles removed on the console home, the empty state and the error page (sigrak-ui "never" list).
- **Docs:** design-system.md Direction, Stack mapping (studio files in `vendor/`, copied, no CLI), Colour tokens with deviations and contrast, Type/space/shape; the Indonesian `docs/pdf/src/design-system.md` and `docs/pdf/design-system.pdf` rebuilt; `sigrak-ui` skill names the tokens and look; `ai/style-guide.md`, the SVG template, brief 003 and `ai/tools/check_assets.py` use the new token names and page colours. `docs/fondasi/README.md` unchanged: no copied Fondasi rule changes meaning (ui.md already allows a soft shadow and leaves colours to the app).
- **Screenshots:** `docs/screenshots/rs25/` (40 files, README). Peta uji coba shows its "map files not built" state (no Docker in the session).
- **Open for the owner:** briefs 001, 002 and 004 (still `requested`) ask Codex for a teal accent, teal logo and the old page colours (#151B19); they need a decision on the new blue before Codex runs them. `scripts/docs-pdf/print.css` still uses teal headings in the developer PDFs.
- Checks: eslint, tsc (app and inertia), prettier, `node ace db:app-login`, `pnpm test` (628 passed), `node ace build`.
