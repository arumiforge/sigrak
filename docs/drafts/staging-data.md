# Synthetic staging data (RS-31, D-497)

Staging (`sigrak.web.id`) holds only synthetic sample data that looks like a busy SIGRAK: many schools, roles and
records across every feature, so no real data is ever copied to staging. `node ace staging:seed` makes it.

- Code: `database/staging/` (one module per area, orchestrated by `staging_seeder.ts`), command
  `commands/staging_seed.ts`. Tests: `tests/unit/staging_guard.spec.ts`, `tests/functional/staging/staging_seed.spec.ts`.
- Server guide (Indonesian): [`docs/server/data-contoh-staging.md`](../server/data-contoh-staging.md).

## Rules the seeder keeps

| Rule | How |
|---|---|
| Never production | `database/staging/guard.ts`: runs only when `APP_ENV` is `staging`, `development` or `test`. With `NODE_ENV=production` (both servers) `APP_ENV` must be `staging`; a production container without `APP_ENV` is refused; the production domain `sigrak.com` is refused whatever the variables say. `deploy/compose.yaml` now passes `APP_ENV` from `stack.env` to every app container. |
| Fresh only | Refuses a database that already has a school. Reset = drop and recreate the database, migrate, seed (server guide). Not idempotent on purpose: a second run would double everything. If a run stops halfway, reset and run again. |
| Deterministic | One generator per step from `--seed` (default 2026) and the step name (`database/staging/random.ts`, mulberry32 from `#timetable/random`). The same seed and scale give the same schools, names, counts and states. Dates are relative to the moment it runs, so "overdue", "open now" and trial states stay meaningful; public ids, token hashes and encrypted values are random. |
| Synthetic people only | Names are random pairs from given-name and second-name lists in `database/staging/names.ts` (no list of real people). Every address is on the reserved `.test` domain (`staging.sigrak.test`, RFC 6761): nothing can be delivered. NIP: 18 digits (passes the profile rule `^[0-9]{18}$`) with appointment month `00`, which no real NIP has. NPSN: 8 digits starting with `99` (real NPSN do not, so it never clashes with the directory). School names always contain "Contoh". AI keys are `contoh-kunci-…` strings that cannot call a provider. Exam card passwords are random and encrypted. IP addresses only from the documentation ranges (RFC 5737). No phone, NIK, NISN or NUPTK column exists yet, so none is generated. |
| Reference data stays real | Regions (all of Indonesia, `regions:import` data), national holidays and the Jawa Tengah kaldik, the extracurricular catalog and the curriculum come from `docs/data` through their own idempotent importers (sigrak-data). On staging the calendar and catalog packages are switched on so the walkthrough shows them. |
| Tenancy | Writes as the database owner (`withOwnerConnection`, `db.connection('owner')`, D-489) with `school_id` always the row's school; RLS does not apply to the owner. Steps with complex rules (school and area proposals, following a kecamatan agreement, team AI keys, settings) go through the real functions inside a tenant or staff transaction, so their checks, notices and activity log run as in the app. Saved timetables come from the real generator over the year state read in the school's tenant transaction; the functional test checks them with `checkRows`. |
| Passwords | One shared password for every synthetic account, from `STAGING_DEMO_PASSWORD` (at least 12 characters with letters and numbers; never committed, never printed). Hashed once with the app's scrypt and reused. |

## Inventory: tables and what the seeder writes

Every table of the schema (`database/migrations/`), grouped by feature area. "Ref." = public reference data from
`docs/data`, loaded by the importers.

