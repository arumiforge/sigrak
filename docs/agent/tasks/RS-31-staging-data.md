# RS-31 — Synthetic staging data that looks like a busy SIGRAK (D-497)

Status: done · Branch: `rs/rs-31-staging-data`

## Goal
Staging (`sigrak.web.id`, its own VPS) holds only synthetic sample data that covers every feature, role and record type at a realistic scale, so no real data is ever copied to staging.

## Result
- `node ace staging:seed [--scale=tiny|small|medium|large] [--seed=2026]` (`commands/staging_seed.ts`) runs the steps in
  `database/staging/` (schools and people, school years, timetables, staff, calendars and layers, exams, AI, console
  content) as the database owner; layer proposals, kecamatan agreements, team AI keys and settings go through the real
  functions. Inventory per table, rules, counts, scales and demo logins: `docs/drafts/staging-data.md`. Server guide
  (fill, reset by drop and recreate, never production): `docs/server/data-contoh-staging.md`, linked from the server
  README and `compose-and-processes.md`.
- Guard (`database/staging/guard.ts`): only `APP_ENV` staging, development or test; `NODE_ENV=production` needs
  `APP_ENV=staging`; the domain `sigrak.com` is always refused. `deploy/compose.yaml` now passes `APP_ENV` and
  `STAGING_DEMO_PASSWORD` to the app containers; `start/env.ts` declares both (optional). Fresh only: a database with a
  school is refused. Deterministic per seed; dates relative to the run.
- Synthetic data only: invented names from name-part lists, every address on `staging.sigrak.test`, NIP with
  appointment month `00`, NPSN starting `99`, school names with "Contoh", fake AI keys, RFC 5737 IP addresses. One
  shared password from `STAGING_DEMO_PASSWORD`; 11 school-side demo logins, 17 staff demo logins (all 12 roles, every
  scope kind incl. Penjualan by kabupaten, by named schools and without area, Koordinator wilayah by province and by
  kecamatan + school), one demo exam card.
- Counts at `medium` (seed 2026): 60 schools (34 full, 18 partial, 8 empty; 43 SD, 17 MI) in 6 provinces and 14
  regencies, 941 school accounts (798 active teachers), 14 pengawas, 1,378 classes over three years, 10,737 teaching
  assignments, 11,235 timetable rows, 76 exam sessions with 3,873 exam cards, 632 teacher AI keys, 2,311 generations
  with 6,977 usage rows, 220 help requests (22 overdue), 45 problems, 24 good practices, 37 staff accounts, 636 activity
  rows, plus Kabar, Acara, Cerita, legal pages, proposals, notices and region-change reviews.
- Timings (cloud container, local PostgreSQL 19): tiny 8.5 s (cold), small 4.3 s, medium 12.6 s, large 79.2 s
  (400 schools, 6,628 school accounts, 84,658 timetable rows, 20,008 generations). Timetables take most of the time.
- Tests: `tests/unit/staging_guard.spec.ts` (guard combinations, password rule, fake identifiers, determinism);
  `tests/functional/staging/staging_seed.spec.ts` (tiny scale: counts per area match the database, unread and waiting
  states exist, only `.test` addresses, fake NPSN/NIP, saved timetables pass `checkRows`, demo logins open their pages
  on app. and admin., the demo exam card signs in on ujian., a non-empty database is refused, the command refuses
  `APP_ENV=production`).
- Not covered because the tables do not exist yet: pupils (exam cards stand in), subscriptions and payments (only trial
  columns), chatbot conversations, web-push notifications, content documents beyond the `demo` template, RS-32's
  early-access applicants (extension point: one more step in `STEPS` of `database/staging/staging_seeder.ts`).
  `calendar_snapshots` and password-reset tokens are made by the app when used, so none are seeded. Mail, storage and
  chatbot integration settings stay empty on purpose (staging uses env; the owner adds real chatbot keys if wanted).
- Found on the way: `migration:fresh` fails on this schema (it does not drop the functions the first migration
  creates), so `pnpm db:fresh` is broken; the guide resets staging by dropping and recreating the database instead.
