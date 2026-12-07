---
name: sigrak-visual
description: Request visual assets (isometric illustrations, patterns, dividers, special buttons, loaders, animations) for SIGRAK by writing Codex briefs in ai/, give the owner the Codex starter prompt, then review and install what Codex delivers. Use whenever a page needs a visual.
---

# Visual assets through Codex

> Copied from Fondasi `.claude/skills/fondasi-visual`@`fe88569` (D-490). SIGRAK's own copy: SIGRAK may adapt it.
> SIGRAK changes: SIGRAK paths; the "new repository" setup step dropped (SIGRAK's `ai/` exists). SIGRAK's `D-…`
> decisions win over `F-…` rules where they differ.

Follow `docs/fondasi/visual-assets.md`, `ai/README.md`, `ai/CODEX.md` and `ai/style-guide.md` (D-390, F-011, F-022).

- Brief: `ai/prompts/NNN-<name>.md` from `ai/prompts/_template.md` or `_template-svg.md`, a queue row in
  `ai/README.md` (`requested`, batch name). English; no text in images; sizes, budgets, variants, alt text idea;
  SIGRAK's identity (`ai/style-guide.md`) and the `docs/fondasi/ui.md` "Never" list. Never Hugeicons Pro files or
  other licensed sources inside an asset.
- Hand-off: give the owner the starter prompt from `ai/README.md` (Codex works only from the repository).
- Review Codex's PR: identity and respect rules, file names, budgets, SVG/CSS safety (`python3 ai/tools/check_assets.py`),
  no AI attribution in commits or the PR; ask for fixes in the PR; never merge it unless the owner asks.
- Style: every illustration, the logo mark and the loaders are 3D isometric vector SVG (D-516, `ai/style-guide.md`
  §5–§9); briefs use `ai/prompts/_template.md` (`kind: isometric`, `ratio:`).
- Install: copy from `ai/generated/install/`, wire with Indonesian `alt`, set status `done`.