| Area | Tables | What staging gets |
|---|---|---|
| Regions and directory | `regions`, `region_imports`, `school_directory_entries` | Ref.: all regions of Indonesia. The NPSN directory (real schools of Kudus, Jepara, Pati) is not loaded by `staging:seed`; `db:seed` with `region_seeder` adds it if wanted (public data). |
| Region changes | `region_change_reviews` | Kecamatan changes: 3 pending, 2 rejected, 1 superseded. |
| Schools | `schools` | Synthetic SD and MI (≈ 25 % MI) over 17 real regencies in 6 provinces, Jawa Tengah heavy (Kudus, Pati, Jepara, Kota Semarang, Demak, Grobogan, Kabupaten Semarang, Surakarta, Rembang; Sleman, Bantul; Surabaya, Kabupaten Malang; Kota Bandung, Kabupaten Bogor; Lombok Timur; Makassar). Each school is full (≈ 55 %), partial (≈ 30 %) or empty (≈ 15 %). 8 % without kecamatan, 15 % without NPSN. Trials: pilot schools with a 365-day school length, school extensions running and ended, a few 30-day schools, the rest the default. The provinces outside the map files show on the console's "provinces without maps" list. |
| Accounts and roles (school side) | `users`, `school_memberships`, `supervisor_assignments`, `invitations`, `email_confirmation_tokens`, `password_reset_tokens` | Principal at every school; operator at full and partial schools (half of the empty ones); homeroom teachers per class (a quarter missing at partial schools); subject teachers per subject the classes take (PJOK, English, religions: Islam always, Christian 50 %, Catholic 20 %, others rarely, so some schools miss a religion teacher); spare teachers, a quarter of them with an ended membership. 40 % of teachers and principals have a (fake) NIP; 3 % have not confirmed their email (with a waiting confirmation link); 3 % have their own trial length. One teacher at two schools (role switch). One pengawas per regency with approved assignments and one pending request each. Open and expired invitations. No password-reset tokens (nobody asked). |
| Staff side (Tim SIGRAK) | `staff_users`, `staff_role_assignments`, `staff_password_tokens`, `staff_activity_logs` | One demo login per role and per kind of scope (table below), plus colleagues in random roles, one disabled account, one waiting for its set-password link, one with two roles. 2FA is not enrolled: Pemilik and Admin enrol at their first sign-in (D-343). A long activity log over four months. |
| School years and classes | `academic_years`, `classes`, `teaching_assignments` | Full schools: the current year and the two before it (closed), classes 1–6 with 1–3 rombel per grade (scale), Seni branch on some classes, assignments for every subject the class takes. Partial schools: the current year, one class per grade (grade 6 sometimes missing), some without a homeroom teacher. Empty schools: nothing. |
| Timetable | `timetable_settings`, `timetable_slots`, `timetable_drafts` | Full schools: the default frame and a saved timetable from the real generator (6 tries instead of 40), 3 % of lessons locked; 20 % keep a ready, unsaved draft instead. 30 % of partial schools have a failed draft. No queued or running drafts (no worker would pick them up). |
| Calendar | `calendar_items`, `calendar_snapshots`, `national_holidays` (legacy name), `layer_packages` (calendar) | Ref.: national holidays and the Jawa Tengah kaldik, active. Each full school has 5–10 own events (MPLS, STS, SAS, rapat komite, pentas seni, rapor, latihan TKA, kunjungan pengawas …), partial schools 0–3. Snapshots are made by the app when a user opens the calendar, so none are seeded. |
| Layers, proposals, kecamatan agreements | `layer_domains`, `layer_group_rules`, `layer_packages`, `catalog_items`, `layer_proposals`, `layer_hides`, `layer_notices`, `layer_stamps`, `school_package_choices` | Ref.: the extracurricular catalog, active. Teachers' proposals for their school (add an extracurricular, hide one): waiting (all of the demo SD's), approved (hides and additions applied by the operator) and rejected. A kecamatan agreement proposed by Dukungan, approved by Admin with an item, followed by schools of that kecamatan (notices to principals); one returned with a note; one waiting. Unread notices follow from these. |
| Curriculum | `curriculum_versions`, `subjects`, `subject_allocations`, `learning_outcome_elements`, `learning_outcomes`, `topics`, `learning_objectives`, `focus_items`, `focus_item_objectives` | Ref.: imported and published as `demo_seeder` does (D-482). |
| Exams (exam site) | `exam_sessions`, `exam_participants` | Full schools with grade 6: a closed TKA practice and an open or scheduled one; 40 % of partial schools a draft. One exam card per pupil (20–32 per grade 6 class), statuses by session (not started, in progress, submitted, expired). |
| AI layer | `ai_credentials`, `generations`, `generation_steps`, `ai_usage_logs`, `ai_purpose_models` | 45 % of teachers at full schools (20 % at partial) have 1–3 fake keys (active 85 %, invalid 10 %, disabled 5 %). Teachers with an active key have generations over the last 60 days (succeeded, failed with real error classes, cancelled) with three steps each and usage rows per attempt, so Kesehatan sistem has a month of activity. The demo Guru mapel has one invalid key; the other demo logins have none (a tester adds their own Gemini key). Purpose models for `document_short` and `document_long`. |
| Integrations and settings | `integration_settings`, `app_settings`, `ip_allowlist_entries` | Two Tim SIGRAK test keys (fake, marked "contoh, tidak aktif") through `addTeamKey`; trial default 14 days through `setDefaultTrialDays`. Mail, storage and chatbot settings stay empty: staging uses env (`MAIL_MAILER`, B2) and the owner adds real chatbot keys in the panel if wanted. School IP allowlist: active, ended and removed entries. |
| Help and support | `help_requests`, `help_request_notes`, `support_sessions` | Requests from every role and category over four months: new (some older than three days, i.e. overdue), in progress, done; replies, internal notes, status notes; a third of answered ones unread by the sender; the demo operator has three. Support sessions: ten ended, one open on the demo SD. |
| Bank Masalah and forum | `problems`, `problem_analyses`, `problem_reports`, `forum_meetings`, `forum_decisions` | Problems in all seven statuses with analyses from "analysed" on, some linked to help requests; two forum meetings held with decisions and one planned with an agenda. |
| Bank Praktik Baik | `good_practices` | Practices of every type, some linked to a problem. |
| Publishing | `announcements`, `announcement_reads`, `events`, `stories`, `legal_documents` | Kabar: published, targeted (region, level, role), running maintenance notice, scheduled, ended, a draft for sigrak.com; about 40 % of accounts have read the first three. Acara: upcoming, past, draft. Cerita Sekolah: two published, one draft. Legal pages: terms, privacy, student data published, a terms draft v2. |
| Maps | none (counts are a hash of village codes, `app/maps/demo_counts.ts`) | Nothing to seed; schools in six provinces make the "provinces without maps" list show. |
| Framework | `adonis_schema`, `adonis_schema_versions` | Migrations only. |

