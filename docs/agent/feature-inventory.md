# Feature inventory

One place for each feature's real state (D-546). Every R5 slice updates its rows in its PR. The developer handbook describes the rules and links here instead of claiming build status. Generated 2026-12-13 by RS-60 from the code on `main` at that date; only code now in the repository counts (Phase R rebuilt everything).

## Status values

| Column | Value | Meaning |
|---|---|---|
| Impl. | planned | No code on the new stack |
| Impl. | partial | Some code in `app/`, `inertia/`, `database/` or `start/`, but not the whole feature as decided |
| Impl. | built | The decided v1 scope is coded |
| Verified | none | No tests cover it |
| Verified | tests | Japa tests in `tests/` cover it |
| Verified | staging | Tests, and a trial on a live server is recorded (e.g. `sigrak-1` in `docs/server/panduan-sigrak-1.md`, a task Result) |
| Req. | open | Owner questions not answered |
| Req. | draft | In `docs/drafts/` or a decision marked open |
| Req. | decided | Accepted decisions or `docs/final/` cover it |

## Summary

| Group | Built | Partial | Planned | Rows |
|---|---|---|---|---|
| Platform and foundation | 5 | 0 | 0 | 5 |
| Accounts and access | 6 | 1 | 1 | 8 |
| Internal console | 9 | 3 | 1 | 13 |
| Configuration system | 5 | 1 | 0 | 6 |
| Public site, trial and billing | 2 | 2 | 2 | 6 |
| Policy foundation | 1 | 3 | 6 | 10 |
| School year and curriculum | 9 | 5 | 4 | 18 |
| AI content | 2 | 2 | 10 | 14 |
| In class | 0 | 0 | 5 | 5 |
| Attendance | 0 | 0 | 2 | 2 |
| Assessment and reports | 0 | 1 | 7 | 8 |
| TKA exam | 0 | 1 | 1 | 2 |
| Portals | 0 | 1 | 6 | 7 |
| Total | 39 | 20 | 45 | 104 |

## Platform and foundation

