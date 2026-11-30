# UX-12c — Public site tools: contact form, interactive demo, price calculator

- **Phase:** R (UI overhaul, D-501)
- **Status:** done (PR #68)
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

- [x] `pnpm lint`, `pnpm typecheck`, `pnpm format:check`, full `node ace test`, `node ace build` pass
- [x] Contact form tested for refusal, limits, Turnstile, and no personal data in logs
- [x] Screenshots, reduced-motion note, keyboard walk in the Result

## Result

### Built

- **Routes** (`start/routes/publishing.ts`; the public group now also loads `marketing_tools`): `public.pricing_calculator` GET `/harga/hitung`, `public.demo` GET `/demo`, `public.contact` GET `/kontak` (`?topik=school|trial|help|partner|other` preselects the topic, so role pages can link `/kontak?topik=school#formulir`), `public.contact.send` POST `/kontak`. Console group `admin.contact_messages.*`: `/pesan-kontak`, `/pesan-kontak/:message`, `…/dijawab`, `…/belum-dijawab`, `…/hapus`. Controllers `app/publishing/controllers/public_tools_controller.ts` and `console_contact_messages_controller.ts`.
- **Contact form** (`inertia/pages/public/contact.tsx`, studio contact-us-page-04): name, role (chips: Guru, Kepala sekolah, Operator sekolah, Pengawas, Lainnya), school or area (optional), one field "Email atau nomor WhatsApp" (with an `@` it is an email, otherwise an Indonesian mobile number stored as `+628…`), topic, message (10–2.000 characters, live count); privacy note linking `/kebijakan-privasi`; shortcut cards beside it (sign up, calculator, demo, Masuk, status page). Reading rules in `app/publishing/contact.ts` (`readContactForm`).
  - **No cookie, no session** (kept as today): the page posts JSON with `credentials: 'omit'`; the server refuses a browser `Origin` from another host and `Sec-Fetch-Site: cross-site` (403), and a cross-site page cannot post JSON without a CORS preflight this host never grants, so no CSRF token is needed. Without JavaScript the browser posts the form itself and the server sends the page back with the errors (422) or the sent state (200), no redirect.
  - **Protection:** Turnstile when on (same switch and keys as elsewhere; the token must be solved on `sigrak.com`; skipped when off), per-IP flood brake 30 per 10 minutes (D-479), 3 messages per hour per email or number, a hidden honeypot (`website`: answered "sent", nothing stored). Limiter keys are HMACs of the IP and the address, so the limiter store never holds them in the clear. Responses carry `Cache-Control: no-store`.
  - **Storage and retention:** table `contact_messages` (migration `1764950000001`; no school, no RLS, no IP; checks for status, exactly one way back, role and topic; the activity-log subject check is rebuilt from the list in the database plus `contact_message`, so subjects other migrations add stay). Daily job `contact-messages-prune` (01.35 WIB, `app/publishing/contact_retention.ts`): deleted 180 days after marked answered, 365 days after arrival when never marked. The activity log gets `contact_message.receive` with the topic only.
  - **Console inbox** "Pesan kontak" (Bantuan group, `inertia/pages/console/contact_messages.tsx`, `contact_message.tsx`): tabs Belum dijawab / Sudah dijawab with counts, oldest unanswered first, 25 per page, email masked `na***@contoh.id` and number `0812-****-7890` in the list; one message shows the full email or number with "Balas lewat email" (mailto) and "Balas lewat WhatsApp" (wa.me), "Tandai sudah dijawab" / "Tandai belum dijawab", "Hapus pesan" (confirm dialog, final), who marked it and when, and the retention line. Answer, reopen and delete are logged with the id only.
  - **Feedback** (feedback.md): field errors under each field with a summary on top that takes focus and links to the fields (tier 3); refusals for the whole form (limits, other site, network, server) as a banner inside the form (tier 2); the sent state as a result panel that takes focus, with next steps (tier 4). No toast: the public site has none.
- **Demo** (`inertia/pages/public/demo.tsx`, data `inertia/components/public_tools/demo_data.ts`; studio multi-step-form on the UX-02 stepper): the home page's four steps on the RPM wizard of content-engine.md — Pilih templat (RPM; Bank Soal, LKPD, Quiz Battle marked "Tidak ada di demo"), Jawab pertanyaan (locked "Kelas 4A · IPAS · Fase B · 2 JP" from the schedule; Kapan; Apa: three IPAS Fase B topics with two goals each; Cara: the six learning models of the wizard and kondisi murid as counts only, D-295), SIGRAK menyusun (design → meetings → assessment, the RPM step plan, with a plain note that no AI is called), Periksa dan ubah (an RPM in the four planning components of pembelajaran mendalam: Identifikasi, Desain pembelajaran, Pengalaman belajar, Asesmen; "Perbaiki bagian ini" on Mengaplikasi swaps in a prepared text with Urungkan; Ubah on every activity and assessment row; Unduh PDF explains what the app does). The CP row says it is filled from the CP in force, so no regulation text is invented. Everything runs in the browser: no request, no AI, nothing stored; the server renders step 1 as the poster; a "Contoh" tag stays on the panel.
- **Price calculator** (`inertia/pages/public/pricing_calculator.tsx`, logic `inertia/components/public_tools/price_quote.ts`; studio pricing-component): payer cards (Guru, Sekolah, Pengawas) with a sliding highlight; teacher: "Apakah sekolah Anda berlangganan SIGRAK Sekolah?" (Rp60.000 or Rp50.000) and the Game kelas 7-day note (D-159); school: 0–200 teachers with −/+ or typing, the six D-158 add-ons at Rp50.000 (Buku Induk "Segera hadir" as on /harga), collective licences "sedang disiapkan"; pengawas: "Harga diumumkan saat langganan dibuka" and the free rule without a number (D-500). Sticky glass summary: lines animate in and out, amounts count from the old to the new value (final at once under reduced motion), "Dibayar sekolah", "Dibayar setiap guru sendiri, masing-masing Rp50.000", "Jumlah untuk sekolah dan gurunya", the QRIS unique-code note, the early-access month when on, "Salin tautan hitungan". The state lives in the address (`?untuk=sekolah&guru=12&tambahan=simulasi-tka,rapor`), so the server renders a shared calculation. A unit test checks the amounts against `/harga`'s copy.
- **Copy:** `resources/lang/id/marketing_tools.json` (contact, calculator, demo, inbox); `nav.console.contact_messages`, palette keywords, audit labels in `staff.json`. `marketing.json` untouched (only its `cta.*` keys are read).
- **Docs:** `docs/final/data-model.md` Console row; `THIRD_PARTY_NOTICES.md` studio sources; screenshots `docs/screenshots/ux12c/` (README). No new package.

### Tests and checks

- New `tests/functional/publishing/public_tools.spec.ts` (17): the three pages server-rendered with title, canonical and share tags, no cookie, cache header; a shared calculation and the pengawas text from the address; topic preselect without injection; a message stored, 201, no cookie, `no-store`, activity log with the topic only; WhatsApp stored as `+62…`; refused fields with their messages; foreign Origin, `Sec-Fetch-Site: cross-site` and a broken Origin refused; honeypot; 3 per address per hour (then 429; another address still passes); per-IP flood brake; Turnstile missing, wrong, solved on `app.`, unreachable, good; the no-script path (422 page with errors, 200 sent page); **no personal data in the logs** (the pino stream captured at trace level while sending, refusing and with Turnstile unreachable: no name, email, number, school or message text); inbox list masked and one message in full; answer, reopen, delete logged with ids only; a role without `help_requests.manage` gets 403; retention boundaries.
- New `tests/unit/public_tools.spec.ts` (14): form reading and cleaning, copy for every problem, email masking, decided prices and the `/harga` amounts, teacher/school/pengawas quotes, address state round trip and fallbacks, demo steps and every sample key's copy.
- `pnpm lint`, `pnpm typecheck`, `pnpm format:check`, `node ace build` and the full `node ace test` pass; the migration runs up and down in the test runner.

### Reduced motion

Under emulated `prefers-reduced-motion: reduce` (and the *Animasi* switch): demo steps cross-fade without sliding; the build step is finished at once ("RPM selesai disusun.", button enabled); "Perbaiki bagian ini" swaps without the shimmer wait; spinners stop (`motion-safe:animate-spin`); calculator amounts show the final value at once and lines appear without height animation; the payer highlight jumps instead of sliding. Every state keeps its text, so nothing is lost. The summary card's glass is `glass-strong` with its solid fallback.

### Keyboard walk

- **Kontak:** skip link → navbar → Nama → Email atau nomor WhatsApp → Peran (one stop, arrows move between chips; the chosen chip shows a tick, not colour alone) → Sekolah → Topik → Pesan → Kebijakan Privasi → Kirim pesan → the shortcut cards. With errors, focus moves to the summary, whose links jump to each field; after sending, focus is on "Pesan Anda sudah terkirim"; "Kirim pesan lain" brings it back to Nama. Chips show a focus ring (`has-[:focus-visible]`).
- **Demo:** Lanjut moves focus to the next step's heading; done steps in the stepper are buttons back; the goals refusal focuses the goals group with its message; when building is done, focus lands on "Lihat hasilnya"; Ubah opens a textarea with focus, Esc cancels and Simpan returns focus to Ubah; Perbaiki bagian ini and Urungkan are buttons; no trap.
- **Hitung biaya:** payer cards and the subscription question are radio groups (arrows); −/+ buttons have names ("Tambah satu guru"); the number field takes digits; add-ons are checkboxes; the total is announced politely (`aria-live`); "Salin tautan hitungan" reports in a live line (on plain `http` the clipboard is unavailable and the page says to copy the address).
- **Konsol Pesan kontak:** tabs, rows as links, then the message page's buttons in order; delete opens the confirm dialog.

### Choices made (for the owner; no decision written)

1. **Destination:** a new table with a console inbox, no mail notification (the docs name no inbox address; `[Email]` is still a placeholder).
2. **Who reads it:** staff with `help_requests.manage` (Owner, Admin, Support), not limited by area, because messages carry no school or region. No ability key was added (abilities.ts leaves new keys to the integrator); if Penjualan should read school enquiries, add a `contact_messages.*` key later.
3. **Retention** (privacy §7 still reads "[Jumlah] bulan setelah pesan dijawab"): 180 days after marked answered, 365 days after arrival when never marked; constants in `contact_retention.ts`. The legal draft keeps its placeholder until the owner picks.
4. **Fields:** the privacy policy's list (name, role, school or area, email or WhatsApp, message) plus a topic; email and WhatsApp share one field.
5. **Limits:** 30 per 10 minutes per IP, 3 per hour per email or number; a honeypot as well.
6. **No cookie** on sigrak.com: a JSON post with an Origin check instead of a CSRF token.
7. **Tim SIGRAK's WhatsApp number and email are not shown** on `/kontak`: both are placeholders in the drafts. Add them once decided (a console setting would fit F-005).
8. **Demo sample:** IPAS kelas 4 (Fase B) with three topics of that grade; texts written for the demo and labelled "Contoh"; the CP row does not quote the CP.
9. **"Jumlah untuk sekolah dan gurunya"** is a sum for comparison only; the page says plainly that each teacher pays their own SIGRAK Guru (D-157). No tax line (handled offline, D-460).

### Handoff and follow-ups

- **Done after merging UX-12b (PR #67):** `public.contact`, `public.demo` and `public.pricing_calculator` are `ready: true` in `inertia/components/marketing/site_links.ts`, so the navbar, footer, role pages and `/harga` link to them. Still open: role pages linking `/kontak?topik=school#formulir`, and retaking the screenshots with the UX-12b navbar and footer.
- `docs/pdf/src/` translation of the new `data-model.md` row.
- Owner: retention period, contact channels (WhatsApp, email, service hours), whether Penjualan reads the inbox.
- Screenshots were taken on the development server; retake on staging with UX-12b's navbar and footer.
