# RS-26 — Codex briefs, developer PDFs and owner's handbook on the new look (D-495)

Status: done · Branch: `rs/rs-26-briefs-pdf` · Depends on: RS-25

## Goal
Move everything still on the old teal look onto the D-495 tokens (Apple system blue, modern minimal): the Codex briefs that are still `requested`, the developer PDFs and their stylesheet, the owner's handbook page, and old-look wording in the docs.

## Scope
1. Codex briefs `ai/prompts/001`, `002`, `004`, `_template.md` and `ai/style-guide.md`: one small blue accent in the new primary instead of teal; dark page and card instead of the old green-grey; logo brief colours, variants, icons and PNGs on the new primary, modern minimal wording. `ai/tools/check_assets.py` accepts the new colours.
2. `scripts/docs-pdf/print.css` on the light tokens; old-look wording in `docs/final/` and `docs/pdf/src/`.
3. Rebuild every PDF in `docs/pdf/`; run `check.cjs`.
4. `docs/handbook/index.html` tokens and chart palette on the new primary and Apple colours, WCAG AA.
5. A note in `docs/drafts/maps-spike.md` that the teal ramp is now blue.

## Result
Done 2026-11-29.

- **Briefs:** the base style and light-and-dark blocks now ask for one small clear blue accent (`#0068DB`, brighter than the soft ink blue) and check against `#FFFFFF`, `#000000` and `#1C1C1E`. Accent objects: phone case (001); bag, folder, card divider, push pin, magnifying-glass handle, book spine (002), all blue, which sits well with the warm terracotta, sand and khaki. Logo brief 004: colour table on `--primary`, `--accent-foreground`, `--foreground`, `--background`/`--card`, `--primary-foreground`; colourways full colour `#0068DB`/`#1C1C1E`, dark `#409CFF`/`#F2F2F7`, negative on `#0068DB` and near-black `#1C1C1E`/`#000000`; favicon, app icon and PNG tiles on `#0068DB`; "tidy teacher's workbook, one teal" replaced by the modern minimal direction. `check_assets.py` has no colour allow-list; its hard-coded-colour check already names the new blues (and the old teal) and points to `var(--primary)`, so it is unchanged. No self-test; `--all` reports only the missing (not yet delivered) files.
- **PDFs:** `print.css` uses `#0068DB` (headings, links), `#E6F2FF` (table header), `#409CFF` (blockquote border), the system grey scale for text, lines and code. Wording fixed in `product-concept.md` (Visual row) and `developer-handbook.md` (UI section) and their Indonesian translations. All nine PDFs rebuilt; `check.cjs` finds no English prose. The build needs a Chromium matching the pinned Playwright (1.65.1); in a container with an older preinstalled Chromium, preload a small script that passes `executablePath` to `chromium.launch` (not committed).
- **Handbook:** light and dark tokens on Apple's grouped surfaces, system blue brand, Apple status colours and an eight-hue Apple chart palette; all text pairs ≥ 4.5:1, chart marks ≥ 3:1. Inline code in the dark hero band now readable (light text on a translucent white fill).
- **Also:** the marketing draft `beranda.md` asks for the divider in the primary blue.
- **Left:** `docs/drafts/marketing-site/pages/fitur.md` still describes a share image as "chalk tabs on a workbook cover" (a picture idea, not a colour rule); revisit when that brief is written. The maps feature needs a blue ramp and a fresh dashed-line contrast check when it is built.
