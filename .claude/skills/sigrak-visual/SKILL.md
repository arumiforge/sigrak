---
name: sigrak-visual
description: Request visual assets (isometric illustrations, patterns, dividers, special buttons, loaders, animations) for SIGRAK by writing Codex briefs in ai/, give the owner the Codex starter prompt, then review and install what Codex delivers. Use whenever a page needs a visual.
---

# Visual assets through Codex

> Copied from Fondasi `.claude/skills/fondasi-visual`@`fe88569` (D-490). SIGRAK's own copy: SIGRAK may adapt it.
> SIGRAK changes: SIGRAK paths; the "new repository" setup step dropped (SIGRAK's `ai/` exists). Fondasi is a reference
> (D-548); SIGRAK's `D-…` decisions win.

Follow `docs/fondasi/visual-assets.md`, `ai/README.md`, `ai/CODEX.md` and `ai/style-guide.md` (D-390, F-011, F-022).

- Brief: `ai/prompts/NNN-<name>.md` from `ai/prompts/_template.md` or `_template-svg.md`, a queue row in
  `ai/README.md` (`requested`, batch name). English; no text in images; sizes, budgets, variants, alt text idea;
  SIGRAK's identity (`ai/style-guide.md`) and the `docs/fondasi/ui.md` "Never" list. Never Hugeicons Pro files or
  other licensed sources inside an asset.
- Job (D-517): add a job to `ai/JOBS.md` for every brief or batch — steps in order, files, checks, commit message and
  PR title — with `Status: ready`, or `waiting` plus **Needs** when it depends on another job. Codex does only what
  the job says, so write it out in full.
- Hand-off: give the owner the one starter prompt from `ai/README.md`; it stays the same between runs (Codex works only from the
  repository and works through every `fix` and `ready` job, one pull request each, D-519).
- Review Codex's PR: identity and respect rules, file names, budgets, SVG/CSS safety (`python3 ai/tools/check_assets.py`),
  no AI attribution in commits or the PR. Fixes go into the job's **Fixes** list with `Status: fix` (on `main`), so the
  same prompt makes Codex fix them on its branch; merge only when the owner asks and allows the guard's prompt (D-541).
- After a merge: set the job to `done` once installed, and set every `waiting` job whose **Needs** are merged to
  `ready`.
- Style: every illustration, the logo mark and the loaders are 3D isometric vector SVG (D-516, `ai/style-guide.md`
  §5–§9); briefs use `ai/prompts/_template.md` (`kind: isometric`, `ratio:`).
- Install: copy from `ai/generated/install/`, wire with Indonesian `alt`, set status `done`.