| Feature | Impl. | Verified | Req. | Decisions | Code | Source | Note |
|---|---|---|---|---|---|---|---|
| Tenancy and row-level security (school scope, tenant transactions, app login without BYPASSRLS) | built | tests | decided | D-010, D-048, D-470, D-489 | `app/tenancy`, `database/migrations/1764300000001_create_tenancy_roles.ts`, `1764300000004_enable_school_row_level_security.ts`, `1764712000001_harden_app_login_access.ts` | handbook §2.1, §6.1; `docs/final/data-model.md`; R1-01, R3-12 | `tests/functional/tenancy`; no live trial with school data recorded |
| Three hosts and guards (app, ujian, admin) with health checks | built | staging | decided | D-048, D-164, D-088 | `start/routes.ts`, `app/healthz` | handbook §2.4, §9.4 | `sigrak-1` at S9, all hosts answering (`panduan-sigrak-1.md`, 2 Dec, version `b8059475`) |
| Regions tree, national region import and Perubahan wilayah review | built | tests | decided | D-456, D-466, D-492 | `app/regions`, `start/routes/regions.ts`, `database/migrations/1764320000001_extend_regions_to_tree.ts`, `inertia/pages/admin/region_changes.tsx` | handbook §4.1 step 1; R1-04; `docs/drafts/regional-layers.md` §2, §8 | region_tree, national_import, region_changes specs |
| School directory (NPSN lookup) and directory import | built | tests | decided | D-169, D-170 | `app/regions/school_directory.ts`, `app/regions/school_directory_importer.ts`, `inertia/pages/admin/school_directory.tsx` | handbook §4.1; R1-04 | directory_import.spec.ts; data for Kudus, Pati, Jepara only |
| Error reporting to GlitchTip (server and browser relay, scrubbing) | built | tests | decided | D-403, D-487 | `app/error_reporting` | handbook §9.4; R3-07 | GlitchTip 7 (#116) not yet tried on `sigrak-1` (R3-10) |

## Accounts and access

| Feature | Impl. | Verified | Req. | Decisions | Code | Source | Note |
|---|---|---|---|---|---|---|---|
| School sign-in, sign-out and password reset | built | tests | decided | D-183, D-612, D-688, D-693, D-479, D-469 | `app/accounts`, `app/accounts/first_password.ts`, `app/accounts/user_sessions.ts`, `app/controllers/school/session_controller.ts`, `first_password_controller.ts`, `password_reset_controller.ts`, `start/routes/auth.ts` | handbook §2.5, §4.1 step 5; R1-05 | sign-in by email or username, first-sign-in password change, operator and console resets (every operator reset, and a console reset of a Guru BK, shown to the principal), sessions 8 h idle and 7 days at most, common-password check; `username_sign_in`, `school_accounts`, `school_roles/resets` specs |
| Self sign-up with email confirmation and early access (applications, approval, regional invitations, Turnstile, beta month) | built | tests | decided | D-498, D-502, D-504, D-459, D-469 | `app/early_access`, `app/accounts/sign_up.ts`, `app/accounts/email_confirmation.ts`, `start/routes/early_access.ts` | handbook §4.1, §4.10; R1-05 | `tests/functional/early_access`, accounts/email_confirmation |
| Invitations and account creation (console creates the first operator or principal; operator adds teachers on Guru by email invitation, WhatsApp link or username with an initial password; resend and cancel) | built | tests | decided | D-182, D-611, D-688 | `app/accounts/invitations.ts`, `app/accounts/school_accounts.ts`, `app/accounts/usernames.ts`, `app/controllers/school/teachers_controller.ts`, `app/controllers/school/invitation_controller.ts`, `app/controllers/staff/schools_controller.ts`, `start/routes/console.ts` | handbook §4.1 steps 3, 4, 6 | allowed ways per school (`accounts.creation_methods`); `invitations`, `school_accounts` specs |
| Akun page (profile, password, display settings, sidebar) | built | tests | decided | D-183, D-505 | `app/accounts/settings.ts`, `app/accounts/display_settings.ts`, `app/controllers/school/account_controller.ts`, `inertia/pages/accounts/account.tsx` | handbook §4.1 step 5 | display_settings, sidebar_setting specs |
| Role switch across memberships | built | tests | decided | D-010, D-182 | `app/accounts/memberships.ts`, `app/tenancy/active_membership.ts`, `app/controllers/school/role_switch_controller.ts` | handbook §4.1 step 7 | role_switch.spec.ts |
| School roles (Guru piket, Wakil kepala, Guru BK) and the school power matrix | partial | tests | decided | D-610, D-682, D-690, D-691, D-693 | `app/school_roles`, `app/jobs/school_role_events_prune.ts`, `app/controllers/school/school_roles_controller.ts`, `app/controllers/school/teacher_roles_controller.ts`, `inertia/pages/school/school_roles.tsx` | `docs/drafts/school-role-powers.md` | giving and removing, switches per level and school, the principal's list of role changes and password resets (kept 30 days), and the matrix on Peran sekolah that a school edits through the change flow (operator proposes, principal approves); to come: the console page to propose for a school, the national default matrix, and the attendance and BK screens that use the powers; `school_roles` specs |
| School IP allowlist for schools behind one public IP | built | tests | decided | D-479 | `app/staff/ip_allowlist.ts`, `start/routes/console.ts` | handbook §4.1 step 5 | staff/ip_allowlist.spec.ts |
| First-run onboarding (3 steps) and teacher transfer (Pindah Sekolah) | planned | none | decided | D-307 | — | handbook §4.1; `docs/final/product-concept.md` | no task yet; comes with the R5 slices |

## Internal console

| Feature | Impl. | Verified | Req. | Decisions | Code | Source | Note |
|---|---|---|---|---|---|---|---|
| Staff sign-in and two-factor sign-in (TOTP, required for Pemilik and Admin) | built | staging | decided | D-343, D-482, D-568, D-612, D-678 | `app/staff/two_factor.ts`, `app/staff/staff_sessions.ts`, `start/routes/two_factor.ts`, `app/controllers/staff/session_controller.ts` | handbook §2.3, §4.10; R2-02 | owner console account and 2FA set up on `sigrak-1` (`panduan-sigrak-1.md` step 7, `b8059475`); staff/two_factor.spec.ts |
| Staff accounts, twelve roles with scopes, first owner command, activity log, editable power matrix, scopes through the change flow | built | tests | decided | D-339, D-338, D-314, D-611, D-619, D-578, D-579, D-580 | `app/staff`, `app/configuration/role_powers.ts`, `app/configuration/staff_scopes.ts`, `start/routes/staff.ts`, `inertia/pages/console/staff.tsx`, `staff_member.tsx`, `access_matrix.tsx`, `activity_log.tsx` | handbook §2.3, §4.10; R2-01; RS-74 | `tests/functional/staff`, `role_powers.spec.ts`, `role_power_changes.spec.ts`, `staff_scope_changes.spec.ts`; role grants and removals stay direct (RS-80 if the owner picks it) |
| Schools and users in the console (school detail, invitations, trial and beta per school and user) | built | tests | decided | D-469, D-481, D-498 | `app/controllers/staff/schools_controller.ts`, `users_controller.ts`, `app/accounts/console.ts`, `start/routes/console.ts` | handbook §4.1 step 2, §4.10 | console_pass, accounts/trial specs |
| Minta Bantuan (help requests) and support view of a school | built | tests | decided | D-320, D-341, D-469 | `app/help`, `start/routes/help.ts` | handbook §2.3, §4.10 | `tests/functional/help` |
| Problem bank, Bank Praktik Baik and forum | partial | tests | decided | D-439, D-453, D-454, D-461 | `app/problems`, `start/routes/problems.ts` | handbook §4.10; R2-07; `docs/drafts/plane-integration.md` (RS-07) | console pages built; Plane push and status back not coded (RS-07 in review) |
| Kesehatan Sistem (queues, failed jobs, disk, backup, services) | built | tests | decided | D-316 | `app/system_health`, `start/routes/system_health.ts` | handbook §4.10; R2-04 | no live check recorded |
| Publishing: targeted Kabar, Acara, Cerita Sekolah, contact inbox | built | tests | decided | D-319, D-509, D-510 | `app/publishing`, `start/routes/publishing.ts` | handbook §4.10; R2-05 | `tests/functional/publishing` |
| School maps (map trial with tile archives, Sebaran and Peta sekolah) | partial | tests | decided | D-437, D-492, D-493, D-170 | `app/maps`, `start/routes/maps.ts` | handbook §4.1, §4.10 | only `/peta-uji-coba` and tile archive publishing; Sebaran sekolah with Excel and a published school map not rebuilt |
| Command palette and recent items (app and console) | built | tests | decided | D-506, D-565, D-588 | `app/palette`, `start/routes/palette.ts` | handbook §4.10 | search, recent items, Wilayah and Usulan perubahan, Pengaturan over the registry and Tindakan (opens pages) built in RS-77 |
| Saved table views | built | tests | decided | D-510 | `app/table_views`, `start/routes/table_views.ts` | handbook §8.2 | `tests/functional/table_views` |
| Console structure and school settings (service groups, favourites, logs, approval inbox, Pengaturan sekolah) | built | tests | decided | D-565, D-569, D-587, D-591, D-592, D-593, D-594 | `app/configuration/shared/navigation.ts`, `app/configuration/shared/console_context.ts`, `app/configuration/shared/approvals_gate.ts`, `app/middleware/inertia_middleware.ts`, `app/staff/activity/`, `app/configuration/resource_history.ts`, `app/configuration/urgent_approval.ts`, `inertia/components/shell/` (with `scope_notice.tsx`), `inertia/lib/use_approvals_gate.ts`, `inertia/components/resource/`, `inertia/components/settings_editor/` | handbook §4.10, §5.9; admin-panel §2–§10, §16 | built in RS-77; RS-88 built (D-594, owner confirmed): one Persetujuan gate (`mayOpenApprovals`) for menu, top bar, palette and inline links, a notice in place of the picker and empty context pages for a gone or empty scope (`consoleContext.scope`); `approvals_gate.spec.ts` (unit and functional), `console_context_scope.spec.ts`; follow-up RS-84 (colour line, favourites drag) |
| Console Validator for Tim Validasi | planned | none | decided | D-547 | — | BACKLOG RS-62 | RS-62, start of R5 |
| Retention per data type set in the console | partial | tests | decided | D-318 | `app/jobs/early_access_prune.ts`, `app/jobs/contact_messages_prune.ts` | handbook §4.10, §5.7 | only fixed prune jobs for early access and contact messages; the console retention settings are not built |

## Configuration system

| Feature | Impl. | Verified | Req. | Decisions | Code | Source | Note |
|---|---|---|---|---|---|---|---|
| Settings registry, resolver and settings service | built | tests | decided | D-557, D-558, D-570, D-568 | `app/configuration/registry`, `app/configuration/resolve.ts`, `app/configuration/settings.ts` | handbook §5.9; `docs/drafts/configuration-model.md`, `settings-inventory.md`; RS-73 | RS-73 and RS-74 done; texts and templates join in RS-75 and RS-76 |
| Change flow: Ringkasan perubahan and Persetujuan with Pemilik approval | built | tests | decided | D-561, D-571, D-560, D-573, D-592, D-594, D-690, D-693 | `app/configuration/changes.ts`, `app/configuration/urgent_approval.ts`, `app/controllers/staff/setting_changes_controller.ts`, `app/controllers/school/approvals_controller.ts`, `inertia/pages/console/approvals.tsx`, `inertia/lib/console_approvals.ts` | handbook §4.10, §5.9; admin-panel §9; RS-73 part b | built for console writes, operator proposals, trial length and package imports; Persetujuan types, changed values, bulk results and Darurat email in RS-77 (D-592); RS-88 (D-594, owner confirmed): schools' scheduled changes on Pemilik's Terjadwal with the Sumber filter and "Batalkan jadwal", Usulan saya without direct changes (`summary.direct`), current values read in batches (`itemsNow`), the Darurat mail from the stored flag with a 5-second lock and the `urgent_busy` refusal; `console_follow_ups.spec.ts`; RS-92 part b: Peran sekolah cells as change items (`school_role_power`), and the list "Perubahan peran dan kata sandi" on the school's Persetujuan, counted in the header badge until read |
| Version history, restore, scheduled changes and the school's settings log | built | tests | decided | D-560, D-562, D-690, D-693 | `app/configuration/history.ts`, `app/configuration/changes.ts`, `inertia/pages/school/setting_log.tsx` | handbook §5.9; RS-73 part d | Log pengaturan also shows Peran sekolah changes and, for operator and principal, the role changes and password resets of the last 30 days, without whether the principal has read them (RS-92 part b) |
| Settings packages from staging to production | built | tests | decided | D-567, D-575 | `app/configuration/packages.ts`, `app/controllers/staff/setting_packages_controller.ts`, `inertia/pages/console/setting_packages.tsx` | handbook §5.9; RS-73 part f | not yet tried between the live servers; needs `CONFIG_PACKAGE_KEY` on both |
| Integrations and secrets (mail, storage, Turnstile, AI keys, chatbot provider) | built | tests | decided | D-572, D-315, D-326, D-393 | `app/integrations`, `app/configuration/secrets.ts`, `start/routes/integrations.ts` | handbook §4.10, §5.9; R2-03; RS-73 part c | console test mail received on `sigrak-1` (2 Dec), before the part c rewrite, so current code not tried live; AI model per purpose is under AI content |
| Feature switches (targets, console, change flow) | built | tests | decided | D-559, D-576, D-577 | `app/configuration/features/`, `inertia/pages/console/features.tsx`, `feature.tsx` | RS-74 | `feature_switches.spec.ts`, `feature_targets.spec.ts`, `feature_console.spec.ts` |
| UI text overrides and editable templates | partial | tests | decided | D-563, D-564, D-581, D-583, D-584, D-585, D-586, D-590 | `app/configuration/texts.ts`, `text_console.ts`, `text_context.ts`, `school_terms.ts`, `app/configuration/templates/`, `app/services/documents/`, `resources/typst/`, `app/controllers/staff/templates_controller.ts`, `app/controllers/school/school_print_controller.ts`, `app/jobs/letterhead_prune.ts`, `inertia/pages/console/texts.tsx`, `templates.tsx`, `template_edit.tsx`, `inertia/pages/school/settings.tsx`, `settings_print.tsx` | `tasks/RS-75-ui-text-overrides.md`, `tasks/RS-76-editable-templates.md`, `tasks/RS-83-console-settings-editor.md` | RS-75 done (overrides core, console Teks dan istilah, school terms, mail through `texts.translatorFor`); RS-76 part a built (template core, message templates for email and WhatsApp, console Templat; `message_templates.spec.ts`, `template_versions.spec.ts`); RS-76 part b built (Typst print frame with Nasional footer and signature parts, school letterhead and signers through the principal, paper and font settings, compile on save, server PNG preview, `template_stamp` for reprints; `document_templates.spec.ts`, `school_template_changes.spec.ts`); no document uses the frame yet (P5-04); AI content templates RS-76 part c; RS-83 part b built (Teks dan istilah per console context: a Sekolah edits its own level's terms through the change flow, other texts and Wilayah read-only; the template editor reads the resolved console context with a Sekolah note; `text_console.spec.ts`, `console_context.spec.ts`) |

## Public site, trial and billing

| Feature | Impl. | Verified | Req. | Decisions | Code | Source | Note |
|---|---|---|---|---|---|---|---|
| Public site (home, Fitur, Harga, role and level pages, Kabar, Acara, Cerita, contact, demo, sitemap) | partial | staging | decided | D-435, D-459, D-503, D-507, D-509 | `app/publishing/site.ts`, `inertia/pages/public`, `start/routes/publishing.ts` | handbook §2.5; `docs/drafts/marketing-site.md`; UX-12 | `sigrak.com` open on `sigrak-1`; UX-12 partial, new copy RS-52, SMP/MTs pages RS-48 |
| Legal pages (Syarat Penggunaan, Kebijakan Privasi, Perlindungan Data Murid) with versioned publishing | built | tests | draft | D-444, D-459, D-460 | `app/publishing/legal.ts`, `inertia/pages/console/legal_pages.tsx`, `inertia/pages/public/legal.tsx` | RS-06; handbook §2.5 | publishing built; texts in RS-06 review, lawyer review before launch; RS-54 adds per-teacher figures |
| Trial (flexible length, school extension, beta month) | built | tests | decided | D-459, D-469, D-481, D-498, D-651 | `app/accounts/trial.ts`, `database/migrations/1764330000002_add_account_and_trial_columns.ts`, `1764390000002_add_school_trial_extension.ts` | handbook §4.10 | accounts/trial.spec.ts; the default school trial `trial.default_days` is a console setting, default 30 days, and public pages name no fixed number (D-651) |
| Subscriptions, add-ons, plan mapping, manual payment (QRIS) and Mode Contoh | planned | none | decided | D-157, D-091, D-340, D-395, D-500 | — | handbook §4.10; BACKLOG P5-10, P4-09 | P5-10 (R5); plan mapping design P4-09 todo |
| Partner programme (referral codes, partner reports) | planned | none | open | D-342 | — | handbook §2.3, §4.10 | terms and rewards wait for a later task |
| Chatbot (public without AI, school chatbot on owner keys) | partial | tests | decided | D-393, D-394, D-443, D-460 | `app/integrations/chatbot.ts` | `sigrak-ai` skill; BACKLOG R5 | provider settings and keys only, tested in `tests/functional/integrations/integrations.spec.ts`; the chatbot comes with its R5 slice |

## Policy foundation

| Feature | Impl. | Verified | Req. | Decisions | Code | Source | Note |
|---|---|---|---|---|---|---|---|
| Layer model (national, region, school packages, resolver, proposals) | partial | tests | decided | D-353, D-456, D-466, D-380 | `app/layers`, `start/routes/layers.ts`, `database/migrations/176435000000*` | handbook §3.1; `docs/drafts/regional-layers.md`; R1-07 | extracurricular and calendar as domains; layers national, province, regency, district, school; muatan lokal, supervision and format domains wait (RS-18, RS-68) |
| Rule strength (Wajib, Disarankan, Contoh, Bebas) and block, warn, hint behaviour | partial | tests | decided | D-353, D-230, D-232 | `app/curriculum/subjects_for_grade.ts`, `app/curriculum/import/importers/structure.ts` | handbook §3.2; `docs/drafts/policy-innovation-layers.md` | single cases only (compulsory subject, muatan lokal cap stored at import); no generic reader or form labels; with P5-04 |
| Policy profile per school year (curriculum version resolver) | built | tests | decided | D-355, D-378, D-354 | `app/curriculum/policy/policy_profile_resolver.ts`, `app/curriculum/school_year.ts` | handbook §3.3; R1-03 | curriculum/policy_profile.spec.ts |
| Versioned rule sets and regulation registry (regulations, rule_sets, rules tables) | planned | none | decided | D-354, D-355, D-203 | — | handbook §3.3; BACKLOG deferred list | no tables; registry draft `docs/data/taxonomy/regulations.json` (P4-22); P5-09 or own slice |
| Kabar Regulasi (notice to schools on a new rule set) | planned | none | decided | D-354 | — | handbook §3.3; BACKLOG deferred list | P5-09 or own slice |
| Profil Jenjang and levels (SD, MI as data; level service) | partial | tests | decided | D-356, D-378, D-618, D-368 | `app/levels`, `app/curriculum/policy/level_profiles.ts`, `docs/data/profiles` | handbook §3.4; RS-45 | levels table, phases and level service (levels.spec.ts); profile table, console editing and D-368 switch wait for P5-09; SMP/MTs RS-46 |
| Master taxonomy (facets A to H) | planned | none | decided | D-357, D-547 | — | handbook §3.5; `docs/data/taxonomy/` | seed JSON draft, owner review P4-22 via RS-61; no app code |
| Dasar Kebijakan panel on documents | planned | none | decided | D-358, D-357 | — | handbook §3.6 | starts with RPM in P5-04 |
| Cek Keselarasan (alignment check on save and review) | planned | none | decided | D-358, D-353 | — | handbook §3.6 | starts with RPM in P5-04 |
| KBC fields for MI (Tema KBC, Materi Insersi) and SD switch | planned | none | decided | D-359, D-368 | — | handbook §3.7; `religious-education.md` | RPM wizard fields in P5-04; SD switch with P5-09 |

## School year and curriculum

| Feature | Impl. | Verified | Req. | Decisions | Code | Source | Note |
|---|---|---|---|---|---|---|---|
| Academic years (Tahun Ajaran) | built | tests | decided | D-241 | `app/school_year`, `start/routes/school_year.ts`, `database/migrations/1764340000001_create_academic_years_table.ts` | handbook §4.2; R1-06 | academic_years.spec.ts; smoke run on a local production build (R3-12), not on `sigrak-1` |
| Classes and copy classes into a new year | built | tests | decided | D-241, D-242, D-243 | `app/school_year/classes.ts`, `app/school_year/copy_classes.ts`, `start/routes/school_year.ts` | handbook §4.2; R1-06 | classes, copy_classes specs; principal and teacher read views not built |
| Teaching assignments (guru mapel, homeroom) | built | tests | decided | D-240 | `app/school_year/assignments.ts`, `app/school_year/teachers.ts` | handbook §4.2; R1-06 | classes.spec.ts; "Tidak diajarkan lagi" waits for school subject switches |
| Subjects of a class (compulsory list per grade) | partial | tests | decided | D-230, D-204, D-410, D-452 | `app/school_year/class_subjects.ts`, `app/curriculum/subjects_for_grade.ts` | handbook §4.2; R1-03 | national compulsory list only; `school_subjects` and region local content not built |
| School subject switches page and muatan lokal cap warning | planned | none | decided | D-230, D-231, D-232, D-538 | — | handbook §4.2; R1-03 Result | no `school_subjects` migration or page; local content as layer domain (RS-18) |
| Class timetable (Jadwal) with clash and JP checks, teacher view | built | tests | decided | D-247, D-248, D-249, D-250, D-251 | `app/timetable`, `start/routes/timetable.ts`, `database/migrations/1764370000001_create_timetable_slots_table.ts` | handbook §4.2; R1-09, R2-13 | slots.spec.ts; principal view and copying a day or class not built |
| Draft timetable generator (Susun draf jadwal) | built | tests | decided | D-262, D-381 | `app/timetable/draft_generator.ts`, `draft_job.ts`, `drafts.ts` | handbook §4.2; R1-09 | drafts.spec.ts |
| School calendar (Kaldik): events, class events, hide, proposals, effective days | built | tests | decided | D-380, D-258, D-259, D-323, D-260, D-574 | `app/calendar`, `start/routes/calendar.ts`, `database/migrations/176436000000*` | handbook §4.2; R1-08 | pages, effective_days specs; conflict rules for supervision and Agenda wait (P5-09); an exam on a national holiday warns by default, and `calendar.exam_on_national_holiday` can make it refuse (D-574) |
| Calendar change impact preview on RPM meetings | partial | tests | decided | D-261 | `app/calendar/calendar_changes.ts` | handbook §4.2; BACKLOG deferred list | notice and shift preview built (calendar/pages.spec.ts); RPM meeting count waits for meetings (P5-04) |
| National holidays and region calendars in the console (import, check, activate) | built | tests | decided | D-253, D-254, D-255, D-257, D-323 | `app/calendar/controllers`, `commands/calendar_import.ts`, `start/routes/calendar.ts` | handbook §4.2; R1-08 | import, carry_over specs; calendar data `active` (owner sign-off, RS-61 part c), Tim Validasi re-check in RS-62 |
| Grade-scoped holidays, gate times and special school days | planned | none | decided | D-602 | — | BACKLOG RS-93 | RS-93 |
| Curriculum data model and import command | built | tests | decided | D-229, D-226, D-363, D-365, D-366 | `app/curriculum/import`, `app/curriculum/models`, `commands/curriculum_import.ts`, `database/migrations/176431000000*` | handbook §4.3; R1-03 | curriculum/import.spec.ts |
| Curriculum versions with effective dates and supersedes chain | built | tests | decided | D-355, D-378 | `app/curriculum/models/curriculum_version.ts`, `app/curriculum/import/profile_dates.ts` | handbook §3.3, §4.3 | policy_profile.spec.ts |
| Curriculum console (compare, sign-off, publish, roll back, impact) | partial | tests | decided | D-317, D-112, D-113 | `app/curriculum/console`, `app/curriculum/controllers/curriculum_versions_controller.ts`, `start/routes/curriculum.ts` | handbook §4.3; R2-08 | console.spec.ts; JP audit with Kabar to teachers, file upload and Validator role missing (RS-62, P5-04) |
| CP to TP to ATP to fokus pick-only chain in wizards | planned | none | decided | D-226, D-363 | — | handbook §4.3 | tables exist; wizard UI with P5-04 |
| Curation per subject (only curated subjects active for teachers) | partial | tests | decided | D-364, D-547 | `app/curriculum/models/curriculum_version.ts`, `app/curriculum/models/topic.ts`, `docs/data/curriculum` | handbook §4.3; BACKLOG P4-29 to P4-31 | curation status stored at import (curriculum import, console specs); enforcement from P5-04; curation tasks todo |
| School topic changes, validation flow and restore defaults | planned | none | decided | D-019, D-276 | — | handbook §4.3 | no `school_topic_changes` or `curriculum_validations` tables; P5-09 |
| Reference data sets in `docs/data` (curriculum, regulations, calendars, regions, schools) | partial | none | decided | D-203, D-227, D-447, D-547 | `docs/data/curriculum`, `docs/data/regulations`, `docs/data/calendar`, `docs/data/regions`, `docs/data/schools` | handbook §4.3; RS-61 | SD/MI curriculum, catalogs, calendars and 18 regulation extracts `active` after the owner sign-off (RS-61); taxonomy and registry in RS-61 part b; Tim Validasi re-check RS-62; SMP/MTs data and 5 newer extracts still draft (RS-46, RS-55) |

## AI content

| Feature | Impl. | Verified | Req. | Decisions | Code | Source | Note |
|---|---|---|---|---|---|---|---|
| AI gateway and generation pipeline (queued steps, live progress, cancel, retry) | partial | tests | decided | D-024, D-012, D-152, D-478 | `app/services/ai/`, `app/services/generation/`, `app/models/generation.ts`, `app/models/ai_usage_log.ts`, `database/migrations/1764200000012_create_generations_table.ts` | handbook §4.4, §7; `docs/final/ai-provider-engine.md`; P5-04 | R0-06 spike core with ai_gateway, ai_generation specs; no SpecificationBuilder, validator, repairer or per-template jobs; Gemini path untried with a live key |
| Coba AI demo page | built | tests | decided | D-024 | `app/controllers/school/ai_demo_controller.ts`, `inertia/pages/school/ai_demo.tsx`, `start/routes.ts` | `docs/agent/tasks/R0-06-spike-ai-job-sse.md` | fake provider; ai_generation.spec.ts; R3-12 smoke on a local production build only |
| Kunci AI Saya (teacher Gemini keys: add, test, consent, backup, status) | partial | tests | decided | D-012, D-023, D-119, D-128 | `app/models/ai_credential.ts`, `app/services/ai/key_selector.ts`, `app/services/ai/demo_keys.ts` | handbook §4.4, §7.2 | key table and selector (ai_gateway.spec.ts); no teacher page; P5-04 |
| AI model per purpose and Tim SIGRAK keys (console) | built | tests | draft | D-572, D-326 | `app/integrations/ai_models.ts`, `app/integrations/controllers/ai_models_controller.ts`, `inertia/pages/console/ai_models.tsx`, `start/routes/integrations.ts` | handbook §7.3, §7.6; RS-73 part c | D-572 open (default in force, owner to confirm); console OpenAI-compatible providers of D-326 not coded |
| Template engine and console template overrides | planned | none | decided | D-013, D-024, D-585 | — | handbook §4.4; `docs/final/content-engine.md`; P5-04, RS-76 part c | generations table has template key and version columns only; the shared `template_versions` table (RS-76 part a) has the `ai_content` kind, unused until part c |
| RPM wizard, editor and scheduling | planned | none | decided | D-267, D-269, D-273, D-275 | — | handbook §4.4; `content-engine.md`; P5-04 | P5-04 |
| Dokumen Saya (documents, revisions, comments) | planned | none | decided | D-019, D-153 | — | handbook §4.4; P5-04 | P5-04 |
| Bank Soal | planned | none | decided | D-293, D-294, D-206 | — | handbook §4.4; P5-05 | P5-05 |
| LKPD (v1 and grade 1 to 3 blocks; pattern waves later) | planned | none | decided | D-296, D-329, D-332, D-336 | — | handbook §4.4; `docs/drafts/lkpd-exploration.md`; P5-05 | later waves after v1 |
| Quiz Battle (Tayangkan, offline game file) | planned | none | decided | D-011, D-015 | — | handbook §4.4; `docs/final/ifp-classroom.md`; P5-05 | P5-05 |
| Game kelas (IFP mode, Kode Tayang, Kartu Jawab) | planned | none | decided | D-171, D-172, D-173, D-174, D-176, D-159, D-651 | — | handbook §4.4; `docs/final/ifp-classroom.md` | add-on after v1; teacher trial length is a console setting, default 7 days, once per teacher (D-159, D-651); IFP WebView check on a real unit pending (D-179) |
| Paket Soal TKA template | planned | none | decided | D-030, D-045, D-111 | — | handbook §4.4; P5-06 | SMP/MTs framework with RS-46 |
| PDF engine (Typst) and DOCX and Excel exports | planned | none | decided | D-450, D-478, D-150, D-280 | `app/jobs/export_registry.ts` | handbook §4.4, §5.5, §8.5; R0-07; P5-04 | only an exports queue with a sample job; Typst spike in `spikes/typst/`, not the app |
| Prota and Promes | planned | none | decided | D-263, D-153 | — | handbook §4.4, §4.9; P5-04 | sent for pengesahan like RPM |

## In class

| Feature | Impl. | Verified | Req. | Decisions | Code | Source | Note |
|---|---|---|---|---|---|---|---|
| Hari Ini teacher home and completeness service | planned | none | decided | D-263, D-264, D-265, D-266 | — | handbook §4.5; P5-07 | app home redirects to `/kalender` |
| Di Kelas: Jurnal from RPM meetings | planned | none | decided | D-267, D-268 | — | handbook §4.5; P5-07 | needs RPM meetings (P5-04) |
| Catatan Siswa and observation and rubric entry | planned | none | decided | D-016, D-350 | — | handbook §4.5, §4.6; P5-07, P4-19 | no students table yet (RS-91); BK part waits on RS-47 |
| Offline sync and installable PWA | planned | none | decided | D-016, D-093, D-289, D-321 | `public/site.webmanifest` | handbook §4.5, §5.6; P5-07 | manifest only; no service worker, IndexedDB queue or `/sync` |
| Kelas Saya class tools (Piket, Keuangan, Tabungan, Inventaris, homeroom extras) | planned | none | draft | D-297, D-300, D-301, D-306, D-214 | — | handbook §4.5; P4-07, P5-07 | P4-07 design todo; Jadwal tab is the timetable row |

## Attendance

| Feature | Impl. | Verified | Req. | Decisions | Code | Source | Note |
|---|---|---|---|---|---|---|---|
| Kehadiran harian (pupil data, status engine, gate stations, manual entry, leave) | partial | none | decided | D-029, D-600, D-601, D-603, D-604, D-685, D-686, D-687, D-694 | `app/students/`, `app/imports/`, `start/routes/students.ts`, `inertia/pages/students/` | `docs/drafts/attendance-design.md`; RS-90, RS-78 | pupil tables (RS-91a) and Excel import (RS-91b1) and pupil pages with export (RS-91b2) built; leaving and custom columns (c), RS-92 to RS-97 next |
| Attendance recaps, early warning and parent messages | planned | none | decided | D-303, D-603, D-608 | — | `docs/drafts/attendance-design.md`; handbook §4.5 | RS-98, RS-99; WhatsApp gateway and pupil requests later (RS-100) |

## Assessment and reports

| Feature | Impl. | Verified | Req. | Decisions | Code | Source | Note |
|---|---|---|---|---|---|---|---|
| Asesmen: plan, scores, per-TP analysis, remedial | planned | none | decided | D-205, D-290, D-291, D-295 | — | handbook §4.6; P5-08, P4-06 | P4-06 design todo |
| Pindai LJK answer-sheet scanning | planned | none | decided | D-286, D-287, D-289, D-369 | — | handbook §4.6; P5-08 | P5-08 |
| Peta Asesmen and new instruments (Rubrik Kinerja, Observasi DPL, Wave A) | planned | none | draft | D-344, D-346, D-351, D-350 | — | handbook §4.6; `docs/drafts/assessment-landscape.md`; P4-19 | P4-19 design todo |
| Rapor: grades, descriptions, leger sign-off, Excel export | planned | none | decided | D-205, D-210, D-213, D-292, D-144 | — | handbook §4.7; P5-08 | P5-08 |
| e-Rapor SD and RDM export | planned | none | draft | D-218 | — | handbook §4.7; P4-10 | P4-10 design todo, after P5-08 |
| Ekstrakurikuler and Pramuka records | partial | tests | decided | D-216, D-205 | `start/routes/layers.ts`, `inertia/pages/school/layers/` | handbook §4.7; P4-07 | only the school's list via layers (layers/pages.spec.ts); no members, pembina, attendance or rapor rows |
| Kenaikan, kelulusan and mutasi | planned | none | decided | D-215, D-304, D-301 | — | handbook §4.7; P5-08, RS-91 | leaving flow also used by RS-91 |
| Berkas Administrasi bundle | planned | none | decided | D-278, D-279, D-280 | — | handbook §4.5; P5-04, P5-08 | needs the PDF engine and Dokumen Saya |

## TKA exam

| Feature | Impl. | Verified | Req. | Decisions | Code | Source | Note |
|---|---|---|---|---|---|---|---|
| Exam site sign-in with exam cards | partial | tests | decided | D-027, D-054, D-093, D-554 | `app/controllers/exam/`, `app/models/exam_session.ts`, `app/models/exam_participant.ts`, `app/services/exam_user_provider.ts`, `app/services/exam_sign_in_limits.ts`, `inertia/pages/exam/home.tsx` | handbook §4.8; P5-06 | guard, card login and throttling (auth_areas, shared_ip specs); proctor token and card printing missing; RS-67 may rewrite D-027 |
| Simulasi TKA sessions, exam client, proctoring and results | planned | none | decided | D-089, D-124, D-121, D-371, D-030 | — | handbook §4.8; `docs/final/content-engine.md`; P5-06 | target 2028 season; exam home is a placeholder |

## Portals

| Feature | Impl. | Verified | Req. | Decisions | Code | Source | Note |
|---|---|---|---|---|---|---|---|
| Principal portal (Ringkasan, Pantau Guru, Pengingat, Pusat Tindak Lanjut) | planned | none | decided | D-263, D-264, D-310, D-311 | — | handbook §4.9; P5-09, P4-08 | P5-09 |
| Validation and pengesahan dokumen | planned | none | decided | D-019, D-281, D-153 | — | handbook §4.9; P5-09 | the school Persetujuan page is for setting changes (RS-73), not document pengesahan |
| Supervision instruments S-00 to S-17 and PKKS | planned | none | draft | D-221, D-222, D-223, D-308, D-312 | — | handbook §4.9; P4-08, P5-09 | P4-08 design todo for per-item descriptors |
| Pengawas accounts, assignments and portal (sekolah binaan requests, Sekolah Binaan, Pantau, Laporan Kepengawasan) | partial | tests | decided | D-122, D-168, D-184, D-309, D-217, D-224, D-019 | `app/models/supervisor_assignment.ts`, `database/migrations/1764300000003_create_supervisor_assignments_table.ts`, `app/publishing/announcement_feed.ts` | handbook §2.1, §4.1 step 8, §4.9; P5-09 | only the assignments table (school scope and RLS specs in `tests/functional/tenancy`) and its read in the Kabar feed; no Penugasan pengawas page, accounts or pengawas pages |
| Other principal and operator administration (pembagian tugas SK, budaya sekolah aman, Arsip Tahun Ajaran) | planned | none | draft | D-217, D-212, D-318 | — | handbook §4.9; P4-08, P5-09 | P4-08 design todo |
| Buku Induk, file-based Dapodik sync, and KGB and kepangkatan history | planned | none | draft | D-654, D-158 | — | `docs/drafts/buku-induk-dapodik.md`; P4-01 | in v1 as a D-158 add-on; built in R5 right after RS-91 (P4-01); homeroom teachers view their own pupils' pages read-only, without NIK |
| Principal menu: Program Sekolah, Agenda & Rapat, Buku Sekolah | planned | none | decided | D-158 | — | handbook §4.9, §1.2; `docs/final/product-concept.md` | sections named in the product concept; Buku Sekolah is an add-on (D-158); P5-09 |

## Updating

- Change a feature's row in the PR that changes the feature.
- Add a row for a new feature together with the decision that adds it.
- Japa tests that cover a feature move Verified to tests; a server trial recorded in a task file or server guide moves it to staging.
- Update the Summary counts when an Impl. value changes.
