---
name: sigrak-ui
description: Build or review any page or component in SIGRAK so it looks designed for teachers and school leaders, not like a generic AI template — the "never" list (eyebrows, accent bars and borders, icons in tinted circles, gradient blobs, default landing layouts, vague copy), states, forms, responsive, accessibility, Indonesian formats. Use for every UI change.
---

# UI work

> Copied from Fondasi `.claude/skills/fondasi-ui`@`fe88569` (D-490). SIGRAK's own copy: SIGRAK may adapt it.
> SIGRAK changes: SIGRAK paths, skills and decisions; SIGRAK tokens and look (D-495). SIGRAK's `D-…` decisions win over `F-…` rules where they differ.

Read `docs/fondasi/ui.md` and apply it, then SIGRAK's design system (`docs/final/design-system.md`; stack: Tailwind 4,
shadcn/ui, shadcn/studio Pro `radix` blocks restyled (files in `vendor/shadcnstudio/`, copied into `inertia/`, D-494), Hugeicons Pro Rounded Stroke and Rounded Solid only, D-402,
D-434). Look: modern minimal in the studio style with Apple system colours (D-495); tokens follow the shadcn/studio
contract in `inertia/css/tokens.css` — `bg-background`, `bg-card`, `bg-popover`, `text-foreground`,
`text-muted-foreground`, `text-primary`, `border`/`border-input`, `bg-accent`, status `text-success`/`-warning`/`-info`/
`-destructive` on their `bg-*-soft` tints — never raw palette colours (`green-600`, `text-white`) and never `text-muted`
(a fill, not a text colour). Cards may carry `shadow-xs`; status colours only for a status (D-445). After a token
change run `node scripts/design-tokens/contrast.mjs`. Text: `bahasa-indonesia-plain` with EYD V (D-471), via `resources/lang/id`. Messages, confirmations and
errors: `docs/fondasi/feedback.md` (`sigrak-feedback`). URLs: Indonesian slugs (D-149). Visual assets: Codex briefs
(`sigrak-visual`), never stock-looking filler. Decoration has no limit (F-022): ask Codex for it freely, but the page
must work before it loads and show skeletons, not blank areas. Before the PR: screenshots at 360 and 1280 px,
keyboard walk of the main task, the "Never" table checked.
