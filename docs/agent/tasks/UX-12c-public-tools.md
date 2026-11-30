# UX-12c — Public site tools: contact form, interactive demo, price calculator

- **Phase:** R (UI overhaul, D-501)
- **Status:** in-progress
- **Owner:** ux/ux-12c-public-tools
- **Depends on:** UX-12 (partial), D-435, D-443, D-503
- **Can run in parallel with:** UX-12b (owns navbar, footer, `parts.tsx`, `marketing.json`, the other pages), UX-05, RS-37, RS-38, RS-39

## Goal

The interactive parts of `sigrak.com` from D-503: `/kontak` with a Turnstile-protected form, an interactive demo on sample data (`/demo`), and a price calculator (`/harga/hitung`).

## Read first

- `docs/agent/tasks/UX-12-public-site.md`, `docs/drafts/ui-overhaul-plan.md` § UX-12
- `docs/drafts/marketing-site/README.md`, `sitemap.md`, `pages/harga.md`, `pages/beranda.md`; D-157, D-158, D-159, D-460, D-498, D-500 in `DECISIONS.md` (prices and add-ons; never invent a price)
- Skills `sigrak-ui`, `sigrak-web` (Turnstile, rate limits, personal data), `sigrak-feedback`, `bahasa-indonesia-plain`
- Existing Turnstile code from RS-32/RS-36 (search `turnstile` in `app/`)

## Output

- Route names `public.contact` (`/kontak`), `public.demo` (`/demo`), `public.pricing_calculator` (`/harga/hitung`) — UX-12b adds them to `inertia/components/marketing/site_links.ts` with `ready: false`; flip them to `true` once merged with UX-12b (if UX-12b is not on `main` yet, leave a handoff note instead).
- Contact form: name, email or WhatsApp, school (optional), topic, message; Turnstile (skipped when not configured, as elsewhere), per-IP flood brake and per-email limit, stored in a new table with a retention rule and a console inbox (or another destination the docs already decide — check first; if the docs decide nothing, choose the smallest safe option and list it under "Choices made" for the owner). The public host sets no cookie today: keep it that way or record why not.
- Demo: a guided walk through a teacher's flow on built-in sample data only (no account, no AI call, no network write), client-side, SSR poster.
- Price calculator: only prices and add-ons that are decided; undecided ones shown as "diumumkan" exactly like the pricing page; Indonesian number format.
- Copy in a new `resources/lang/id/marketing_tools.json` loaded for the public group (avoid editing `marketing.json`, which UX-12b owns).
- Tests (functional + unit), screenshots `docs/screenshots/ux12c/` (360/1280, light/dark, README).

## Done when

- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm format:check`, full `node ace test`, `node ace build` pass
- [ ] Contact form tested for refusal, limits, Turnstile, and no personal data in logs
- [ ] Screenshots, reduced-motion note, keyboard walk in the Result

## Result

(filled by the agent)
