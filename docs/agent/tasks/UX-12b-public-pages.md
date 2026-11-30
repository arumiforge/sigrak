# UX-12b — Public site follow-ups: remaining pages, navigation, icons, sitemap, robots

- **Phase:** R (UI overhaul, D-501)
- **Status:** in-progress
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

- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm format:check`, full `node ace test`, `node ace build` pass
- [ ] Every new page server-rendered (SSR test extended), honest "Segera hadir" where the slice has not shipped
- [ ] Screenshots, reduced-motion note and keyboard walk in the Result

## Result

(filled by the agent)
