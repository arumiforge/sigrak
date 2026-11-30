# RS-37 — Developer PDFs in sync with docs/final

- **Phase:** R (side task)
- **Status:** done (PR #64)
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

- [x] For each final doc, a section-by-section comparison shows no untranslated change (list what was updated in the Result)
- [x] `check.cjs` passes; `pnpm lint`, `pnpm format:check` pass

## Result

Compared every `docs/final/*.md` with `docs/pdf/src/` section by section (headings, table rows, list items, code blocks, and the inline code, decision IDs and task IDs each section keeps), and listed every commit that changed a final doc without its translation, merge resolutions included. Remaining differences are the translation conventions only (links shown as plain paths, Indonesian diagram summaries, placeholders such as `<topik>`).

| Doc | Result |
|---|---|
| `developer-handbook` | Translated: 2.3 and 4.10 read-only matrix on the "Peran" page (D-481, from 2b54511d); 5.1 Frontend row with Inertia SSR for the public site, sign-in and error pages and `ClientOnly` (UX-12, D-503). PDF rebuilt |
| `product-concept` | Translated: Internal console staff roles, matrix on the *Peran* page (D-481, from 2b54511d); source note dated 30 November 2026. PDF rebuilt |
| `interaction-patterns` | Translated: G-sequence row now names `inertia/lib/nav_shortcuts.ts`. UX-04 lines (D-506) were already in place. PDF rebuilt (it predated the D-506 merge) |
| `design-system` | Already translated by the UX-01…UX-04 sessions: UX-02 "Built components", UX-03 shell, UX-04 switch row, UX-12 SSR and decoration, D-503 category hues. PDF rebuilt (it was the UX-03 build, without the UX-04 lines) |
| `data-model` | Already translated (UX-04 `recent_items`, D-506). PDF rebuilt (it predated the D-506 merge) |
| `ai-provider-engine`, `content-engine`, `ifp-classroom`, `religious-education`, `research-digest` | In sync; PDFs as new as their translations, not rebuilt |

Checks: `node scripts/docs-pdf/check.cjs` (no English prose), `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, the full test suite and `node ace build` pass.
