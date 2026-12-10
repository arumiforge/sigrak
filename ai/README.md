# Visual assets (Codex briefs)

Every illustration, pattern, divider, special button, loader and animation of SIGRAK is made by **Codex** from the
briefs in this folder (`docs/fondasi/visual-assets.md`, D-390). Claude writes the briefs, reviews the delivery and
installs it. Since D-516 every illustration, the logo mark and the loaders are **3D isometric vector (SVG)**
(`style-guide.md` §5–§9).

| File | For |
| --- | --- |
| [JOBS.md](JOBS.md) | Codex's work list: every ready job in order, one pull request per job |
| [CODEX.md](CODEX.md) | Codex's instructions |
| [style-guide.md](style-guide.md) | SIGRAK's identity and rules |
| [prompts/](prompts/) | One brief per asset or set (`_template.md` isometric illustration, `_template-svg.md` SVG/CSS); `ref/` holds reference files a brief points to |
| [generated/](generated/) | Codex's deliveries (`install/` ready to copy) |
| [tools/check_assets.py](tools/check_assets.py) | Checks deliveries against their briefs (Python 3.9+, Pillow) |

Statuses: `requested` → `generated` (delivered by Codex) → `done` (installed in the app).

## Codex jobs and starter prompt

Codex's work is written out in [JOBS.md](JOBS.md): one job per pull request, in order, each with its steps, files,
checks, commit message and pull request title. Claude writes the jobs and sets their statuses (`waiting`, `ready`,
`delivered`, `fix`, `done`); one Codex run works through every `fix` and `ready` job until none is left, each on its
own branch with its own pull request (D-519). The owner starts every Codex run with the same prompt:

```
Work in the GitHub repository arumiforge/sigrak, starting from the latest main. Read AGENTS.md, then open ai/JOBS.md and work through the jobs exactly as it says there, one after another until none is left: one branch and one pull request into main per job. If no job is ready, change nothing and say so.
```

## Queue

All briefs were restyled to isometric on 2026-12-07 (D-516); the first deliveries (PRs #79–#85) were closed unmerged.

| ID | Brief | Batch | Status |
| --- | --- | --- | --- |
| 001 | [masuk-kkg](prompts/001-masuk-kkg.md) — login page illustration: SD and MI teachers at a KKG meeting | pages-login | done |
| 002 | [kosong](prompts/002-kosong.md) — six empty-state illustrations (pupils, documents, question bank, timetable, search, notifications) | states-empty | generated |
| 003 | [memuat](prompts/003-memuat.md) — small loader, page loader and skeleton shimmer (SVG + CSS) | loaders | done |
| 004 | [logo](prompts/004-logo.md) — SIGRAK logo, round 2: final set of direction C, lower case, isometric mark (D-515; own starter prompt in the brief) | brand-logo | done |
| 005 | [bagikan-situs](prompts/005-bagikan-situs.md) — share images for `/`, `/fitur` and `/harga` (1200 × 630) | site-share | generated |
| 006 | [satu-hari](prompts/006-satu-hari.md) — four small scenes of one teaching day (home `#satu-hari`) | site-home | done |
| 007 | [wizard-ponsel](prompts/007-wizard-ponsel.md) — phone with the four-step wizard in abstract shapes (home) | site-home | done |
| 008 | [jenjang](prompts/008-jenjang.md) — SD and MI classroom pair (home `#jenjang`) | site-home | done |
| 009 | [peran-jenjang](prompts/009-peran-jenjang.md) — six hero scenes for the role and level pages (`/untuk-guru`, `/untuk-kepala-sekolah`, `/untuk-operator`, `/untuk-pengawas`, `/sd`, `/madrasah`) | site-roles | done |
| 010 | [kit-isometrik](prompts/010-kit-isometrik.md) — shared isometric kit: grid helper, palette, cast in every pose, props (the source of every illustration) | iso-kit | done |
| 011 | [bagikan-peran](prompts/011-bagikan-peran.md) — share images for the role and level pages (`/untuk-guru`, `/untuk-kepala-sekolah`, `/untuk-operator`, `/untuk-pengawas`, `/sd`, `/madrasah`) | site-share-roles | requested |
| 012 | [bagian-peran](prompts/012-bagian-peran.md) — six section scenes of the role pages (16:10, in place of `IconPanel`) | site-role-sections | requested |
| 013 | [bagian-jenjang](prompts/013-bagian-jenjang.md) — ten section scenes of `/sd` and `/madrasah` | site-level-sections | requested |
| 014 | [bagian-tentang](prompts/014-bagian-tentang.md) — five section scenes of `/tentang` and `/kebijakan-ai` | site-about-sections | done |

## Placeholders in the app until a brief is delivered

- **Share image** (`og:image` of every page of sigrak.com): `public/og/sigrak.jpg`, 1200 × 630, the brand gradient
  with the white logo lockup and brand line, made by `scripts/brand/placeholder-assets.mjs` (UX-12b). Brief 005 replaces
  it: install each delivered image and pass it as `image` to `PublicHead` (`inertia/components/marketing/public_head.tsx`).
- **Section scenes of the role and level pages**: the CSS stand-in of `IconPanel` without a list
  (`inertia/components/marketing/sections.tsx`) until briefs 012 and 013 are installed; pass each scene as `scene`.
  The heroes of `/bantuan`, `/keamanan`, `/tentang` and `/kebijakan-ai` keep the CSS `HeroScene` (no brief).
