# RS-32 — Early access: beta sign-up, approval, invitations, free month (D-498)

Status: done · Branch: `rs/rs-32-beta-access`

## Goal
Production opens as early access: schools and individual teachers apply or are invited, Tim SIGRAK approves within a quota, and beta testers get one free month before the normal trial.

## Result

Design: `docs/drafts/early-access.md` (data model, flows, states, emails, console, settings, privacy, abuse protection, activity log). Code: `app/early_access/`, migration `1764800000001_create_early_access_tables.ts`, routes `start/routes/early_access.ts`, pages `inertia/pages/auth/early_access_*.tsx` and `inertia/pages/console/early_access*.tsx`, lang `resources/lang/id/early_access.json`. Screenshots: `docs/screenshots/rs32/`.

**Mode switch.** `early_access.enabled` in `app_settings` (Konsol › Pengaturan, logged). Without a row, env `EARLY_ACCESS` (`on`/`off`) decides, else on in production and off elsewhere. Tests turn it on per test.

**Public pages (app.).** `/daftar` stays the one entry: the instant sign-up while early access is off, the beta application while on (the sigrak.com "Coba gratis" links and old mails keep working; nothing moves when early access ends). School applications start with the NPSN, looked up live in the school directory (`/daftar/npsn/:npsn`, public reference data); an unknown NPSN asks for name, level and kabupaten/kota; an NPSN SIGRAK already serves is refused. Teachers give the kabupaten/kota (needed for Penjualan scope) and optionally their school's name. Consent tick with the privacy-policy link. Result page `/daftar/terkirim` ("Lamaran sudah kami terima" with the next steps, and a notice when the places are full) plus a "received" mail. Special links: `/daftar/undangan/:token` (school or teacher form with password; signed in at once; D-469 confirmation mail; one neutral page for used, revoked or expired links).

**Console (admin.).** `/akses-awal` (tabs Menunggu/Disetujui/Ditolak with counts, filter by kind, search, quota usage), `/akses-awal/:application` (data, Setujui with confirmation, Tolak with an optional reason in a dialog/sheet), `/akses-awal/undangan` (create link shown once to copy, list with states, revoke). Pengaturan: switch and the two quotas. Sekolah and Pengguna: "Tambah hari akses awal". Menu item "Akses awal" under Sekolah.

**Approval** creates in one transaction (new `newSchoolTransaction` in `app/tenancy/tenant_transaction.ts`: school and user first, then the tenant is set so the operator membership passes RLS): the school (directory data when matched), the operator account, or links an existing account with that email; teachers get an account with their own beta period. New accounts get a random password and a 7-day "Buat kata sandi" link (a password-reset token, which also confirms the email); existing accounts get a "Masuk" button. Decline mails the reason as written and says they may apply again (a new application row).

**Quota.** `early_access.school_quota` (20) and `early_access.teacher_quota` (100); used = schools / users with a beta period; checked under an advisory lock so concurrent approvals cannot overshoot. Full: approval is blocked with "Kuota sekolah sudah penuh (x dari y)…", the button is hidden with a notice; applicants still apply and wait. **Invitations bypass the quota** (staff chose to invite); the create form warns when the kind is full.

**Free month.** `schools.beta_started_at/beta_ends_at` (school applicants and invitations; covers its teachers through active memberships) and `users.beta_*` (individual teachers). `app/accounts/trial.ts`: the trial now starts at the later of `trial_started_at` and the latest covering beta end; `active` is true during the beta month too; new `inBeta` / `betaEndsAt`. Extension reuses `authorizeTrialChange` (mode `extend`: `trials.manage`, or `trials.extend` within scope up to the D-481 limit); an ended month reopens from today. Calm banner "Akses awal gratis sampai …" in the app layout (shared prop `earlyAccessUntil`) and the Akun trial section ("… Setelah itu, uji coba berlaku sampai …").

