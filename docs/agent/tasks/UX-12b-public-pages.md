# UX-12b — Public site follow-ups: remaining pages, navigation, icons, sitemap, robots

- **Phase:** R (UI overhaul, D-501)
- **Status:** done (PR #67)
- **Owner:** ux/ux-12b-public-pages
- **Depends on:** UX-12 (partial), UX-02, D-435, D-503, D-507
- **Can run in parallel with:** UX-12c (owns `/kontak`, `/demo`, `/harga/hitung`), UX-05, RS-37, RS-38, RS-39

## Goal

Finish the content side of `sigrak.com` that UX-12 left: the role, level, company and trust pages, the full navbar (mega menu) and footer, UX-02's shared patterns instead of the page-local parts, favicon set, `sitemap.xml`, per-host `robots.txt` (D-507), an `og:image` placeholder, and a Lighthouse pass.

## Read first

- `docs/agent/tasks/UX-12-public-site.md` (Result and "Left"), `docs/drafts/ui-overhaul-plan.md` § UX-12
- `docs/drafts/marketing-site/README.md`, `sitemap.md`, `pages/*.md` (copy for `/untuk-guru`, `/untuk-kepala-sekolah`, `/untuk-operator`, `/untuk-pengawas`, `/sd`, `/madrasah`)
- `.claude/skills/sigrak-ui/SKILL.md`, `sigrak-web`, `sigrak-visual`, `bahasa-indonesia-plain`; `docs/final/design-system.md`
- D-507 in `docs/agent/DECISIONS.md`

## Output

- Pages in `inertia/pages/public/` and routes in `PublicController`/`start/routes/publishing.ts`: the six role and level pages from their drafts; company and trust pages listed in UX-12 "Left" (`/tentang`, `/keamanan`, `/kebijakan-ai`, `/apa-yang-baru`, `/bantuan`, `/mitra`, `/karier`, `/praktik-baik`, `/panduan`) only where real copy can be written from the docs; a page without enough source material is left out and listed in the Result, never filled with invented claims.
- Navbar mega menu and footer columns from `sitemap.md`. Keep the link lists in one data file (`inertia/components/marketing/site_links.ts`) with a `ready` flag per entry; add `/kontak`, `/demo` and `/harga/hitung` (route names `public.contact`, `public.demo`, `public.pricing_calculator`) with `ready: false` — UX-12c flips them.
- `inertia/components/marketing/parts.tsx`: page-local `IconBox`/`Eyebrow` replaced by `inertia/components/patterns/` (keep the look).
- Favicon set (SVG + PNG sizes + `apple-touch-icon` + web manifest) as a clearly marked placeholder from the wordmark until the logo brief 004 is delivered; `og:image` placeholder (1200×630 PNG, generated from HTML at build or committed) with a note in `ai/README.md` that brief 005 replaces it.
- `sitemap.xml` (public host only, generated from the route list) and a per-host `robots.txt` route: `sigrak.com` allows crawling and names the sitemap; `app.`, `admin.`, `ujian.` and staging (non-production or `sigrak.web.id`) stay `Disallow: /`. Remove the static `public/robots.txt` if a route replaces it. Tests for both.
- Copy in `resources/lang/id/marketing.json` (EYD V, through the translation tests).
- Screenshots `docs/screenshots/ux12b/` (360 and 1280 px, light and dark) with README; Lighthouse report summary for `/`, `/fitur`, `/harga` and one new page in the Result.

## Done when

- [x] `pnpm lint`, `pnpm typecheck`, `pnpm format:check`, full `node ace test`, `node ace build` pass
- [x] Every new page server-rendered (SSR test extended), honest "Segera hadir" where the slice has not shipped
- [x] Screenshots, reduced-motion note and keyboard walk in the Result

## Result

### Pages (`inertia/pages/public/`, routes in `start/routes/publishing.ts`, `PublicController`)

| Path | Route | Source of the copy | "Segera hadir" |
|---|---|---|---|
| `/untuk-guru` | `public.for_teachers` | `pages/untuk-guru.md` | content (slice 2), Di Kelas (5), Asesmen (6) |
| `/untuk-kepala-sekolah` | `public.for_principals` | `pages/untuk-kepala-sekolah.md`, D-500 (free basic access for invited teachers) | the whole portal (slice 7) |
| `/untuk-operator` | `public.for_operators` | `pages/untuk-operator.md` | pupil transfers, school inventory; Buku Induk and Dapodik sync only in the "Segera hadir" note |
| `/untuk-pengawas` | `public.for_supervisors` | `pages/untuk-pengawas.md`, D-500 | the whole portal (slice 7) |
| `/sd` | `public.level_sd` | `pages/sd.md` | e-Rapor SD export |
| `/madrasah` | `public.level_madrasah` | `pages/madrasah.md` | KBC in the RPM, wali kelas workload, RDM export |
| `/tentang` | `public.about` | `product-concept.md` (vision, mission, values), D-352 (position) | — |
| `/keamanan` | `public.security` | privacy policy draft §6 and §8, D-343, D-398, D-400, D-404, D-405, D-430 | — (recovery written as a target) |
| `/kebijakan-ai` | `public.ai_policy` | privacy policy draft §4, D-010, D-023, D-347, D-393, D-443, D-460 | both assistants (public chatbot, in-app assistant) |
| `/bantuan` | `public.help` | sitemap.md; links to `app.…/lupa-kata-sandi`, `app.…/minta-bantuan`, the status page, the sign-up | — |

Shared sections in `inertia/components/marketing/sections.tsx` (hero with a scene, text beside a panel on alternating sides, numbered steps, cards with icon boxes, a plain note box, closing band, `SoonTag` from `ship_status.ts`, `TrialButton`, `ContactButton`). Copy in `resources/lang/id/marketing.json` (`nav`, `footer`, `role_pages`, `level_pages`, `about`, `security`, `ai_policy`, `help`); EYD V and the translation tests pass. The home page's role and level cards now link to the new pages; `/harga` shows a "Hitung harga" link once the calculator is ready.

**Not built (no source copy, nothing invented):** `/mitra` (D-342 leaves terms and rewards to a later task, and there is no way to apply until `/kontak`), `/karier` (no roles and no application address), `/praktik-baik` (the Bank Praktik Baik has no public data yet), `/panduan` (no guides written), `/apa-yang-baru` (no release yet and no release-note store). Each sits in `site_links.ts` with `ready: false`, so nothing links to it.

**Changed from the drafts (listed for review):**
- SIGRAK Pengawas (`/untuk-pengawas`): the draft's "Portal pengawas tidak dijual … 5 atau lebih sekolah" follows D-500 and the `/harga` wording instead: free while enough supervised schools have SIGRAK Sekolah, the number set by Tim SIGRAK, the price announced when subscriptions open. The KKG/KKM line is left out (no partner programme yet, as the draft asks).
- "Panduan kami menunjukkan cara membuatnya" (`/untuk-guru`) and the Arabic-in-PDF sentence (`/madrasah`) wait for `/panduan` and the D-450 path. The operator's "kabarnya … di halaman Apa yang baru" points to Kabar. The operator's timetable step claims only the conflict check that has shipped, not the draft timetable.
- School and pengawas calls to action ("Hubungi kami lewat WhatsApp"): the number is still a placeholder and `/kontak` is UX-12c's, so `ContactButton` shows the sign-up until `siteLinks.contact.ready` is true, then "Hubungi kami" to `/kontak`. No WhatsApp number appears anywhere.
- `/tentang` leaves out the company identity (`[Nama PT]`, address; D-460) and the meaning of the name.
- Translation groups are named `role_pages` and `level_pages`: the EYD test treats `roles`, `levels`, `steps` and `status` groups as short labels.

### Navigation (`inertia/components/marketing/site_links.ts`, `navbar.tsx`, `footer.tsx`)

- One data file for every link (`route`, `href`, label and hint keys, `ready`); `readyGroups()` hides pages that do not exist. UX-12c's `/kontak`, `/demo`, `/harga/hitung` are there as `public.contact`, `public.demo`, `public.pricing_calculator` with `ready: false`.
- Desktop: Produk (Untuk siapa, Jenjang, Lihat semua plus the "Satu hari mengajar" panel), Harga, Sumber, Perusahaan as column mega menus that open on click and keyboard (dropdown menu; arrow keys walk the items; studio navbar-component-16 columns). Phone: a sheet with the same menus as open/close rows (Produk open), Harga between them.
- Footer: Produk, Sumber, Perusahaan, Kepercayaan columns (sitemap.md), status page as an external link, release version (CalVer from `APP_VERSION`, hidden outside a release image). WhatsApp, email and the visitor counter wait for their settings and the counter.
- `parts.tsx`: the page-local `IconBox` and `Eyebrow` are gone; every public, auth and error page uses `inertia/components/patterns/icon_box.tsx` and `eyebrow.tsx` (category tones through `categoryTone`).

### Search engines (D-507)

- `app/middleware/robots_middleware.ts` answers `GET /robots.txt` on every host before routing (no cookie): `Allow: /` plus `Sitemap:` only on the public host when `indexingAllowed()` (APP_ENV, else NODE_ENV, is `production` and the domain is not `sigrak.web.id`); `Disallow: /` and `X-Robots-Tag: noindex, nofollow` on app., admin., ujian., staging and locally. The static `public/robots.txt` is removed.
- `GET /sitemap.xml` (`public.sitemap`, public host only) lists every named GET route of the public group without parameters (`sitemapPaths()`), so a new page joins by being routed.
- The robots meta tag follows the same rule (`site.indexable`): `index, follow` only on production sigrak.com pages, never on the 404.

### Icons and share image (placeholders)

`scripts/brand/placeholder-assets.mjs` (Playwright as a developer tool, Pillow optional) made `public/favicon.svg`, `favicon.ico`, `icons/` (16, 32, 180 apple-touch, 192, 512, 512 maskable), `site.webmanifest` and `public/og/sigrak.jpg` (1200 × 630, 50 KB): the wordmark tile with an "s" and the brand line on the brand gradient. Linked from `inertia_layout.edge`; `PublicHead` sends `og:image` (size and alt) and `summary_large_image` on every public page. `ai/README.md` notes that brief 005 replaces the share image and brief 004 the icons. New brief `ai/prompts/009-peran-jenjang.md` (six hero scenes, batch `site-roles`).

### Tests and checks

- New `tests/functional/search_engines.spec.ts` (11 tests): robots.txt per host outside and inside production, staging and local never indexable, sitemap contents and every listed page answering 200, sitemap only on sigrak.com, every ready site link is a routed page with the same path, UX-12c route names, labels and hints exist, robots meta per environment.
- `tests/functional/ssr.spec.ts` (+13): each new page server-rendered with its h1, a section, title, canonical, `og:image`, one h1, no untranslated key, no cookie; "Segera hadir" on the unshipped pages; footer links to every new page and to none of the unbuilt ones; Bantuan's links into the app. The home test now expects `noindex` outside production.
- `pnpm lint`, `pnpm typecheck`, `pnpm format:check`, full `node ace test` and `node ace build` pass.
- **Lighthouse 12** on the production build served locally by Node (no compression, plain HTTP, shared 4 vCPU container; performance / accessibility / best practices / SEO):

| Page | Mobile | Desktop | Desktop LCP / CLS |
|---|---|---|---|
| `/` | 27 / 100 / 76 / 100 | 79 / 100 / 75 / 100 | 1.6 s / 0 |
| `/fitur` | 46 / 100 / 76 / 100 | 89 / 100 / 75 / 100 | 1.6 s / 0 |
| `/harga` | 55 / 100 / 76 / 100 | 88 / 96 (fixed since) / 75 / 100 | 1.6 s / 0 |
| `/untuk-guru` | 37 / 100 / 76 / 100 | 89 / 100 / 75 / 100 | 1.5 s / 0 |
| `/tentang` | 49 / 100 / 76 / 100 | 88 / 100 / 75 / 100 | 1.6 s / 0 |
| `/kebijakan-ai` | 57 / 100 / 76 / 100 | 89 / 100 / 75 / 100 | 1.5 s / 0 |

Fixed along the way: definition lists with wrappers (now lists with headings), the Fitur index links and the current-page "Harga" link over the hero's colour fields (contrast). Best practices lose only HTTPS and the COOP warning of plain HTTP. Mobile LCP is about 8 s on every page, the UX-12 pages included: the hero text is server-rendered and paints at once, but the simulated slow 4G counts the 1.1 MB **uncompressed** main bundle (`modulepreload`, about 580 KB unused on public pages) that nginx and Cloudflare compress in production; the home page's TBT is the WebGL globe in software rendering. Repeat on staging; a separate bundle for the public pages is a follow-up.

### Reduced motion and keyboard

- Reduced motion (emulated in every screenshot): the backdrop and shine stand still, scroll-in sections appear without movement, nothing waits for an animation; the menus only fade.
- Keyboard walk (script, 1280 px): skip link → wordmark → Produk → Harga → Sumber → Perusahaan → Masuk → call to action → hero buttons. Enter on Produk focuses Guru; ArrowDown walks the eight items across the columns; Esc closes and returns focus to Produk; Enter on an item follows it. On phones the sheet's groups are `details`/`summary` rows reached by Tab and Enter.
- Screenshots: `docs/screenshots/ux12b/` (README; 360 and 1280 px, light and dark, plus the menus open).

### Left

- The five pages above; WhatsApp, email and visitor counter in the footer; `security.txt` and the "Menemukan masalah keamanan?" block (shown on `/keamanan` once `/kontak` is ready); install briefs 004, 005, 009.
- Performance on staging with compression; a separate bundle for the public pages.
