# UX-12 — Public site and sign-in pages

Status: partial (priorities 1, 2 and 4 done; priority 3 done for the navbar, footer, home, Fitur, Harga, legal, Kabar/Acara/Cerita Sekolah and 404; the rest listed under "Left") · Branch: `ux/ux-12-public-site` · Depends on: UX-01, D-435, D-498, D-501, D-502, D-503, D-504 · Plan: [`docs/drafts/ui-overhaul-plan.md`](../../drafts/ui-overhaul-plan.md)

## Goal

`sigrak.com` and the sign-in pages in React on Inertia with server-side rendering (D-503): SSR set up the AdonisJS 7 way, the shared `ClientOnly` wrapper, auth and error pages in the new look with every route, validation and test unchanged, the public site from studio marketing blocks with real copy, and Codex briefs for the visuals.

## Result

### 1. Inertia SSR (D-503)

- **Config:** `config/inertia.ts` turns SSR on for the page folders `public/`, `auth/` and `errors/` (`SSR_PAGE_FOLDERS`, `rendersOnServer`); app, console and exam pages stay client-rendered (D-389). `vite.config.ts` declares `serverEntryPoints: ['inertia/ssr.tsx']` and writes the SSR bundle to `build/ssr` (outside `public/`, so the static server never serves it); `config/vite.ts` `serverBuildDirectory: 'ssr'` (the app root is the build folder at run time). Development and tests render through Vite's module runner; production imports the bundle. `node ace build` builds both; the Dockerfile copies `build/` as before, so no Docker, compose or script change was needed (the bundle needs only production dependencies, all already in `dependencies`).
- **Entry:** `inertia/ssr.tsx` bundles only those three folders (eager glob) with `guestLayoutFor` (`inertia/layouts/guest_layouts.ts`, so the signed-in shells never reach the SSR bundle) and the same `MotionRoot`. If a render throws, it logs and returns the client-rendered shell (`clientOnlyBody`), so a visitor still gets a working page. No module state is written during a render (the *Animasi* store is set only in the browser).
- **Client:** `inertia/app.tsx` hydrates (`hydrateRoot`) when the root carries `data-server-rendered`, else renders as before. Shared title helper `inertia/lib/page_title.ts`.
- **First HTML:** `inertia_layout.edge` still writes `html[data-motion]` from the `display` prop (with or without SSR); the fallback `<title>` is left out when the page brings its own head (one title only); `robots` is `index, follow` on public pages (not the 404) and `noindex, nofollow` elsewhere (`public/robots.txt` still disallows everything until launch); a `<noscript>` style shows scroll-in content without JavaScript.
- **Security:** CSP, HSTS, frame and sniffing headers unchanged (Inertia's page data is a `type="application/json"` script, no inline code); the public host still sets no cookie and has no CSRF; public pages send `Cache-Control: public, max-age=300` and `Vary: X-Inertia`.
- **ClientOnly:** `inertia/components/client_only.tsx` per design-system.md "Client-only blocks": fixed-ratio poster on the server and first paint, dynamic import when the box is within one screen, WebGL check, `reducedMotion` and `active` (on screen and tab visible) passed to the block, error boundary and `onFail` back to the poster, cross-fade from the poster.
- **Error pages:** `app/exceptions/handler.ts` adds 419 (`expired`) and tells 503 (`unavailable`) apart inside the 5xx range (numeric keys expand before ranges); the page offers the status page on server errors.

### 2. Auth pages

- `inertia/layouts/auth_layout.tsx` (studio login-page-04): the form card first (DOM and phones), a brand panel beside it from 1024 px (brand gradient, drifting light, brand line, promise and three real claims from `beranda.md`; the console gets its own line). The exam site keeps the plain style. Page headings restyled; no route, validation, Turnstile or flow changed (`/masuk`, `/daftar` with the D-498/D-502/D-504 behaviour, password reset, 2FA, email confirmation, both invitation pages). New copy `auth.panel.*`.
- `inertia/layouts/error_layout.tsx` and `inertia/pages/errors/error.tsx` (studio error-page-03): large gradient code (decorative), icon box, title, body, "Kode …", home and back buttons, reload for 419, status page link for 5xx. New copy `errors.expired`, `errors.unavailable`, `errors.code`, `errors.back`, `errors.status_page`.

### 3. Public site (D-435)

- **Server:** `PublicController` renders React pages for `/`, `/fitur`, `/harga` (new routes `public.home`, `public.features`, `public.pricing`), Kabar, Acara, Cerita Sekolah, the three legal pages and the public 404; the Edge views in `resources/views/public/` are gone. `app/publishing/site.ts` adds the `site` prop (sign-up and sign-in URLs on app., early-access switch, status page, canonical origin, year) and the public headers. The public group loads the `publishing` and `marketing` translations.
- **Layout and parts:** `inertia/layouts/public_layout.tsx`; `inertia/components/marketing/` — `navbar.tsx` (transparent over the hero, `glass-strong` on scroll; Produk and Sumber menus open on click and keyboard; phone sheet from the right), `footer.tsx`, `parts.tsx` (`Reveal` scroll-in on the shared Motion variants, page-local `IconBox`, `Eyebrow`, `Pill`, `Tag`, `HeroBackdrop`, `SectionHeading`, `TickItem`), `public_head.tsx` (title, description, canonical, Open Graph, Twitter), `page_hero.tsx`, `early_access_block.tsx` (waitlist block as a link to `app.…/daftar`, closing band), `ship_status.ts`, `site.ts`, `hero_globe.tsx`. CSS decoration in `inertia/css/marketing.css` (drifting colour fields, fading grid and dots, moving border, shine; all still under reduced motion, hidden in forced colours).
- **Pages** (`inertia/pages/public/`): `home` (hero with gradient brand line and the cobe globe in `ClientOnly`, Satu hari timeline, four steps with a phone mock, Yang bisa Anda buat bento with category icon boxes, roles, data, SD and madrasah, prices in brief, early access), `features` (eight groups, sticky index on laptops, chip row on phones, Segera hadir section), `pricing` (four plan cards, add-ons, conditions as `details`/`summary`, payment steps, early access), `legal` (version pills, notes, side index), `announcements`, `events`, `stories`, `article`, `not_found`.
- **Copy:** `resources/lang/id/marketing.json`, from `docs/drafts/marketing-site/pages/beranda.md`, `fitur.md`, `harga.md`, D-157/D-158/D-159 (prices, add-ons, Game kelas trial), D-498 (free month), D-500 (SIGRAK Pengawas, free basic access for invited teachers, collective licences later). No invented numbers, quotes or testimonials; testimonials left out.
- **Honest states:** the SIGRAK Pengawas price is "Harga diumumkan saat langganan dibuka" (not decided); every feature whose slice has not shipped carries "Segera hadir" (`ship_status.ts`, the README ship check); the main call to action is "Daftar akses awal" while early access is on, "Coba gratis" otherwise.
- **3D hero:** `cobe` 2.0.1 (MIT, published 2026-03-19), lazy chunk through `ClientOnly`, turns towards Indonesia, still frame under reduced motion, draggable, draws only while active, DPR capped at 2, destroyed on unmount; CSS sphere poster. External to the SSR bundle (never executed there).

### 4. Codex visuals

Briefs `ai/prompts/005-bagikan-situs.md` (share images for `/`, `/fitur`, `/harga`), `006-satu-hari.md` (four day scenes), `007-wizard-ponsel.md` (phone wizard), `008-jenjang.md` (SD and MI pair), queued in `ai/README.md` (batches `site-share`, `site-home`). The auth brand panel is the stand-in for the existing brief 001 (`masuk-kkg`). CSS placeholders meanwhile (gradient bands, CSS phone, CSS globe poster).

### Tests and checks

- New: `tests/functional/ssr.spec.ts` (home, Fitur, Harga, 404 and sign-in pages on app., admin. and ujian. arrive server-rendered with their content and head; app pages stay client-rendered; the call to action follows the early-access switch; Inertia JSON visits carry `site`; a signed-in teacher's name and email never appear in a guest page or on the public site, which sets no cookie even with the app's cookie) and `tests/unit/ssr_pages.spec.ts` (server config and SSR entry name the same folders; heavy libraries stay out of the SSR entry). `tests/unit/translations.spec.ts`: "prompt" allowed in the two brand-promise keys (D-017, D-459), the brand line "lebih sigrak" exempt from the product-name spelling check.
- `pnpm lint`, `pnpm typecheck`, `node ace test` (all passed, see the report), `pnpm build`, `node scripts/design-tokens/contrast.mjs`, `pnpm exec prettier --check .` pass. Production build checked by hand: SSR from `build/ssr`, `/assets/server/ssr.js` and `/ssr/ssr.js` are 404.
- Screenshots: `docs/screenshots/ux12/` (README).
- **Keyboard walk (in the browser by script and by hand-reading):** skip link first; navbar Produk/Sumber open with Enter/Space and arrows, Esc closes and returns focus; Harga, Masuk and the call to action follow; the phone menu opens as a sheet with a labelled close button, Esc closes it; plan cards, conditions (`summary` is focusable, Enter toggles) and every link are reachable in DOM order; the globe is `aria-hidden` and never takes focus.

## Choices made (listed for review; no decision written)

- **SSR output in `build/ssr`**, not the default `public/assets/server`, so the bundle is never public.
- **Auth and error pages render on the server on every host** (not only on sigrak.com), as the task asked; app pages stay client-rendered (D-389 unchanged).
- **FAQ:** `harga.md` says "no FAQ block" (bahasa-indonesia-plain). The studio faq layout is used for the "Uji coba dan sesudahnya" conditions as open/close rows with question-shaped summaries, every answer in the HTML. If the owner wants plain sections instead, it is a markup change.
- **Product names written "SIGRAK Guru/Sekolah/Pengawas"** (D-469 spelling); "Sigrak Binaan" is "SIGRAK Pengawas" after D-500.
- **Fitur "Lompat ke"**: a scrollable chip row instead of a select, so it works without JavaScript.
- **Data section** of the home page is text only (no lock or shield picture), as `beranda.md` §6 asks.
- **Navbar and footer** link only to pages that exist; role, level, company and trust pages join as they are built.
- **Translation test** relaxed for the D-017 brand line and promise (see Tests).

## Left (follow-ups)

- **Public pages not built:** `/untuk-guru`, `/untuk-kepala-sekolah`, `/untuk-operator`, `/untuk-pengawas`, `/sd`, `/madrasah` (copy drafts exist), `/kontak` with the Turnstile form, `/bantuan`, `/tentang`, `/mitra`, `/karier`, `/keamanan`, `/kebijakan-ai`, `/praktik-baik`, `/apa-yang-baru`, `/panduan` on sigrak.com; then the full mega menu and footer columns (company, trust, WhatsApp, email, visitor counter, app version).
- **Interactive techniques of D-503 not built:** interactive demo on sample data, price calculator, command palette on the public site, public chatbot (D-443).
- **Share images and icons:** `og:image` once brief 005 is installed; favicon and app icons after the logo (brief 004). `sitemap.xml` and allowing crawlers in `robots.txt` at launch.
- **Prices still placeholders in the drafts:** tax line and payment confirmation time (D-460) are left off the page; the SIGRAK Pengawas price and the N of free supervision (read from the console setting once it exists).
- **Swap page-local parts** for UX-02's `IconBox` and `Eyebrow` (`inertia/components/patterns/`) when they land.
- **Install Codex deliveries** 005–008 and 001 in place of the CSS placeholders.
- **PDF translation** of the changed `design-system.md` and `developer-handbook.md` lines into `docs/pdf/src/`.
- Performance pass on reference devices (Lighthouse LCP/CLS/INP) once the pages run on staging.