**Access (D-486 analogy, decided here).** New abilities `early_access.view`, `early_access.decide`, `early_access.invite` (Owner, Admin, Penjualan; Koordinator wilayah inherits Penjualan's). Owner/Admin: everywhere. Penjualan/Koordinator wilayah: applications whose kabupaten/kota, its province or the kecamatan is in their region scope (404 outside). A scope that is only a school list sees no applications, decides none and makes no invitations (403): applicants are not schools yet and area work stays with staff responsible for an area. Invitations are not region-bound, so any staff with `early_access.invite` and a region (or no limit) sees all links.

**Privacy and abuse.** Stored: name, email, school name/NPSN/level, region, optional message, decision/reason; no phone, no password. Daily `early-access-prune` job (`default` queue, 01.20 WIB) anonymises declined applications 90 days and approved ones 365 days after the decision; pending ones are kept. Activity rows carry ids and kinds only. Turnstile (new `config/turnstile.ts`, `app/services/turnstile.ts`; `TURNSTILE_ENABLED`/`_SITE_KEY`/`_SECRET_KEY`, CSP opened for Cloudflare only while on; fails closed) on the application and invitation forms. Flood brakes per IP: `/daftar` 120/min (as before), NPSN lookup 120/min, invitation form 120/min; per email 3 applications an hour; a repeat while pending changes and sends nothing (same answer).

**Activity log.** `early_access.apply` and `early_access.accept` (actor "Sistem"), `early_access.approve`, `.decline`, `.invite`, `.revoke`, `.extend`, `setting.updated` for the three keys; new subject types `beta_application`, `beta_invitation` (the column is 20 characters).

**Other changes.** `ActionMail` button is optional (informative mails); `writeSetting` exported and typed for booleans; the scheduler test counts one pending run per task; route sweep and guest-access lists know the new public routes.

**Tests.** `tests/functional/early_access/` (32 tests): switch off keeps the instant sign-up; apply as school (directory and typed), as teacher, existing account, NPSN taken, consent and region required, repeat while pending, quota-full notice, NPSN lookup; Turnstile missing/bad/unreachable/other host/good; per-email limit; approve school (school, operator, beta, trial start = beta end, set-password link works, banner prop, log) and teacher; existing account linked; quota full blocks and one place taken by the first approval; decline with reason, deciding twice refused, re-apply; retention; Penjualan province/regency scope, 404 outside; school-list-only, Support, Keuangan 403; invitations accept (teacher, school over quota), single use, expired, revoked, revoke twice, email taken, Penjualan vs school-list-only; beta → trial dates; school beta shared by teachers; extension with the trial limit (403 over 14 days) and for an individual teacher; settings logged and refused without `settings.manage`. Full suite: 665 passed.

**Checks.** `pnpm exec eslint .`, both `tsc` runs, `prettier --check .`, `node ace db:app-login`, `pnpm test` (on an own database, port and Redis), `node ace build`.

**Deviations from D-498.** None in substance. Choices D-498 left open, for the owner to confirm: invitations bypass the quota (with a warning); school-list-only staff get no access to early access; invitation links are not tied to a region; Penjualan cannot extend an individual teacher's month (a teacher without a school is outside every area, as for trials).

**Open questions for the owner.**
1. Turnstile keys are env-only for now; should they also be settable in Konsol › Integrasi (Fondasi settings rule), and should the existing sign-in forms get Turnstile too?
2. The privacy-policy draft (`docs/drafts/marketing-site/legal/kebijakan-privasi.md`) should list the early-access form data and the 90/365-day retention; not edited here.
3. Should applicants give a WhatsApp number (left out for data minimisation)?
4. Retention: 90 days for declined, 365 days for approved applications — keep?
5. Note on the cloud container: the shared Redis on 6379 refused writes during this session (`MISCONF`, failed RDB save), which breaks queue tests for every session; it was left untouched and an own Redis was used.

**Open questions 1–4 answered by D-502** (applied below); question 5 stays a container note.

## D-502 refinements (result)

Design updated in `docs/drafts/early-access.md` (all D-502 changes marked). Migration `1764810000001_early_access_refinements.ts`. Screenshots retaken in `docs/screenshots/rs32/` (see its README).

- [x] **Quota vs invitations.** New setting `early_access.invitations_bypass_quota` (Pengaturan, default off, logged). Off: a link of a full kind is not made ("Kuota … sudah penuh (x dari y), jadi undangan … belum bisa dibuat…"), and using a link is refused while the kind is full (inline message; the link stays open). On: RS-32 behaviour with the warning.
- [x] **Regional invitations.** `early_access_invitations.region_id` (province, kabupaten/kota or kecamatan, the staff-scope levels; null = every region). Owner/Admin: any region or none; Penjualan/Koordinator wilayah: must pick a region inside their scope (search `/akses-awal/undangan/wilayah` offers only those) and see/revoke only links inside it. Accepting checks the school (directory region of the NPSN, or the typed kabupaten/kota) lies inside: "Sekolah ini berada di luar wilayah undangan…". List shows "Berlaku di …"; the invitation page names the region.
- [x] **Teachers name their school.** Teacher applications and teacher invitations use the NPSN lookup component; region and kecamatan come from the school; the free kabupaten field is gone. The school becomes the teacher's home school (`teacher_home_schools`, one row per user, no `school_id`). `withinScopeForUser` and the Pengguna search include teachers whose home school lies in the area, so Penjualan of that region approve, extend the free month and the trial (D-481 limit unchanged).
  - **TODO (B-01, D-500, not built here):** unclaimed school workspaces. Teachers whose home school NPSN has no SIGRAK school join that school's unclaimed workspace; B-01 reads `teacher_home_schools` by NPSN and adds its own link column. Pointer in `app/early_access/home_school.ts`.
- [x] **Turnstile in the console.** Konsol › Integrasi › Turnstile: switch, site key, secret key (`integration_settings` key `turnstile`, encrypted with the app key, secret shown as last four, changes logged by field). **Decision:** env keeps Fondasi precedence: when any `TURNSTILE_*` is set, env decides and the console shows it read-only ("Diatur oleh server"); otherwise the console decides. Turnstile now also guards `/masuk` on `app.` and `admin.` (checked before the password; a failed check is not a wrong password); not on `ujian.`. CSP always allows `challenges.cloudflare.com` (the switch changes without a restart). Off in tests unless a test turns it on (fake verifier).
- [x] **WhatsApp and community links.** Application asks a WhatsApp number (normalised to `+628…`, 10–13 digits with the 0; consent text names it); lists show `0812-****-7890`, the detail page the full number with "Hubungi lewat WhatsApp" only to staff who may decide. Community links: Pengaturan › Tautan komunitas (`/pengaturan/tautan-komunitas`, `settings.view` / `settings.manage`): label, https URL, roles (kepala sekolah, operator, guru, pengawas; none = all), region (none/province/kabupaten/kecamatan), order, active; logged (`community_link.*`). Shown on Akun as "Komunitas SIGRAK" to signed-in users by role and school region (memberships, pengawas assignments, or the home school for teachers without a school); never public, never to waiting applicants. Staff audience left out (staff use the console).
- [x] **Retention.** Declined applications deleted 90 days after the decision; approved ones anonymised 5 years after the account stops being active = the latest of `users.last_active_at` (new, touched at most once a day on signed-in app pages), account creation and the beta end (own or the approved school's); paid-plan ends join when plans exist. Privacy-policy draft updated (application data, WhatsApp, community links, periods).
- [x] **Staging seeder hook:** RS-31's STEPS does not exist on this branch; skipped.

**Tests (D-502).** `tests/functional/early_access/` now 56 tests (new `community_links.spec.ts`, `turnstile.spec.ts`; invitations, apply, decisions, beta_period extended) and `tests/unit/phone.spec.ts`. Full suite: 692 passed. `tests/unit/eyd.spec.ts` knows "WhatsApp" as a name.

**Open questions (D-502).**
1. Turnstile on the instant sign-up (`/daftar` while early access is off) too? Fondasi lists registration; left out because D-502 named only sign-in.
2. Community links reuse `settings.view`/`settings.manage` (Owner, Admin). Should Pemasaran or Penjualan manage the groups of their region?
3. Should invitation forms also ask for a WhatsApp number (they do not now)?
4. A teacher with a home school who later joins a school stays reachable for Penjualan of the home-school region too; restrict to teachers without an active membership?

**Open questions 1–4 (D-502) answered by D-504**, applied in RS-36 (`tasks/RS-36-early-access-answers.md`).
