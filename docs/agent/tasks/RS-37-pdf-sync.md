# RS-37 — Developer PDFs in sync with docs/final

- **Phase:** R (side task)
- **Status:** in-progress
- **Owner:** rs/rs-37-pdf-sync
- **Depends on:** —
- **Can run in parallel with:** every other running task (touches only `docs/pdf/`)

## Goal

Every `docs/final/*.md` matches its Indonesian translation in `docs/pdf/src/` and its rebuilt PDF (D-156), including the UX-02 "Built components" section, the UX-03/UX-04/UX-12 changes to `design-system.md` and `interaction-patterns.md`, and the UX-12 and later lines of `developer-handbook.md`.

## Read first

- `docs/agent/WORKFLOW.md` § Docs pipeline, `scripts/docs-pdf/README.md`, `docs/drafts/eyd-rules.md`, skill `bahasa-indonesia-plain`

## Output

- `docs/pdf/src/*.md` (only the lines that differ), `docs/pdf/*.pdf` rebuilt with `node scripts/docs-pdf/build.cjs <name>`, checked with `node scripts/docs-pdf/check.cjs`.

## Done when

- [ ] For each final doc, a section-by-section comparison shows no untranslated change (list what was updated in the Result)
- [ ] `check.cjs` passes; `pnpm lint`, `pnpm format:check` pass

## Result

(filled by the agent)