Not in the schema yet, so not seeded: pupils (students are records, but the table does not exist yet; exam cards stand in
for pupils), subscriptions, payments and prices (only trial columns exist), chatbot conversations and logs, web-push
notifications (the app's notices are `layer_notices`, unread help answers and unread Kabar, all seeded), content
documents (RPM, Bank Soal, LKPD, Quiz Battle, Paket Soal TKA: only the `demo` generation template exists), and the
early-access applicants of RS-32. **Extension point:** a new area is one module in `database/staging/` with a
`(ctx: SeedContext) => Promise<void>` step added to `STEPS` in `staging_seeder.ts`; it reads the schools, people and
staff made before it and reports with `addCount`. RS-32's applicants go there once their tables exist (a mix of
waiting, accepted and declined applicants on `staging.sigrak.test` addresses).

## Scales

`--scale=tiny|small|medium|large`, default `medium`.

| | tiny | small | medium | large |
|---|---|---|---|---|
| Schools | 6 | 15 | 60 | 400 |
| Rombel per grade (full schools) | 1 | 1–2 | 1–3 | 1–4 |
| Extra staff accounts | 2 | 6 | 20 | 40 |
| Help requests | 12 | 45 | 220 | 1,500 |
| Problems / good practices | 8 / 4 | 15 / 8 | 45 / 24 | 120 / 60 |
| Generations per teacher with a key | 1–2 | 2–6 | 3–12 | 3–15 |
| Synthetic activity log rows | 20 | 120 | 600 | 4,000 |

Why `medium` looks like a realistic first year: SIGRAK starts with SD/MI in Jawa Tengah (Kudus, Pati, Jepara first;
D-396) and spreads out. Sixty schools over 14 regencies, 43 of them in Jawa Tengah, with about ten rombel each
(typical SD/MI sizes of 6–12) give about 800 teachers, 117 principals and operators and 14 pengawas: close to the
"about a thousand school accounts" of a first year. A mix of full, partial and empty schools is what a first year of
sign-ups looks like. `large` (400 schools, 6,600 school accounts, 85,000 timetable rows, 20,000 generations) is for
load tests (k6) and slow-query checks, not for walkthroughs.

### Measured (cloud container, local PostgreSQL 19, 2026-11-30)

| Scale | Total | Reference data | People and years | Timetables | Rest |
|---|---|---|---|---|---|
| tiny | 8.5 s (first run, curriculum import cold) | 6.5 s | 0.2 s | 0.6 s | 1.2 s |
| small | 4.3 s | 2.5 s | 0.2 s | 1.2 s | 0.4 s |
| medium | 12.6 s | 2.5 s | 0.7 s | 7.9 s | 1.5 s |
| large | 79.2 s | 2.4 s | 2.9 s | 63.8 s | 10.1 s |

The staging VPS has a smaller CPU share (`compose.staging.yaml`), so expect two to three times longer there.

### Counts at `medium` (seed 2026)

