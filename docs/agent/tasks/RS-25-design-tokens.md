# RS-25 — Design tokens: shadcn/studio contract, Apple system colours (D-495)

Status: in-progress · Branch: `rs/rs-25-design-tokens` · Depends on: RS-23

## Goal
Replace SIGRAK's old token set with the shadcn/studio token contract, coloured from Apple's system palette, in a modern minimal studio style.

## Scope
1. `inertia/css/tokens.css` and `inertia/css/app.css`: full shadcn/studio contract in OKLCH for light and dark (`:root`, `prefers-color-scheme`, `.dark`, `.light`), plus status tokens; Tailwind `@theme` mapping.
2. Migrate every use of the old names across `inertia/` (classes and CSS variables) to the new ones; no aliases left.
3. WCAG AA for every text pair; list each deviation from Apple's values.
4. Update `docs/final/design-system.md` (Direction, Colour tokens, Type/space/shape), `.claude/skills/sigrak-ui/SKILL.md` and `docs/fondasi/README.md` if a copied rule changes.
5. Screenshots before/after at 360 and 1280 px, light and dark.

## Result
(fill in)
