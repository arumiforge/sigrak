# RS-34 — UI/UX rules for the overhaul direction (D-501)

Status: done · Branch: worktree branch, integrated into `rs/rs-33-buyers-ui-direction` · Depends on: D-501 (RS-33)

## Goal
Rewrite SIGRAK's UI/UX rules for the owner's D-501 direction (modern first, no old-device exceptions, maximal motion, glass, gradients, icon boxes, eyebrows and badges, command palette, optimistic UI with autosave and undo, advanced tables, drag and drop, laptop first for complex work) and plan the overhaul as parallel tasks. Rules and plan only; no app code.

## Scope
1. `sigrak-ui` skill, `docs/fondasi/ui.md` (+ README list), `docs/final/design-system.md` (+ Indonesian translation and PDF).
2. Interaction standards (command palette, shortcuts, optimistic updates, autosave and undo, data tables, drag and drop, in-place editing, sheets vs dialogs, toasts).
3. `sigrak-feedback` skill and `docs/fondasi/feedback.md`; `sigrak-web` skill and `docs/fondasi/web-baseline.md` §6; `docs/agent/CONTEXT.md` UI line.
4. Implementation plan.

## Result
Done 2026-11-30.

- **`.claude/skills/sigrak-ui/SKILL.md`:** rewritten for D-501: direction, what is encouraged (studio blocks first, Motion everywhere, glass, gradients, icon boxes, eyebrows and badges, bento, animated stats, the standard interaction patterns, Codex visuals), a "Still forbidden" table with only the genuinely bad patterns (vague copy, fake or demo data, weak contrast incl. on glass and gradients, colour-only meaning, placeholder-only labels and hover-only controls, decoration that blocks the task, ignored reduced motion and transparency, raw palette colours, unnamed icon buttons and `user-scalable=no`), laptop-first and complete-phone rules, all screen states, an 8-step review checklist.
- **`docs/fondasi/ui.md`:** every relaxed "Never" row and the Responsive, Decoration and review items marked **SIGRAK:** (D-501); a new Always item for the interaction patterns. Listed in `docs/fondasi/README.md`.
- **`docs/final/design-system.md`:** Direction rewritten (D-501 on top of the D-495 colours, "still removed" table kept for the legacy patterns that stay bad); new sections Motion (duration, easing and stagger tokens, four springs, page transitions with View Transitions through Inertia and shared elements, layout animations, counting numbers, decorative motion, reduced-motion fallback), Glass and blur (tokens, contrast rule, fallbacks), Gradients (six tokens built from the D-495 colours, contrast of text on the brand gradient measured: 5.24–5.66 light, 7.42–7.48 dark), Icon boxes (sizes and tones), Eyebrows and badges, Elevation (levels 0–5), Layouts (bento, stats, multi-pane, reading width); Components and Mobile rules rewritten; colour rules allow category hues with labels; shadow line points to elevation. Token tables, contrast and deviations unchanged. Indonesian `docs/pdf/src/design-system.md` updated and `docs/pdf/design-system.pdf` rebuilt.
- **`docs/final/interaction-patterns.md` (new):** a separate final doc rather than a design-system section, because it is a behaviour contract (state, server responses, versions, keyboard) that backend and frontend build against and each section maps to one shared component, while design-system.md stays about look and motion. Covers libraries, command palette (groups, permission-scoped search, synonyms), shortcut map and conventions (WCAG 2.1.4, no browser or screen-reader keys, one registry), optimistic updates (allowed / not allowed, rollback, order, 409 conflicts with versions), autosave and drafts (timing, server + local draft, status texts, restore, undo layers), the data table spec, drag and drop on dnd-kit (the library the studio files use; keyboard, non-drag alternative per WCAG 2.5.7, touch delay), in-place editing, sheets vs dialogs vs pages, toasts. Indonesian `docs/pdf/src/interaction-patterns.md` and `docs/pdf/interaction-patterns.pdf` added.
- **`docs/fondasi/feedback.md` + `sigrak-feedback` skill:** undo button "Urungkan" (as `common.undo` and `undo.ts` already use; "Batalkan" names cancel actions); a SIGRAK section mapping optimistic success, removals, rollbacks (toast with "Coba lagi" only when the item is out of view), autosave, offline, conflicts, leaving with unsaved changes and `Mod+Z` undo to tiers; new easy-to-miss checks.
- **`docs/fondasi/web-baseline.md` §6 + `sigrak-web` skill:** low-end phone check replaced by a modern-device baseline: supported browsers (last two versions of Chrome, Edge, Firefox, Safari incl. iOS/iPadOS, Samsung Internet; current Android, current and previous iOS) as build target and test matrix with an update notice for older ones; features used freely; reference devices (mid-range laptop and current mid-range phone); targets at p75 (LCP ≤ 2.5 s, visit ≤ 1 s, INP ≤ 200 ms phone / ≤ 100 ms laptop, CLS ≤ 0.1, 60 fps, no long tasks from decoration); how and how to check.
- **`docs/agent/CONTEXT.md`:** UI line names D-501, the new rule docs and the plan.
- **Plan:** [`docs/drafts/ui-overhaul-plan.md`](../../drafts/ui-overhaul-plan.md): UX-01 motion system and tokens, UX-02 base components, UX-03 app shell, UX-04 command palette and shortcuts, UX-05 data table, UX-06 forms with autosave, UX-07 drag and drop, UX-08 dashboards, UX-09 charts, UX-10 school administration pages, UX-11 console, UX-12 public site and sign-in, UX-13 content engine and editors; each with scope, studio blocks (checked to exist), packages (pinned versions and MIT licences) and dependencies; shared acceptance (360/1280/1440 light and dark screenshots, reduced-motion pass, keyboard walk, contrast, states, feedback, performance, checks).
- **Not changed:** app code, `PROGRESS.md`, `DECISIONS.md`, `vendor/`, `docs/fondasi/decisions.md`.
- **Builds:** the PDFs were built with Playwright pointed at the preinstalled Chromium through a preloaded `executablePath` override kept outside the repository; `check.cjs` finds no English prose. `pnpm install --frozen-lockfile` and `pnpm exec prettier --check .` pass.

## Open for the owner
1. Charts: Recharts (studio) for app dashboards and ApexCharts (D-033) only for content stimuli and PDFs, or one library?
2. Category colours (one chart hue per category with a label) in icon boxes and badges: confirm or limit to blue.
3. Public pages: React islands on the Edge pages (recommended) or per-page Inertia server rendering for studio blocks?
4. "Kurangi animasi" and "Pintasan keyboard" switches in Akun > Tampilan.

## Follow-ups noticed
- `docs/final/developer-handbook.md` (UI libraries line, about line 689) still says studio blocks come through the CLI registry with a licence in env (replaced by D-494) and does not list `interaction-patterns.md` in its docs table; update with its translation.