| Area | Count |
|---|---|
| Schools (full / partial / empty) | 60 (34 / 18 / 8); 43 SD, 17 MI |
| Provinces / regencies with schools | 6 / 14 |
| School accounts / memberships | 941 / 928 (active: 798 teachers, 60 principals, 57 operators) |
| Pengawas / their assignments (pending) | 14 / 60 (13) |
| Invitations (open or expired) / email confirmations waiting | 68 / 35 |
| Academic years / classes (current year) / teaching assignments | 120 / 1,378 (528) / 10,737 |
| Timetable settings / slots / drafts saved, ready, failed | 34 / 11,235 / 28, 6, 5 |
| Staff accounts (demo) / activity log rows | 37 (17) / 636 |
| School calendar packages / events | 44 / 284 |
| School proposals waiting, approved, rejected | 21, 5, 2 |
| Area proposals approved / returned or waiting / schools following | 2 / 2 / 2 |
| Exam sessions (closed, open, scheduled, draft) / exam cards | 76 (34, 19, 15, 8) / 3,873 |
| Teacher AI keys / generations (succeeded, failed, cancelled) | 632 / 2,311 (1,881, 297, 133) |
| Generation steps / AI usage rows | 6,933 / 6,977 |
| Help requests (new, in progress, done; overdue) / notes | 220 (26, 48, 146; 22) / 453 |
| Problems / analyses / linked reports / forum meetings / decisions | 45 / 31 / 23 / 3 / 9 |
| Good practices / Kabar / reads / Acara / Cerita / legal pages | 24 / 8 / 1,131 / 4 / 3 / 4 |
| Support sessions / IP allowlist / region change reviews (pending) | 11 / 4 / 6 (3) |

The command prints the full list after every run.

## Demo logins

Password: `STAGING_DEMO_PASSWORD` for all of them. The command prints this list at the end of every run.

| Area | Login | Role and scope |
|---|---|---|
| app. | `demo.kepala-sekolah@staging.sigrak.test` | Kepala sekolah, full SD in Kudus |
| app. | `demo.operator@staging.sigrak.test` | Operator, same SD (three help requests, proposals waiting for approval, an open support session on the school) |
| app. | `demo.guru-kelas@staging.sigrak.test` | Guru kelas / wali kelas, same SD |
| app. | `demo.guru-mapel@staging.sigrak.test` | Guru mata pelajaran, same SD (one invalid AI key) |
| app. | `demo.kepala-madrasah@staging.sigrak.test` | Kepala madrasah, full MI in Kudus |
| app. | `demo.guru-mi@staging.sigrak.test` | Guru kelas, same MI |
| app. | `demo.guru-dua-sekolah@staging.sigrak.test` | Teacher at the SD and the MI (role switch) |
| app. | `demo.operator-sekolah-baru@staging.sigrak.test` | Operator of a partial school |
| app. | `demo.guru-uji-coba-habis@staging.sigrak.test` | Teacher whose trial ended |
| app. | `demo.kepala-sekolah-kosong@staging.sigrak.test` | Principal of a new, empty school |
| app. | `demo.pengawas@staging.sigrak.test` | Pengawas with approved schools and one pending request |
| admin. | `demo.tim-pemilik@…`, `demo.tim-admin@…` | Pemilik, Admin (enrol 2FA at first sign-in) |
| admin. | `demo.tim-validator@…`, `demo.tim-validator-mi-agama@…` | Tim Validasi: everything; MI + Islamic field |
| admin. | `demo.tim-konten@…`, `demo.tim-kurikulum@…` | Tim Konten; Tim Kurikulum (SD) |
| admin. | `demo.tim-dukungan@…`, `demo.tim-dukungan-jateng@…` | Dukungan: every school; Jawa Tengah |
| admin. | `demo.tim-pemasaran@…` | Pemasaran, Jawa Tengah |
| admin. | `demo.tim-penjualan-kudus@…`, `demo.tim-penjualan-sekolah@…`, `demo.tim-penjualan-tanpa-wilayah@…` | Penjualan: Kabupaten Kudus; three named schools; no area yet (sees nothing) |
| admin. | `demo.tim-korwil-jateng@…`, `demo.tim-korwil-kecamatan@…` | Koordinator wilayah: Jawa Tengah; one kecamatan plus one named school |
| admin. | `demo.tim-keuangan@…`, `demo.tim-teknisi@…`, `demo.tim-peneliti@…` | Keuangan, Teknisi, Peneliti |
| ujian. | `demo-peserta` (card user name, not an email) | Exam card in the demo SD's open TKA practice session |

The other exam cards (`peserta001`, … per session) have random encrypted passwords, as real cards do.
