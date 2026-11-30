# RS-35 — Align the docs with the D-503 UI choices

Status: done · Branch: worktree branch, integrated into `rs/rs-35-ui-choices` · Depends on: D-503 (RS-35 interview), D-501, D-494

## Goal

Bring the current docs and the `sigrak-ui` skill in line with D-503: Recharts replaces ApexCharts (ECharts only for heavy charts, Typst plotting in PDFs), tooltip / popover / hover card rules, the client-only pattern for 3D, maps and canvas charts under Inertia SSR, the *Animasi* and *Pintasan keyboard* switches, and category colours. Docs only; no app code.

## Scope

1. ApexCharts and the old studio CLI-registry wording out of `docs/final/content-engine.md`, `ifp-classroom.md`, `developer-handbook.md` (plus any other current doc or skill) and their translations.
2. `docs/final/design-system.md`: tooltips, popovers and hover cards; client-only blocks; user switches; charts. Mirror into `docs/final/interaction-patterns.md`.
3. `.claude/skills/sigrak-ui/SKILL.md`: short lines for the fixed choices.
4. Rebuild the five PDFs; run `check.cjs`.

## Result

Done 2026-11-30.

- **`docs/final/content-engine.md`:** library table now lists Recharts (shadcn Chart) for item stimuli, score analysis and portal summaries in the app and exam client, Typst plotting for PDFs, and Apache ECharts lazy-loaded only for heavy charts.
- **`docs/final/ifp-classroom.md`:** Diagram Data on Recharts (D-503).
- **`docs/final/developer-handbook.md`:** libraries line lists three.js / react-three-fiber / cobe, KaTeX, Recharts (+ ECharts lazily), Motion, cmdk, dnd-kit, TanStack Table/Virtual, Hugeicons Pro, Plus Jakarta Sans, the Arabic font, client-only rendering of 3D, maps and canvas charts, Typst plotting for PDFs; the CLI-registry sentence replaced by D-494 (files whole in `vendor/shadcnstudio/`, `radix` variants copied into `inertia/` and adapted, no CLI, licence outside the repository); links to `interaction-patterns.md` in that line and the docs table; Recharts and D-494/D-503 in the stack table.
- **`docs/final/design-system.md`:** new sections *User switches* (Animasi: Ikuti perangkat → `reducedMotion="user"`, Kurangi → `"always"`, Penuh → `"never"`, plus `html[data-motion]` set before first paint; Pintasan keyboard), *Tooltips, popovers and hover cards* (when each, touch, bottom sheet above ~320 px, `kbd`, `aria-describedby`, focus, ~300 ms delay, 8 px collision padding, glass allowed), *Charts* (Recharts via shadcn Chart, ECharts lazy for heavy charts, Typst for PDFs, no ApexCharts) and *Client-only blocks* (ClientOnly wrapper, fixed-ratio poster, lazy import near viewport, WebGL check, reduced-motion still frame, error boundary, `frameloop="demand"` and pause offscreen, DPR cap, dispose on unmount, out of the SSR bundle). The reduced-motion paragraph and the Motion stack line now follow the *Animasi* switch (the old "Kurangi animasi" wording is gone); the `category` icon box tone uses the 8 category hues instead of `--chart-n`; Components table links the new rules.
- **`docs/final/interaction-patterns.md`:** Charts row in Libraries; the *Pintasan keyboard* switch rule (single-key shortcuts off, `Mod` and `Esc` stay, the list in the switch's row, `?` and the palette open it); tooltips name shortcuts as `kbd` but never as the only place; the sheets table links the popover rules and the 320 px bottom-sheet threshold.
- **`.claude/skills/sigrak-ui/SKILL.md`:** "Fixed choices (D-503)" with tooltips/popovers/hover cards, client-only heavy blocks, charts, category colours (8 hues + Lainnya + icon + label) and the two switches.
- **Translations:** `docs/pdf/src/` for content-engine, ifp-classroom, developer-handbook, design-system (also its category-colour rule, which still had the D-501 wording) and interaction-patterns updated; the five PDFs rebuilt with Playwright pointed at the preinstalled Chromium through a preloaded `executablePath` override kept outside the repository; `check.cjs` finds no English prose.
- **Grep:** no other ApexCharts or CLI-registry mention in `docs/final/`, `docs/agent/CONTEXT.md` or `.claude/skills/`; historical decisions and task files left as they are.
- **Not changed:** app code, `PROGRESS.md`, `DECISIONS.md`, `vendor/`, `docs/fondasi/decisions.md`.
- `pnpm install --frozen-lockfile` and `pnpm exec prettier --check .` pass.

## Follow-ups noticed

- `docs/final/data-model.md` "User settings" row (Akun > Tampilan) lists only the sound and notification settings; add the *Animasi* and *Pintasan keyboard* values when the settings are built.
- The 8 category hues have no tokens yet (`--chart-1…5` covers five); the motion/tokens task of the overhaul plan (UX-01) should add them with their light/dark values and contrast rows.
