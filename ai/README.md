# Visual assets (Codex briefs)

Every illustration, pattern, divider, special button, loader and animation of SIGRAK is made by **Codex** from the
briefs in this folder (`docs/fondasi/visual-assets.md`, D-390). Claude writes the briefs, reviews the delivery and
installs it. Since D-516 every illustration, the logo mark and the loaders are **3D isometric vector (SVG)**
(`style-guide.md` §5–§9).

| File | For |
| --- | --- |
| [CODEX.md](CODEX.md) | Codex's instructions |
| [style-guide.md](style-guide.md) | SIGRAK's identity and rules |
| [prompts/](prompts/) | One brief per asset or set (`_template.md` isometric illustration, `_template-svg.md` SVG/CSS); `ref/` holds reference files a brief points to |
| [generated/](generated/) | Codex's deliveries (`install/` ready to copy) |
| [tools/check_assets.py](tools/check_assets.py) | Checks deliveries against their briefs (Python 3.9+, Pillow) |

Statuses: `requested` → `generated` (delivered by Codex) → `done` (installed in the app).

## Codex starter prompt

```
Work in the GitHub repository arumiforge/sigrak, starting from the latest main. Read AGENTS.md and ai/CODEX.md and follow them exactly; they point you to ai/style-guide.md and the briefs in ai/prompts/. Make the assets of ONE batch from the queue in ai/README.md (the first batch with status "requested"), check them with python3 ai/tools/check_assets.py, and deliver them only in ai/generated/ (plus the status lines) on a new branch art/codex-<YYYYMMDD>-<batch>, with one pull request into main. Commit as Arumi Studios <arumiforge@gmail.com>. Do not change anything else, do not merge, and add no AI attribution anywhere.
```

## Queue

All briefs were restyled to isometric on 2026-12-07 (D-516); the first deliveries (PRs #79–#85) were closed unmerged.

| ID | Brief | Batch | Status |
| --- | --- | --- | --- |
| 001 | [masuk-kkg](prompts/001-masuk-kkg.md) — login page illustration: SD and MI teachers at a KKG meeting | pages-login | requested |
| 002 | [kosong](prompts/002-kosong.md) — six empty-state illustrations (pupils, documents, question bank, timetable, search, notifications) | states-empty | requested |
| 003 | [memuat](prompts/003-memuat.md) — small loader, page loader and skeleton shimmer (SVG + CSS) | loaders | requested |
| 004 | [logo](prompts/004-logo.md) — SIGRAK logo, round 2: final set of direction C, lower case, isometric mark (D-515; own starter prompt in the brief) | brand-logo | requested |
| 005 | [bagikan-situs](prompts/005-bagikan-situs.md) — share images for `/`, `/fitur` and `/harga` (1200 × 630) | site-share | requested |
| 006 | [satu-hari](prompts/006-satu-hari.md) — four small scenes of one teaching day (home `#satu-hari`) | site-home | requested |
| 007 | [wizard-ponsel](prompts/007-wizard-ponsel.md) — phone with the four-step wizard in abstract shapes (home) | site-home | requested |
| 008 | [jenjang](prompts/008-jenjang.md) — SD and MI classroom pair (home `#jenjang`) | site-home | requested |
| 009 | [peran-jenjang](prompts/009-peran-jenjang.md) — six hero scenes for the role and level pages (`/untuk-guru`, `/untuk-kepala-sekolah`, `/untuk-operator`, `/untuk-pengawas`, `/sd`, `/madrasah`) | site-roles | requested |

## Placeholders in the app until a brief is delivered

- **Share image** (`og:image` of every page of sigrak.com): `public/og/sigrak.jpg`, 1200 × 630, the brand gradient
  with the product name and brand line, made by `scripts/brand/placeholder-assets.mjs` (UX-12b). Brief 005 replaces
  it: install each delivered image and pass it as `image` to `PublicHead` (`inertia/components/marketing/public_head.tsx`).
- **Favicon set and app icons** (`public/favicon.svg`, `favicon.ico`, `icons/*.png`, `site.webmanifest`): the wordmark
  tile with a lowercase "s", from the same script. Brief 004 (logo) replaces them.
- **Hero scenes of the role and level pages**: the CSS `HeroScene` in `inertia/components/marketing/sections.tsx`
  until brief 009 is installed.
