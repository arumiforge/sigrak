# Settings Inventory

- **Status:** Draft · 2026-12-13 · task RS-72; approver: owner (product points), developer (registry shape)
- **Decisions:** D-557…D-570 (defaults of D-568 and D-570 are in force until the owner confirms them)
- **Builds on:** `docs/drafts/configuration-model.md` §2, §3, §5, §13.2

Configuration first (D-557): every fixed value a person may want to change without a release becomes a registry entry. This draft lists the values, limits, switches, texts and templates that are hardcoded today, plus the settings planned R5 slices must register. RS-73 turns each row into a registry entry (`app/configuration/registry/<group>.ts`). UI text in `resources/lang/id` is not listed row by row: text overrides cover it as a whole (D-563, RS-75). Only hardcoded Indonesian text outside the lang files and terms schools may rename are listed.

## How to read

- **Columns** follow the entry fields of [configuration-model.md §3.1](configuration-model.md#31-entry-fields): Key, Now (file:line and current value), Type, Default, Levels, Lock (`lockable`), Who (`changeBy`, or `ownerOnly`), Approval, Note, Task.
- **Levels:** `global`, `region` (province, regency, district, D-568), `school`, `user`.
- **Who:** staff power at global and region level; `operator` or `principal` at school level; `the person` at user level; `ownerOnly` for legal floors and security safeguards (only Pemilik proposes and applies). Several levels are separated by `;` in level order.
- **Approval:** `Pemilik` for every staff change (D-561); `principal` for an important operator change (D-558); `—` for ownerOnly and user level.
- **Types:** those of §3.1 plus the ones added below. `limits.*` with a `positive_count` type count requests per minute; the one-minute window stays in code (`start/limiter.ts:28,49`).
- **appliesOn** is `request` unless the Note says `appliesOn: restart`.
- **Task:** RS-73 core registry, RS-74 switches and roles, RS-75 texts and terms, RS-76 templates, RS-77 console screens and paging; R5 rows name their slice.
- Paths are repository paths. "not built" marks a planned value; its source is the cited doc or decision.

## Types and fields added

Types added to §3.1 (R1). Names are exact; `duration_ms` and similar variants are not used.

| Type | Meaning | Used by (examples) |
|---|---|---|
| `duration_seconds` | Whole seconds; decimals only where a sub-second step matters | `feedback.toast_seconds`, `display.shortcut_sequence_seconds` (1.2) |
| `duration_minutes` | Whole minutes | `security.session_minutes.*` |
| `duration_hours` | Whole hours | `accounts.email_confirmation_valid_hours` |
| `duration_months` | Whole months | `early_access.beta_length_months` |
| `duration_years` | Whole years | `retention.early_access.approved_years` |
| `time_of_day` | `HH:MM`, read in `locale.timezone` | `jobs.schedule.*`, `timetable.pjok_latest_end` |
| `weekday` | 1–7, Monday = 1 | `timetable.weekdays` |
| `month_day` | `MM-DD` | `school_year.default_start` |
| `date` | A calendar date, read in `locale.timezone` | `attendance.start_date` |
| `size_mb` | Megabytes | `uploads.max_mb.letterhead` |
| `money_idr` | Whole rupiah | `prices.*` |
| `score` | 0–100, two decimals | `assessment.remedial_cap_score` |
| `colour` | Hex colour; contrast check on save | `theme.tokens`, `maps.count_colours` |
| `file` | An uploaded file; the value is its storage reference | `payments.qris_image`, `brand.share_image` |
| `enum` over integers | Choice of whole numbers | `calendar.default_school_days_per_week` = `enum(5, 6)` |
| `ref(region)` | A region code from the region data | `maps.provinces_shown` |
| `ref(subject)` | A subject code from the curriculum data | `timetable.core_subjects` |

List element names such as `role`, `queue`, `model_name`, `add_on`, `feature`, `nav_item` and `lang_key` are enums over a code list.

Fields added to §3.1:

| Field | Values | Meaning |
|---|---|---|
| `appliesOn` | `request` (default) or `restart` | `restart` marks values read once at server start (session lengths, request body limit). The panel shows "Berlaku setelah server dimulai ulang" next to them (R14). |
| Contrast check | save check, not a field value | Every entry holding a `colour` names its foreground and background pairs; on propose, approve and apply each pair must reach WCAG AA (4.5:1 text, 3:1 large text and UI parts), like the EYD check of D-563 (R19). |

## Inventory

### schools_users

#### Accounts and sign-up

| Key | Now | Type | Default | Levels | Lock | Who | Approval | Note | Task |
|---|---|---|---|---|---|---|---|---|---|
| `accounts.email_confirmation_valid_hours` | app/accounts/email_confirmation.ts:22, 72 | duration_hours | 72 | global | no | `settings.manage` | Pemilik | D-469 | RS-73 |
| `accounts.invitation_valid_days` | app/accounts/invitations.ts:40 `INVITATION_VALID_DAYS = 7` | duration_days | 7 | global, school | no | `settings.manage`; operator | Pemilik; — | School invitation links | RS-73 |
| `accounts.creation_methods` | app/accounts/creation_methods.ts:7 `ACCOUNT_CREATION_METHODS` | non_empty_list(enum) | email_invitation, whatsapp_link, username_password | global, school | no | `settings.manage`; operator | Pemilik; — | D-611, D-688: the ways offered on the Guru page and the console (email invitation, WhatsApp invitation link, username with an initial password) | RS-92 |
| `accounts.whatsapp_invitation_retention_days` | app/configuration/registry/schools_users.ts:85; app/accounts/invitation_retention.ts `pruneWhatsAppInvitations` | duration_days | 7 | global | yes | ownerOnly | — | D-688 (UU PDP); a WhatsApp invitation never accepted is deleted this many days after it expires; job `whatsapp-invitations-prune`, daily 03:45 Asia/Jakarta | RS-92 |
| `accounts.password_reset_valid_minutes` | app/accounts/password_reset.ts:19, 60 | duration_minutes | 60 | global | yes | ownerOnly | — | Security safeguard (R4) | RS-73 |
| `security.password.min_length.user` | app/validators/accounts.ts:12; app/validators/early_access.ts:53, `minLength(8)` | positive_count | 8 | global | yes | ownerOnly | — | | RS-73 |
| `security.password.min_length.staff` | app/staff/validators.ts:36, `minLength(12)` | positive_count | 12 | global | yes | ownerOnly | — | | RS-73 |
| `security.password.require_letter_and_digit` | app/validators/password_policy.ts:24, 36 | boolean | true | global | yes | ownerOnly | — | D-183, D-612: console accounts only; school accounts have no composition rule | RS-73 |
| `security.password.block_common` | app/validators/password_policy.ts:25, 37; list app/accounts/data/common_passwords.txt | boolean | true | global | yes | ownerOnly | — | D-612: new passwords of school and console accounts are checked against the bundled list (SecLists 10k plus common Indonesian passwords) | RS-92 |
| `staff.setup_link_valid_days` | app/staff/staff_accounts.ts:37 `STAFF_LINK_VALID_DAYS = 7` | duration_days | 7 | global | yes | ownerOnly | — | Staff "atur kata sandi" link | RS-73 |
| `console.school.invite_default_role` | inertia/pages/console/school.tsx:138, `operator` | enum(operator, principal, teacher) | operator | global | no | `settings.manage` | Pemilik | Form default | RS-73 |

#### Sign-in and request limits

| Key | Now | Type | Default | Levels | Lock | Who | Approval | Note | Task |
|---|---|---|---|---|---|---|---|---|---|
| `limits.sign_in_per_ip` | start/limiter.ts:27; app/accounts/settings.ts:70-72 fallback 600, `app_settings` row | positive_count | 600 | global | no | `settings.manage` | Pemilik | D-479, D-482; folds the `app_settings` row (§5) | RS-73 |
| `limits.exam_sign_in_per_session` | app/accounts/settings.ts:73-77 fallback 900, `app_settings` row | positive_count | 900 | global | no | `settings.manage` | Pemilik | D-479, D-482 | RS-73 |
| `limits.exam_unknown_card_per_ip` | app/services/exam_sign_in_limits.ts:25, 300 | positive_count | 300 | global | no | `settings.manage` | Pemilik | D-479 | RS-73 |
| `limits.sign_in_failures` | app/services/login_attempts.ts:11, 5 per 1 min, block 5 min (area + IP + account) | object(failures: positive_count, window: duration_minutes, block: duration_minutes) | 5 / 1 / 5 | global | yes | ownerOnly | — | Security safeguard (web baseline §1) | RS-73 |
| `limits.staff_two_factor_failures` | app/staff/two_factor.ts:36-38, 5 per 5 min, block 15 min | object(failures: positive_count, window: duration_minutes, block: duration_minutes) | 5 / 5 / 15 | global | yes | ownerOnly | — | D-343 | RS-73 |
| `limits.reset_link_per_ip` | app/accounts/throttles.ts:23, 30 | positive_count | 30 | global | no | `settings.manage` | Pemilik | D-183, raised by D-479 | RS-73 |
| `limits.reset_password_per_ip` | app/accounts/throttles.ts:26, 60 | positive_count | 60 | global | no | `settings.manage` | Pemilik | D-479 | RS-73 |
| `limits.reset_mails_per_account` | app/accounts/password_reset.ts:26, 3 per 15 min | object(requests: positive_count, window: duration_minutes) | 3 / 15 | global | yes | ownerOnly | — | Mailbox flood safeguard | RS-73 |
| `limits.sign_up_per_ip` | app/accounts/throttles.ts:33, 120 | positive_count | 120 | global | no | `settings.manage` | Pemilik | D-479; also early-access apply | RS-73 |
| `limits.invitation_accept_per_ip` | app/accounts/throttles.ts:36, 120 | positive_count | 120 | global | no | `settings.manage` | Pemilik | D-479 | RS-73 |
| `limits.invitation_username_per_ip` | app/configuration/registry/schools_users.ts:214; app/accounts/throttles.ts:62 `invitationUsernameIpThrottle`, 600 | positive_count | 600 | global | yes | ownerOnly | — | D-479, D-688; username suggestions and checks on a WhatsApp invitation link, per IP, so a whole school behind one IP can type | RS-92 |
| `limits.npsn_lookup_per_ip` | app/accounts/throttles.ts:39, 120 | positive_count | 120 | global | no | `settings.manage` | Pemilik | RS-32 | RS-73 |
| `limits.early_access_invitation_per_ip` | app/accounts/throttles.ts:42, 120 | positive_count | 120 | global | no | `settings.manage` | Pemilik | RS-32 | RS-73 |
| `limits.confirm_email_per_ip` | app/accounts/throttles.ts:45, 120 | positive_count | 120 | global | no | `settings.manage` | Pemilik | D-469 | RS-73 |
| `limits.resend_confirmation_per_account` | app/accounts/throttles.ts:52-56, 3 per 10 min | object(requests: positive_count, window: duration_minutes) | 3 / 10 | global | no | `settings.manage` | Pemilik | D-469 | RS-73 |
| `limits.early_access_applications_per_email` | app/early_access/applications.ts:58, 3 per hour | object(requests: positive_count, window: duration_minutes) | 3 / 60 | global | no | `settings.manage` | Pemilik | Anti-enumeration brake (D-479) | RS-73 |
| `limits.palette_search_per_account` | start/limiter.ts:57, 120 | positive_count | 120 | global | no | `settings.manage` | Pemilik | | RS-73 |
| `limits.recent_items_per_account` | start/limiter.ts:59, 120 | positive_count | 120 | global | no | `settings.manage` | Pemilik | | RS-73 |
| `limits.table_views_per_account` | start/limiter.ts:61, 60 | positive_count | 60 | global | no | `settings.manage` | Pemilik | | RS-73 |
| `limits.feature_count_per_account` | app/configuration/registry/schools_users.ts:230; start/limiter.ts:74 `featureCountThrottle`, 60, per account | positive_count | 60 | global | no | `settings.manage` | Pemilik | D-479, D-577; live count of Sakelar fitur (`/sakelar-fitur/:name/hitung`) | RS-74 |
| `limits.username_check_per_account` | app/configuration/registry/schools_users.ts:291; app/accounts/throttles.ts:112 `usernameCheckThrottle`, 60, per account; app/accounts/throttles.ts:50 `invitationUsernameThrottle`, 60, per invitation link | positive_count | 60 | global | no | `settings.manage` | Pemilik | D-479, D-688; username suggestions and availability checks while an account is made, and on a WhatsApp invitation link (counted per link) | RS-92 |
| `limits.account_changes_per_account` | app/configuration/registry/schools_users.ts:298; app/accounts/throttles.ts:137 `accountChangesThrottle`, 60 per 10 min, per account | object(requests: positive_count, window: duration_minutes) | 60 / 10 | global | no | `settings.manage` | Pemilik | D-479; making accounts (any way), sending invitations again and password resets, on the Guru page and the console | RS-92 |
| `limits.first_password_per_account` | app/configuration/registry/schools_users.ts:305; app/accounts/throttles.ts:139 `firstPasswordThrottle`, 10 per 10 min, per account | object(requests: positive_count, window: duration_minutes) | 10 / 10 | global | yes | ownerOnly | — | D-612; the password change at first sign-in, so an initial password cannot be used for endless tries | RS-92 |
| `limits.error_relay_per_ip` | app/middleware/error_relay_middleware.ts:34, 120 | positive_count | 120 | global | no | `settings.manage` | Pemilik | Browser error relay | RS-73 |

#### Sessions and two-step sign-in

| Key | Now | Type | Default | Levels | Lock | Who | Approval | Note | Task |
|---|---|---|---|---|---|---|---|---|---|
| `security.session_minutes.app` | config/session.ts:25, 30 | duration_minutes | 480 | global | yes | ownerOnly | — | R4, D-612: signed out after 8 hours without activity; no school level; cookie maxAge follows; appliesOn: restart | RS-73 |
| `security.session_max_days.app` | app/accounts/user_sessions.ts:75, from the sign-in time kept in the session | duration_days | 7 | global | yes | ownerOnly | — | D-612: a school session ends 7 days after its sign-in, however active | RS-92 |
| `security.session_minutes.admin` | config/session.ts:14 `60m` | duration_minutes | 60 | global | yes | ownerOnly | — | R4; appliesOn: restart | RS-73 |
| `security.session_minutes.exam` | config/session.ts:15 `3h` | duration_minutes | 180 | global | yes | ownerOnly | — | R4; must exceed the longest exam session (D-027, D-046); appliesOn: restart | RS-73 |
| `security.two_factor_roles` | app/staff/two_factor.ts:56-57 via `HIGH_ROLES` app/staff/roles.ts:62 | list(role) | [admin] | global | yes | ownerOnly | — | D-343, R21: Pemilik always has 2FA (code rule, D-568); this list covers the other roles | RS-73 |
| `security.two_factor_pending_minutes` | app/staff/two_factor_session.ts:12 `PENDING_MINUTES = 5` | duration_minutes | 5 | global | yes | ownerOnly | — | Password passed, code pending | RS-73 |

#### Staff access

| Key | Now | Type | Default | Levels | Lock | Who | Approval | Note | Task |
|---|---|---|---|---|---|---|---|---|---|
| `staff.scope_levels` | app/staff/roles.ts:65 `['sd','mi']` | non_empty_list(enum) | sd, mi | global | yes | ownerOnly | — | Grows with SMP/MTs (D-520); tied to `schools.level` | RS-74 |
| `staff.scope_fields` | app/staff/roles.ts:73, subject groups + six religions | non_empty_list(text) | current list | global | no | `access.manage` | Pemilik | Labels `staff.fields.*` | RS-74 |
| `ip_allowlist.min_prefix` | app/staff/ip_allowlist.ts:22 `{4: 24, 6: 48}` | object(v4: positive_count, v6: positive_count) | 24 / 48 | global | yes | ownerOnly | — | D-479; blocks whole-provider ranges | RS-73 |
| `ip_allowlist.max_days` | app/staff/ip_allowlist.ts:25 `MAX_DAYS = 366` | duration_days | 366 | global | no | `ip_allowlist.manage` | Pemilik | D-482; entries must expire | RS-73 |

#### Help and support sessions

| Key | Now | Type | Default | Levels | Lock | Who | Approval | Note | Task |
|---|---|---|---|---|---|---|---|---|---|
| `support_session.duration_hours` | app/help/catalog.ts:36 `SUPPORT_SESSION_HOURS = 2`; app/help/support_sessions.ts:29 | duration_hours | 2 | global | yes | ownerOnly | — | D-341 safeguard | RS-73 |

Help categories stay in code (R5, see "Moved elsewhere"); the help switch is `features.help_requests`.

#### Maps and privacy

| Key | Now | Type | Default | Levels | Lock | Who | Approval | Note | Task |
|---|---|---|---|---|---|---|---|---|---|
| `privacy.small_count_limit` | app/maps/small_counts.ts:22, 5 (`countLabel` :41, `maskCounts` :52); inertia/components/maps/count_steps.ts:12 first break, `<5` labels | positive_count | 5 | global | yes | ownerOnly | — | D-437, R9; the server and the map legend read this one entry | RS-73 |
| `maps.provinces_shown` | app/maps/controllers/map_trial_controller.ts:21 `'33'`; app/regions/region_files.ts:96 `REGION_LIST_FILES` | non_empty_list(ref(region)) | [33] | global | no | `settings.manage` | Pemilik | D-492, D-493; a province also needs its tile archive | RS-73 |
| `maps.basemap_by_default` | config/maps.ts:31, false | boolean | false | global, user | no | `settings.manage`; the person | Pemilik; — | D-493 | RS-73 |
| `maps.count_breaks` | inertia/components/maps/count_steps.ts:12-17, village [5,10,25,50], district [5,100,200,300], regency [5,1000,2000,4000] | object(level → non_empty_list(positive_count)) | as now | global | no | `settings.manage` | Pemilik | D-437, D-493; the first break is `privacy.small_count_limit` | RS-73 |
| `maps.count_colours` | inertia/components/maps/count_steps.ts:9, five blues | non_empty_list(colour) | as now | global | no | `settings.manage` | Pemilik | D-495; length = breaks + 1; contrast check (R19) | RS-73 |

### content_curriculum

#### Calendar and school year

| Key | Now | Type | Default | Levels | Lock | Who | Approval | Note | Task |
|---|---|---|---|---|---|---|---|---|---|
| `school_year.default_start` | app/layers/school_years.ts:17,27; app/regions/effective_dates.ts:22; app/school_year/academic_years.ts:42,48; app/calendar/controllers/calendar_controller.ts:191; app/calendar/frame.ts:51 → 1 July | month_day | 07-01 | global, region | yes | `settings.manage` | Pemilik | Fallback when no academic year or FRAME item exists; end = day before next start | RS-73 |
| `school_year.even_semester_default_start` | app/calendar/frame.ts:53; app/school_year/academic_years.ts (suggested dates) → 1 January | month_day | 01-01 | global, region | yes | `settings.manage` | Pemilik | Same fallback role | RS-73 |
| `calendar.default_school_days_per_week` | app/calendar/frame.ts:59, 6 | enum(5, 6) | 6 | global, region | yes | `settings.manage` | Pemilik | Only without a `FRAME-school_days_per_week` layer item (D-259) | RS-73 |
| `calendar.exam_on_national_holiday` | app/calendar/conflict_checker.ts:47-72, error | enum(error, warning) | warning | global, region | yes | `settings.manage` | Pemilik | D-574, D-260: STS/SAS on a holiday or joint leave warns by default; set to `error` to refuse it. Non-school days stay a warning (:74-84) | RS-73 |
| `calendar.official_source_hosts` | app/calendar/data_files.ts:119, `*.go.id` | non_empty_list(text) | [go.id] | global | yes | ownerOnly | — | D-254 evidence URL must be official; data integrity safeguard | RS-73 |
| `school_year.copy_classes_default` | inertia/pages/school_year/academic_years.tsx:43, true | boolean | true | global, school | no | `settings.manage`; operator | Pemilik; — | "Salin kelas" ticked for a new year | RS-73 |

#### Timetable

| Key | Now | Type | Default | Levels | Lock | Who | Approval | Note | Task |
|---|---|---|---|---|---|---|---|---|---|
| `timetable.default_frame` | app/timetable/settings.ts:28-39; inertia/pages/timetable/class.tsx:72 `'07:00'` | object(start: time_of_day, days, breaks) | start 07:00; lessons Mon–Thu 7, Fri 5, Sat 6; Monday ceremony 35 min; breaks after lessons 3 and 6, 15 min | global, region | yes | `settings.manage` | Pemilik | D-262; used until the operator saves the school frame (`timetable_settings`) | RS-73 |
| `timetable.default_preferences` | app/timetable/settings.ts:41, all five on | object(5 × boolean) | all true | global, region | no | `settings.manage` | Pemilik | D-262; school values stay in `timetable_settings` | RS-73 |
| `timetable.max_consecutive_jp` | app/timetable/draft_generator.ts:346, PJOK 3, others 2 | object(default: positive_count, by_subject: object(ref(subject) → positive_count)) | 2; PJOK 3 | global, region, school | yes | `settings.manage`; operator | Pemilik; — | Soft preference threshold | RS-73 |
| `timetable.pjok_latest_end` | app/timetable/draft_generator.ts:128, 10:00 | time_of_day | 10:00 | global, region, school | yes | `settings.manage`; operator | Pemilik; — | "PJOK pagi" preference | RS-73 |
| `timetable.core_subjects` | app/timetable/types.ts:84 `['MTK','BIN']` | list(ref(subject)) | [MTK, BIN] | global, school | yes | `settings.manage`; operator | Pemilik; — | "Mapel inti pagi" preference | RS-73 |
| `timetable.weekdays` | inertia/components/timetable/parts.tsx:13 `[1..6]`; also pages/timetable/mine.tsx, compose.tsx, class.tsx | non_empty_list(weekday) | Mon–Sat | global, region, school | yes | `settings.manage`; operator | Pemilik; principal | Five-day schools cannot hide Saturday today; see open questions | RS-73 |
| `timetable.opening_minutes` | inertia/pages/timetable/compose.tsx:343, 30 | duration_minutes | 30 | global, school | no | `settings.manage`; operator | Pemilik; — | Default opening row (D-262 frame) | RS-73 |
| `timetable.kept_drafts` | app/timetable/drafts.ts:36, 10 | positive_count | 10 | global | no | `settings.manage` | Pemilik | D-381; older drafts deleted | RS-73 |
| `timetable.compose.default_scope` | inertia/pages/timetable/compose.tsx:119, `all` | enum(all, one) | all | global | no | `settings.manage` | Pemilik | Form default | RS-73 |

#### Layers and proposals

| Key | Now | Type | Default | Levels | Lock | Who | Approval | Note | Task |
|---|---|---|---|---|---|---|---|---|---|
| `layers.area_proposal.defaults` | inertia/pages/admin/layers/area_proposals.tsx:413 `local_agreement`, :433 `all`, :443 `both` | object(kind, line, level_scope) | as now | global | no | `settings.manage` | Pemilik | Form defaults; values stay D-456 enums | RS-73 |

#### Publishing

| Key | Now | Type | Default | Levels | Lock | Who | Approval | Note | Task |
|---|---|---|---|---|---|---|---|---|---|
| `limits.contact_per_ip` | app/publishing/contact.ts:147, 30 per 10 min | object(requests: positive_count, window: duration_minutes) | 30 / 10 | global | no | `settings.manage` | Pemilik | D-479; loose brake, schools share one IP | RS-73 |
| `limits.contact_per_address` | app/publishing/contact.ts:148, 3 per hour | object(requests: positive_count, window: duration_minutes) | 3 / 60 | global | no | `settings.manage` | Pemilik | The real limit, per email or WhatsApp (keyed hash) | RS-73 |
| `limits.console_bulk_per_staff` | app/publishing/bulk.ts:16, 30 | positive_count | 30 | global | no | `settings.manage` | Pemilik | D-510; undo included | RS-73 |
| `publishing.public_cache_seconds` | app/publishing/site.ts:40, 300; app/publishing/controllers/public_controller.ts:103, 3600 (sitemap) | object(pages: duration_seconds, sitemap: duration_seconds) | 300 / 3600 | global | no | `settings.manage` | Pemilik | Edge cache of public pages: how soon a change shows | RS-73 |

#### AI content

| Key | Now | Type | Default | Levels | Lock | Who | Approval | Note | Task |
|---|---|---|---|---|---|---|---|---|---|
| `templates.ai.demo` | app/jobs/generate_demo.ts:20-21 system prompt `'Anda membantu guru SD menyusun bahan ajar…'`, :31 `maxOutputTokens: 1024` | object(prompt: text, max_output_tokens: positive_count) | as now | global | no | `templates.signoff` | Pemilik | Spike (R0-06); real templates follow D-013 (R5) | RS-76 |

### business

#### Trial

| Key | Now | Type | Default | Levels | Lock | Who | Approval | Note | Task |
|---|---|---|---|---|---|---|---|---|---|
| `trial.default_days` | app/accounts/settings.ts:20 `FALLBACK_TRIAL_DAYS = 7`; `app_settings` row; `schools.trial_days` | duration_days | 30 | global, school | no | `trials.manage`; `trials.manage` | Pemilik; Pemilik | D-459, D-651 (default 30 days), R17: staff set a school value; folds `schools.trial_days`; per-person lengths stay data (app/accounts/trial.ts:56, longest wins) | RS-73 |
| `trial.extend_max_days` | app/accounts/settings.ts:29 `DEFAULT_TRIAL_EXTEND_MAX_DAYS = 14`; `app_settings` row | duration_days | 14 | global | no | `trials.manage` | Pemilik | D-481; caps one "Tambah hari" by `trials.extend` | RS-73 |
| `trial.extend_default_days` | inertia/components/trial_form.tsx:44, 7 | duration_days | 7 | global | no | `trials.manage` | Pemilik | Form prefill | RS-73 |

#### Early access

| Key | Now | Type | Default | Levels | Lock | Who | Approval | Note | Task |
|---|---|---|---|---|---|---|---|---|---|
| `early_access.quota.school` | app/early_access/settings.ts:30, 20 | count | 20 | global, region | yes | `settings.manage` | Pemilik | D-498 | RS-73 |
| `early_access.quota.teacher` | app/early_access/settings.ts:30, 100 | count | 100 | global, region | yes | `settings.manage` | Pemilik | D-498 | RS-73 |
| `early_access.invitations_bypass_quota` | app/early_access/settings.ts:23, :66 false | boolean | false | global | no | `settings.manage` | Pemilik | D-502 | RS-73 |
| `early_access.beta_length_months` | app/early_access/settings.ts:36 `BETA_MONTHS = 1` | duration_months | 1 | global | no | `settings.manage` | Pemilik | D-498 "one full month" | RS-73 |
| `early_access.invitation_valid_days` | app/early_access/settings.ts:39, 14; app/early_access/invitations.ts:92 | duration_days | 14 | global | no | `settings.manage` | Pemilik | D-498 | RS-73 |
| `early_access.setup_link_valid_days` | app/early_access/settings.ts:42, 7; app/early_access/provisioning.ts:149 | duration_days | 7 | global | no | `settings.manage` | Pemilik | Link in the approval mail | RS-73 |
| `early_access.extend_default_days` | inertia/components/early_access/beta_extend_form.tsx:52, 7 | duration_days | 7 | global | no | `early_access.decide` | Pemilik | D-498; form prefill | RS-73 |

#### Prices and public site

| Key | Now | Type | Default | Levels | Lock | Who | Approval | Note | Task |
|---|---|---|---|---|---|---|---|---|---|
| `prices.teacher` | inertia/components/public_tools/price_quote.ts:11, 60_000 | object(level → money_idr) | SD/MI 60000; SMP/MTs null | global | no | `prices.manage` | Pemilik | D-157, D-524; per school year; lang copy uses placeholders (R20) | RS-73 |
| `prices.teacher_with_school` | price_quote.ts:13, 50_000 | object(level → money_idr) | SD/MI 50000; SMP/MTs null | global | no | `prices.manage` | Pemilik | D-157 | RS-73 |
| `prices.school` | price_quote.ts:15, 100_000 | object(level → money_idr) | SD/MI 100000; SMP/MTs null | global | no | `prices.manage` | Pemilik | D-157; includes `plans.school.accounts_included` accounts | RS-73 |
| `prices.add_on` | price_quote.ts:17, 50_000 | money_idr | 50000 | global | no | `prices.manage` | Pemilik | D-158, one price for every add-on; R5 (P5-10) may split it per add-on | RS-73 |
| `prices.add_ons` | price_quote.ts:21; inertia/pages/public/features.tsx:30 (partial copy) | list(add_on) | tka, games, report, finance, school_book, student_book | global | no | `prices.manage` | Pemilik | D-158; order on /harga and the calculator; features.tsx reads it | RS-73 |
| `prices.calculator.default_payer` | price_quote.ts:43, `teacher` | enum(teacher, school, supervisor) | teacher | global | no | `prices.manage` | Pemilik | Form default | RS-73 |
| `site.shipped.<feature>` | inertia/components/marketing/ship_status.ts:10-55, 46 booleans (curriculum, timetable, operator true) | object(feature → boolean) | as now | global | no | `features.manage` | Pemilik | Drives "Segera hadir" on home, fitur, level, role and price pages (R20) | RS-74 |
| `site.links.<key>.visible` | inertia/components/marketing/site_links.ts:63-87 (`ready: false` for good_practice, whats_new, guides, partners, careers) | object(link → boolean) | as now | global | no | `features.manage` | Pemilik | True only when the page is built (tests/unit/site_links.spec.ts, R20) | RS-74 |
| `site.menus` | inertia/components/marketing/site_links.ts:100-140 | object(menu → groups → list(link)) | as now | global | no | `settings.manage` | Pemilik | Order and grouping only; targets stay code | RS-73 |

### settings

#### Locale

| Key | Now | Type | Default | Levels | Lock | Who | Approval | Note | Task |
|---|---|---|---|---|---|---|---|---|---|
| `locale.timezone` | app/services/i18n/format.ts:10 `APP_TIMEZONE`; local `ZONE` in app/layers/school_years.ts:4, app/publishing/public_controller.ts:21, announcements.ts:24, legal.ts:27, views.ts:12, site.ts:26, app/regions/effective_dates.ts:4, app/school_year/academic_years.ts:6; app/staff/controllers/activity_log_controller.ts:12; app/jobs/schedule.ts:28,36,44; inertia/components/data_table/table_state.ts:408; inertia/components/shell/notification_bell.tsx:55-70 | enum(Asia/Jakarta, Asia/Makassar, Asia/Jayapura) | Asia/Jakarta | global | yes | ownerOnly | — | D-165, R8; every local `ZONE` reads it (RS-73); job times use it | RS-73 |

#### Display and feedback

| Key | Now | Type | Default | Levels | Lock | Who | Approval | Note | Task |
|---|---|---|---|---|---|---|---|---|---|
| `display.motion` | app/accounts/display_settings.ts:33; inertia/lib/motion.ts:18, inertia/lib/motion_preference.ts, `device` | enum(device, reduce, full) | device | global, user | no | `settings.manage`; the person | Pemilik; — | D-503; global value = default for new people | RS-73 |
| `display.keyboard_shortcuts` | app/accounts/display_settings.ts:34; inertia/components/display_settings.tsx:110; inertia/components/data_table/data_table.tsx:180 | boolean | true | global, user | no | `settings.manage`; the person | Pemilik; — | D-503, UX-04 | RS-73 |
| `display.sidebar_collapsed` | app/accounts/display_settings.ts:35; inertia/components/shell/sidebar.tsx:31 | boolean | false | user | no | the person | — | D-505 | RS-73 |
| `display.theme` | inertia/css/tokens.css:195 (follows `prefers-color-scheme`), :269 `.dark` | enum(device, light, dark) | device | global, user | no | `settings.manage`; the person | Pemilik; — | New user choice; classes exist | RS-73 |
| `display.table_density` | inertia/components/data_table/data_table.tsx:209, `standard` | enum(comfortable, standard, compact) | standard | global, user | no | `settings.manage`; the person | Pemilik; — | Saved table views override it | RS-73 |
| `display.shortcut_sequence_seconds` | inertia/lib/shortcuts.ts:68, 1200 ms | duration_seconds | 1.2 | global, user | no | `settings.manage`; the person | Pemilik; — | Gap between keys of a `G` sequence; longer helps motor impairments; decimals allowed | RS-73 |
| `display.category_hues` | inertia/components/patterns/icon_box_tones.ts:20 | object(category → enum(category-1…category-8, neutral)) | as now | global | no | `settings.manage` | Pemilik | D-503 | RS-73 |
| `feedback.toast_seconds` | inertia/components/ui/sonner.tsx:32, 6000 ms | duration_seconds | 6 | global, user | no | `settings.manage`; the person | Pemilik; — | R18; WCAG 2.2.1 | RS-73 |
| `feedback.undo_seconds` | inertia/components/patterns/undo.ts:74; inertia/components/flash_toasts.tsx:44, 8000 ms | duration_seconds | 8 | global, user | no | `settings.manage`; the person | Pemilik; — | R18, D-389 | RS-73 |
| `feedback.bulk_undo_seconds` | inertia/components/data_table/data_table.tsx:326; views_menu.tsx:79, 10_000 ms | duration_seconds | 10 | global, user | no | `settings.manage`; the person | Pemilik; — | R18; bulk actions, deleted views | RS-73 |
| `feedback.visible_toasts` | inertia/components/ui/sonner.tsx:30, 3 | positive_count | 3 | global | no | `settings.manage` | Pemilik | Position stays code | RS-73 |
| `lists.page_size` | 50: app/help/controllers/support_sessions_controller.ts:13, console_help_requests_controller.ts:33, app/staff/controllers/activity_log_controller.ts:11, app/publishing/controllers/app_announcements_controller.ts:8, app/problems/controllers/problems_controller.ts:41; 100/50/200: app/controllers/staff/schools_controller.ts:56, users_controller.ts:38, app/early_access/controllers/applications_controller.ts:40, invitations_controller.ts:41; 25: console_contact_messages_controller.ts:27; 20: public_controller.ts:22,178 | positive_count | 50 | global, user | no | `settings.manage`; the person | Pemilik; — | R7: one value replaces all page sizes; unpaged caps become paging (RS-77) | RS-73 |

#### Brand and theme

| Key | Now | Type | Default | Levels | Lock | Who | Approval | Note | Task |
|---|---|---|---|---|---|---|---|---|---|
| `brand.share_image` | inertia/components/marketing/public_head.tsx:23, `/og/sigrak.jpg` | file | /og/sigrak.jpg | global | no | `settings.manage` | Pemilik | 1200 × 630; pages may pass their own | RS-73 |
| `theme.tokens` | inertia/css/tokens.css:33-57 (light), :203-225 (dark), :105 radius | object(light, dark → colour; radius) | as now | global | yes | `settings.manage` | Pemilik | D-495; contrast check (R19) | RS-73 |

#### Navigation and shortcuts

| Key | Now | Type | Default | Levels | Lock | Who | Approval | Note | Task |
|---|---|---|---|---|---|---|---|---|---|
| `nav.app.menus` | inertia/lib/navigation.ts:109-123 (operator 8, principal 4, teacher 4, no school 1) | object(role → list(nav_item)) | as now | global | yes | `settings.manage` | Pemilik | D-473, D-474; order fills the phone bottom bar; permission checks stay code | RS-73 |
| `nav.console.sections` | inertia/lib/navigation.ts:142-361, six groups | object(section → list(nav_item)) | as now | global | no | `settings.manage` | Pemilik | R2-09, D-477, D-439; `ability` per item stays code | RS-73 |
| `nav.shortcut_letters` | inertia/lib/nav_shortcuts.ts:13 reserved `H D B A K`, :30 app, :55 console | object(area → item → letter) | as now | global | no | `settings.manage` | Pemilik | D-506; code refuses `FORBIDDEN` browser keys | RS-73 |

#### Texts and terms

| Key | Now | Type | Default | Levels | Lock | Who | Approval | Note | Task |
|---|---|---|---|---|---|---|---|---|---|
| `terms.role.<role>` (principal, operator, teacher) | lang `accounts.roles.*`; app/mails/invitation_mail.ts:25 | text | Kepala Sekolah / Operator / Guru | global, school | yes | `texts.manage`; operator | Pemilik; principal | D-563 marked term (e.g. Kepala Madrasah for MI) | RS-75 |
| `terms.homeroom_teacher.<level>` | app/services/i18n/level_terms.ts:36; Profil Jenjang `homeroom_teacher_term` | text | Guru kelas (SD), Wali kelas (MI) | global, school | yes | `texts.manage`; operator | Pemilik; principal | D-383, D-356; the profile value stays the default | RS-75 |
| `terms.nav.<item>` | lang `nav.calendar`, `nav.classes`, `nav.teachers`, `nav.timetable`, `nav.my_timetable`, `nav.school_years`, `nav.extracurricular`, `nav.packages`, `nav.proposals`, `timetable.fields.jp`, used by inertia/lib/navigation.ts:38-95 | text | lang value | global, school | yes | `texts.manage`; operator | Pemilik; principal | Kaldik, Rombel, Jam pelajaran | RS-75 |
| `terms.free_month`, `terms.trial` | lang `early_access.*`, trial copy | text | bulan gratis / masa coba | global | no | `texts.manage` | Pemilik | D-563 marked terms | RS-75 |
| `texts.layers.school_package_name` | app/layers/school_layer.ts:66 "Perubahan sekolah" | text | as now | global | no | `texts.manage` | Pemilik | Hardcoded; move to lang, stored at creation | RS-75 |
| `texts.layers.extracurricular_base_name` | app/layers/domains/extracurricular_import.ts:82 "Katalog ekstrakurikuler SIGRAK" | text | as now | global | no | `texts.manage` | Pemilik | Hardcoded seeded package name | RS-75 |
| `texts.calendar.national_package_name` | app/calendar/data_files.ts:583 "Hari libur nasional dan cuti bersama" | text | as now | global | no | `texts.manage` | Pemilik | Hardcoded seeded package name | RS-75 |
| `texts.calendar.frame_titles` | app/calendar/data_files.ts:691-694 (four FRAME titles) | object(4 × text) | as now | global | no | `texts.manage` | Pemilik | Hardcoded | RS-75 |

#### Message templates

| Key | Now | Type | Default | Levels | Lock | Who | Approval | Note | Task |
|---|---|---|---|---|---|---|---|---|---|
| `templates.message.<mail>` (email_confirmation, password_reset, invitation, staff_invitation, early_access.received, early_access.approved, early_access.declined, help_reply, integration_test) | app/mails/*.ts; app/help/help_reply_mail.ts; lang `auth.mail.*`, `accounts.mail.*`, `early_access.mail.*` | object(subject, heading, paragraphs, action_label, footnotes) | lang strings | global, region | no | `message_templates.manage` | Pemilik | D-564, D-568 (vary by Wilayah); preview `message` | RS-76 |
| `templates.message.layout` | resources/views/emails/action_html.edge:28 header `SIGRAK`, footnotes; action_text.edge | object(brand_text, footnotes: list(text)) | as now | global | no | `message_templates.manage` | Pemilik | D-564; colours and width follow the tokens and stay code | RS-76 |

### system

#### Integrations

| Key | Now | Type | Default | Levels | Lock | Who | Approval | Note | Task |
|---|---|---|---|---|---|---|---|---|---|
| `mail.smtp.host` | app/integrations/store.ts:24-31; config/mail.ts:29 env `SMTP_HOST` | text | smtp.gmail.com | global | no | `integrations.manage` | Pemilik | D-110, D-431; env wins | RS-73 |
| `mail.smtp.port` | config/mail.ts:30 env `SMTP_PORT` | positive_count | 587 | global | no | `integrations.manage` | Pemilik | env wins | RS-73 |
| `mail.smtp.security` | app/integrations/validators.ts:13-25; config/mail.ts `secure: false`, `requireTLS: true` | enum(none, starttls, tls) | starttls | global | no | `integrations.manage` | Pemilik | | RS-73 |
| `mail.smtp.username` | config/mail.ts:35 env `SMTP_USERNAME` | text | empty | global | no | `integrations.manage` | Pemilik | env wins | RS-73 |
| `mail.smtp.password` | config/mail.ts:36 env `SMTP_PASSWORD`; app/integrations/mail.ts:30 | secret | empty | global | no | `integrations.manage` | Pemilik | env wins | RS-73 |
| `mail.from_address` | config/mail.ts:23 env `MAIL_FROM_ADDRESS` | text | no-reply@`APP_DOMAIN` | global | no | `integrations.manage` | Pemilik | env wins | RS-73 |
| `mail.from_name` | config/mail.ts:24 env `MAIL_FROM_NAME` | text | SIGRAK | global | no | `integrations.manage` | Pemilik | env wins | RS-73 |
| `storage.{private,public}.driver` | config/drive.ts:54,66 env `STORAGE_*_DRIVER` | enum(local, s3) | local | global | no | `integrations.manage` | Pemilik | D-484; env wins | RS-73 |
| `storage.{private,public}.s3.{endpoint, region, bucket, access_key_id, path_style, prefix}` | app/integrations/store.ts:35-41; config/drive.ts:56-74 | text; path_style boolean | region auto, path_style true | global | no | `integrations.manage` | Pemilik | D-400; one entry per field (§5); env wins; a live bucket change needs a migration plan | RS-73 |
| `storage.{private,public}.s3.secret_access_key` | config/drive.ts:60,72; app/integrations/storage.ts:19 | secret | empty | global | no | `integrations.manage` | Pemilik | env wins | RS-73 |
| `turnstile.enabled` | config/turnstile.ts:22 env `TURNSTILE_ENABLED`; app/integrations/store.ts:79; app/publishing/controllers/public_tools_controller.ts:85-91 | boolean | false | global | yes | ownerOnly | — | R16; D-459, D-502, D-504; covers every public form, contact included; env wins | RS-73 |
| `turnstile.site_key` | config/turnstile.ts:23 | text | empty | global | no | `integrations.manage` | Pemilik | env wins | RS-73 |
| `turnstile.secret_key` | config/turnstile.ts:24; app/services/turnstile.ts:33 | secret | empty | global | no | `integrations.manage` | Pemilik | env wins | RS-73 |
| `integrations.gemini.base_url` | config/ai.ts:77 env `AI_GEMINI_BASE_URL` | text | Google v1beta URL | global | no | `integrations.manage` | Pemilik | env wins | RS-73 |

#### AI models and chatbot

| Key | Now | Type | Default | Levels | Lock | Who | Approval | Note | Task |
|---|---|---|---|---|---|---|---|---|---|
| `ai.team_keys` | app/integrations/store.ts:57-75 | list(object(provider, label, secret, base_url)) | [] | global | no | `ai_models.manage` | Pemilik | D-482; per-provider cap dropped (R3) | RS-73 |
| `ai.purpose.<purpose>.models` (demo, document_long, document_short, game_content, repair) | config/ai.ts `starting()`, `purposes`; `ai_purpose_models` table | non_empty_list(model_name) | [gemini-helium, gemini-3.8-flash, gemini-3.5-flash-lite] | global | no | `ai_models.manage` | Pemilik | D-117, D-315, D-482, D-684: one chain for every purpose; cap of 5 dropped (D-568) | RS-73 |
| `ai.purpose.<purpose>.timeout_seconds` | config/ai.ts:38-42 (ms); app/services/ai/ai_gateway.ts:73 | duration_seconds | demo 90, document_long 180, document_short 90, game_content 90, repair 90 | global | no | `ai_models.manage` | Pemilik | R13: the queue lock derives from it in code | RS-73 |
| `ai.gateway.max_attempts_per_step` | config/ai.ts:47, 4; ai_gateway.ts:111 | positive_count | 4 | global | no | `ai_models.manage` | Pemilik | ai-provider-engine.md:166 | RS-73 |
| `ai.gateway.step_budget_minutes` | config/ai.ts:48, 5 min | duration_minutes | 5 | global | no | `ai_models.manage` | Pemilik | ai-provider-engine.md:166 | RS-73 |
| `ai.gateway.same_key_retry_max_delay_seconds` | config/ai.ts:50, 20 s; ai_gateway.ts:167 | duration_seconds | 20 | global | no | `ai_models.manage` | Pemilik | A 429 with a shorter suggested delay retries the same key | RS-73 |
| `ai.gateway.default_cooldown_seconds` | config/ai.ts:52, 60 s | duration_seconds | 60 | global | no | `ai_models.manage` | Pemilik | D-128 | RS-73 |
| `ai.circuit_breaker.failure_threshold` | config/ai.ts:60, 5; app/services/ai/key_selector.ts:82 | positive_count | 5 | global | no | `ai_models.manage` | Pemilik | D-119 | RS-73 |
| `ai.circuit_breaker.open_minutes` | config/ai.ts:61, 5 min | duration_minutes | 5 | global | no | `ai_models.manage` | Pemilik | D-119 | RS-73 |
| `ai.daily_limit_per_key` | app/configuration/registry/ai.ts `AI_DAILY_LIMIT_KEY`; app/services/ai/key_selector.ts `dailyLimitOf()` | object(model_name → positive_count) | {gemini-helium: 20, gemini-3.8-flash: 20, gemini-3.5-flash-lite: 500} | global | no | `ai_models.manage` | Pemilik | D-117, D-128, D-684; provider free-tier fact, checked 2026-12-19, re-check before launch; a model without an entry is uncounted | RS-73 |
| `ai.max_active_generations_per_user` | config/ai.ts:74, 2 | positive_count | 2 | global | no | `ai_models.manage` | Pemilik | ai-provider-engine.md:141 | RS-73 |
| `chatbot.base_url` | app/integrations/chatbot.ts:21, empty | text | empty | global | no | `integrations.manage` | Pemilik | D-393; R5 chatbot may reshape to a provider list | RS-73 |
| `chatbot.model` | app/integrations/chatbot.ts:21, empty | text | empty | global | no | `integrations.manage` | Pemilik | D-393 | RS-73 |
| `chatbot.keys` | app/integrations/chatbot.ts (ordered, failover) | list(object(label, secret)) | [] | global | no | `integrations.manage` | Pemilik | D-393; cap of 10 dropped (R3) | RS-73 |

#### Jobs and system health

| Key | Now | Type | Default | Levels | Lock | Who | Approval | Note | Task |
|---|---|---|---|---|---|---|---|---|---|
| `jobs.schedule.regions_apply_changes` | app/jobs/schedule.ts:27 `'5 0 * * *'` | time_of_day | 00:05 | global | no | `system_health.manage` | Pemilik | D-466 | RS-73 |
| `jobs.schedule.early_access_prune` | app/jobs/schedule.ts:35 `'20 1 * * *'` | time_of_day | 01:20 | global | no | `system_health.manage` | Pemilik | | RS-73 |
| `jobs.schedule.contact_messages_prune` | app/jobs/schedule.ts:43 `'35 1 * * *'` | time_of_day | 01:35 | global | no | `system_health.manage` | Pemilik | UX-12c | RS-73 |
| `jobs.not_retryable_queues` | app/system_health/failed_jobs.ts:27 `['ai']` | list(queue) | [ai] | global | no | `system_health.manage` | Pemilik | AI retries cost quota | RS-73 |
| `system_health.disk_low_percent` | app/system_health/disk.ts:24, 20 | percent | 20 | global | no | `system_health.manage` | Pemilik | D-482 | RS-73 |
| `system_health.disk_critical_percent` | app/system_health/disk.ts:25, 10 | percent | 10 | global | no | `system_health.manage` | Pemilik | D-482 | RS-73 |
| `system_health.refresh_seconds` | config/system_health.ts:26, 30 | duration_seconds | 30 | global | no | `system_health.manage` | Pemilik | | RS-73 |
| `system_health.chart_days` | config/system_health.ts:29, 30; app/system_health/daily_activity.ts:62 | duration_days | 30 | global | no | `system_health.manage` | Pemilik | D-482 | RS-73 |

#### Files and requests

| Key | Now | Type | Default | Levels | Lock | Who | Approval | Note | Task |
|---|---|---|---|---|---|---|---|---|---|
| `security.download_link_seconds` | app/services/storage/storage.ts:54, 300 | duration_seconds | 300 | global | yes | ownerOnly | — | Fondasi F-006 "at most five minutes"; link bound to the user | RS-73 |
| `uploads.request_max_mb` | config/bodyparser.ts:69, 20 MB | size_mb | 20 | global | yes | ownerOnly | — | R14; nginx limit must be at least this; per-feature `uploads.max_mb.*` sit below it; appliesOn: restart | RS-73 |

#### Retention

| Key | Now | Type | Default | Levels | Lock | Who | Approval | Note | Task |
|---|---|---|---|---|---|---|---|---|---|
| `retention.contact_messages.answered_days` | app/publishing/contact_retention.ts:19, 180 | duration_days | 180 | global | no | `settings.manage` | Pemilik | R10; job `contact-messages-prune` | RS-73 |
| `retention.contact_messages.unanswered_days` | app/publishing/contact_retention.ts:20, 365 | duration_days | 365 | global | no | `settings.manage` | Pemilik | R10 | RS-73 |
| `retention.early_access.declined_days` | app/early_access/retention.ts:29 `DECLINED_RETENTION_DAYS = 90` (also unused invitation WhatsApp and note) | duration_days | 90 | global | no | `settings.manage` | Pemilik | D-502, D-504: a deletion deadline, not a legal floor, so R10 applies | RS-73 |
| `retention.early_access.approved_years` | app/early_access/retention.ts:30 `APPROVED_RETENTION_YEARS = 5` | duration_years | 5 | global | no | `settings.manage` | Pemilik | D-502 "at most 5 years"; R10 | RS-73 |

## Feature switches

Switches follow §6 of the configuration model (D-559, D-568). Self sign-up and help requests become switches (R6).

| Key | Now | Type | Default | Levels | Lock | Who | Approval | Note | Task |
|---|---|---|---|---|---|---|---|---|---|
| `features.early_access` | app/early_access/settings.ts:22, :45-46 `early_access.enabled`; env `EARLY_ACCESS`, else on in production | boolean | true (production) | global | no | `features.manage` | Pemilik | D-498, RS-32; env wins; folds the `app_settings` row | RS-74 |
| `features.self_sign_up` | app/accounts/sign_up.ts:14 (on when early access is off) | boolean | true | global | no | `features.manage` | Pemilik | D-459, R6; implicit today | RS-74 |
| `features.help_requests` | app/help/* (always on) | boolean | true | global, region, school | yes | `features.manage`; principal | Pemilik; — | R6, R2-06; implicit today | RS-74 |
| `features.map_trial` | app/maps/controllers/map_trial_controller.ts:18 (page behind `system_health.view`) | boolean | true | global | no | `features.manage` | Pemilik | RS-14 spike page `/peta-uji-coba` | RS-74 |

Public-site flags `site.shipped.*` and `site.links.*` are listed under business; they use `features.manage` too (R2).

## Planned R5 features

Settings R5 slices must register instead of hardcoding (D-557). "Now" cites the source doc or decision; nothing is built. Values with no decision are in "Values the owner sets before launch".

### schools_users

#### Attendance and homeroom

Kehadiran harian (gate and wali kelas record, D-600…D-617): its 34 entries and 7 feature switches, including `attendance.default_all_present`, the early warning values, `features.attendance_daily`, `features.attendance_qr` and `features.attendance_face`, are listed once in [attendance-design.md §12](attendance-design.md#12-settings-d-557) with these columns (its "Source" column is "Now" here). The parent message texts stay in `templates.message.parent.<kind>` under Messages.

| Key | Now | Type | Default | Levels | Lock | Who | Approval | Note | Task |
|---|---|---|---|---|---|---|---|---|---|
| `ekskul.default_kepanduan` | product-concept.md:316, Pramuka | text | Pramuka | global, school | no | `settings.manage`; operator | Pemilik; — | D-216, D-452 | R5 (P5-07) |

### content_curriculum

#### Content templates

| Key | Now | Type | Default | Levels | Lock | Who | Approval | Note | Task |
|---|---|---|---|---|---|---|---|---|---|
| `templates.ai.<template>.prompt_override` | not built | text | none (code prompt) | global | no | `templates.prepare` → `templates.signoff` | Pemilik | D-013, D-564; new immutable version on save; teachers write no prompts | R5 (P5-04), RS-76 |
| `templates.ai.<template>.active_version` | not built | text (version id) | latest | global | no | `templates.signoff` | Pemilik | D-013 version pin | R5 (P5-04), RS-76 |
| `rpm.rubric_levels` | content-engine.md:128, sangat baik, baik, berkembang, perlu bimbingan | non_empty_list(text) | as now | global, school | yes | `templates.signoff`; operator | Pemilik; principal | School may rename (D-563) | R5 (P5-04) |
| `rpm.readiness.ready_days` | content-engine.md:142, 10 effective days | positive_count | 10 | global, school | no | `templates.signoff`; operator | Pemilik; — | D-270 "Siap" | R5 (P5-04) |
| `rpm.readiness.soon_days` | content-engine.md:142, 4 | positive_count | 4 | global, school | no | `templates.signoff`; operator | Pemilik; — | D-270 "Segera habis" | R5 (P5-04) |
| `rpm.readiness.urgent_days` | content-engine.md:142, 3 | positive_count | 3 | global, school | no | `templates.signoff`; operator | Pemilik; — | D-270 "Perlu RPM" | R5 (P5-04) |
| `quiz_battle.allowed` | content-engine.md:177, teams 2–4, 10–60 s per question | object(teams: non_empty_list(positive_count), seconds_per_question: non_empty_list(duration_seconds)) | teams 2, 3, 4; seconds 10…60 | global | no | `templates.signoff` | Pemilik | Options the wizard offers, not a value check (D-557) | R5 (P5-05) |
| `quiz_battle.defaults` | not decided | object(mode, seconds_per_question, rounds, show_explanation) | set at build | global, school, user | no | `templates.signoff`; operator; the person | Pemilik; —; — | content-engine.md:68 "every question has a default" | R5 (P5-05) |
| `tka.package.items_default` | content-engine.md:188, 30 | positive_count | 30 | global | no | `templates.signoff` | Pemilik | Shorter practice allowed | R5 (P5-06) |
| `game_kelas.show_piket_on_idle` | not built | boolean | false | school | no | operator | — | D-298 | R5 Game kelas |
| `game_kelas.drawing_photos_kept` | BACKLOG.md:80, deleted at end of school year | enum(end_of_school_year, days) | end_of_school_year | global | yes | `settings.manage` | Pemilik | D-553 | R5 Game kelas |

#### Evidence and assessment

| Key | Now | Type | Default | Levels | Lock | Who | Approval | Note | Task |
|---|---|---|---|---|---|---|---|---|---|
| `evidence.mandiri_threshold` | D-532, 2 comparable pieces | positive_count | 2 | global, school | yes | `settings.manage`; operator | Pemilik; principal | | R5 (P5-08), D-532 |
| `evidence.mandiri_different_days` | D-532 "on different days without help" | boolean | true | global, school | yes | `settings.manage`; operator | Pemilik; principal | | R5 (P5-08), D-532 |
| `assessment.rapor_weights` | D-290, summative 50, STS 25, SAS 25 | object(summative, sts, sas: percent) | 50 / 25 / 25 | global, school | yes | `settings.manage`; operator | Pemilik; principal | Total 100 is a structural type check | R5 (P5-08), D-290 |
| `assessment.remedial_cap` | D-291, capped at KKTP | enum(kktp, none) | kktp | global, school | yes | `settings.manage`; operator | Pemilik; principal | | R5 (P5-08), D-291 |
| `assessment.remedial_cap_score` | D-291, school value when KKTP is not a number | score | null | school | no | operator | principal | | R5 (P5-08), D-291 |
| `assessment.fase_a_numeric_grades` | D-290, D-210 | boolean | null (school chooses) | global, school | yes | `settings.manage`; operator | Pemilik; principal | | R5 (P5-08) |

#### Exam site

| Key | Now | Type | Default | Levels | Lock | Who | Approval | Note | Task |
|---|---|---|---|---|---|---|---|---|---|
| `exam.tka.session_duration_minutes` | D-046, 75 per subject (2026) | duration_minutes | from the framework year (75) | global, school | no | `settings.manage`; operator | Pemilik; — | Form default; framework data holds the official value | R5 (P5-06) |
| `exam.token_rotation_minutes` | D-027; content-engine.md:204, 15 | duration_minutes | 15 | global | yes | ownerOnly | — | Security safeguard; token length 6 stays code | R5 (P5-06) |
| `exam.shuffle_items`, `exam.shuffle_options` | content-engine.md:206 | boolean | true | global, school | yes | `settings.manage`; operator | Pemilik; principal | Integrity | R5 (P5-06) |
| `exam.cards_per_page` | content-engine.md:203 "several per page" | positive_count | set at build | global | no | `document_templates.manage` | Pemilik | | R5 (P5-06) |

#### Documents and print

| Key | Now | Type | Default | Levels | Lock | Who | Approval | Note | Task |
|---|---|---|---|---|---|---|---|---|---|
| `print.paper` | content-engine.md:270, A4 default, F4 | enum(a4, f4) | a4 | global, school, user | no | `document_templates.manage`; operator; the person | Pemilik; —; — | F-020 | R5 (P5-04) |
| `print.font` | D-125, Arial | enum(arial, times_new_roman) | arial | school | no | operator | — | | R5 (P5-04), D-125 |
| `print.margin_profiles` | D-283, buku 15/12/15/25, dokumen 20/20/20/20, lembar 15/15/15/15 mm | object(profile → object(top, right, bottom, left: count)) | as D-283 | global, school | no | `document_templates.manage`; operator | Pemilik; — | Millimetres | R5 (P5-04), D-283 |
| `print.duplex` | D-283 option | boolean | false | school | no | operator | — | Default not stated in D-283 | R5 (P5-04) |
| `print.landscape_min_columns` | D-283, 9 | positive_count | 9 | global | no | `document_templates.manage` | Pemilik | A template may override | R5 (P5-04), D-283 |
| `print.letterhead_image` | D-031, D-284 | file | none (built from profile) | school, user | no | operator; the person | —; — | Teacher may replace | R5 (P5-04) |
| `print.cover_logo` | D-283 | file | none | school | no | operator | — | | R5 (P5-04) |
| `print.signers` | product-concept.md:281 | list(object(role, name, nip)) | from school profile | school | no | operator | principal | D-564 | R5 (P5-04) |
| `uploads.max_mb.letterhead` | D-031, 2 MB | size_mb | 2 | global | no | `settings.manage` | Pemilik | | R5 (P5-04), D-031 |
| `letterhead.rules` | D-031, ≥ 2000 px wide, ratio 4:1–8:1, printed height ≤ 4 cm | object(min_width_px, ratio_min, ratio_max, max_print_height_mm) | 2000, 4, 8, 40 | global | no | `document_templates.manage` | Pemilik | Image quality rule, not a business range | R5 (P5-04), D-031 |
| `berkas.default_profile` | D-278, Standar SIGRAK | enum(standar_sigrak, format_kudus, k3) | standar_sigrak | global, region, school | yes | `document_templates.manage`; operator | Pemilik; principal | A region (Kudus) may set its format | R5 (P5-09), D-278 |
| `berkas.output` | D-278, one merged PDF | enum(merged_pdf, zip) | merged_pdf | school, user | no | operator; the person | —; — | | R5 (P5-09) |
| `templates.document.<doc>` | not built | object(layout_parts, fixed_text) | code | global | no | `document_templates.manage` | Pemilik | D-564 | R5, RS-76 |

### business

#### Plans and prices

| Key | Now | Type | Default | Levels | Lock | Who | Approval | Note | Task |
|---|---|---|---|---|---|---|---|---|---|
| `prices.supervisor` | D-507, plan named, no price | money_idr | null | global | no | `prices.manage` | Pemilik | | R5 (P5-10) |
| `plans.school.accounts_included` | D-157, 2 (principal, operator) | positive_count | 2 | global | no | `prices.manage` | Pemilik | | R5 (P5-10) |
| `plans.feature_tier.<feature>` | D-158 list as start | enum(core, addon) | D-158 add-ons; rest core | global | no | `features.manage` | Pemilik | D-211, P4-09 | R5 (P5-10) |
| `trial.game_kelas_teacher_days` | D-159, 7 days once per teacher | duration_days | 7 | global | no | `trials.manage` | Pemilik | D-651: console setting, still once per teacher | R5 (P5-10), D-159, D-651 |
| `payments.qris_image` | D-395, static QRIS | file | none | global | yes | ownerOnly | — | R16; payment target | R5 (P5-10) |
| `chatbot.quota.per_plan` | D-393 "quotas differ per plan" | object(plan → count per month) | null (no cap) | global | no | `subscriptions.manage` | Pemilik | | R5 chatbot, D-393 |

### settings

#### Notifications and messages

| Key | Now | Type | Default | Levels | Lock | Who | Approval | Note | Task |
|---|---|---|---|---|---|---|---|---|---|
| `templates.message.<event>.{email,whatsapp,kabar}` | not built | object(subject, body with fields) | code text | global, region | no | `message_templates.manage` | Pemilik | D-564, D-568; fields checked on save | R5, RS-76 |
| `templates.message.parent.<kind>` | D-215, ready text via `wa.me` | text | code text | global, school | no | `message_templates.manage`; operator | Pemilik; principal | Includes the attendance kinds of `attendance.wa.list_kinds` (D-608) | R5 (P5-07), RS-76 |
| `notifications.rpm_readiness.weekly_at` | D-271, Monday 06.00 | object(weekday, time_of_day) | Monday 06:00 | global | no | `settings.manage` | Pemilik | | R5 (P5-04), D-271 |
| `notifications.rpm_readiness.max_per_subject_per_day` | D-271, 1 | positive_count | 1 | global | no | `settings.manage` | Pemilik | | R5 (P5-04), D-271 |
| `notifications.sound` | D-285, Lembut, on | enum(off, lembut, lonceng, tegas) | lembut | global, user | no | `settings.manage`; the person | Pemilik; — | Toast and Kabar always (code) | R5 (P5-04), D-285 |
| `notifications.screen` | D-285, when the tab is hidden | boolean | true | user | no | the person | — | | R5 (P5-04), D-285 |

### system

#### AI and chatbot

| Key | Now | Type | Default | Levels | Lock | Who | Approval | Note | Task |
|---|---|---|---|---|---|---|---|---|---|
| `ai.quota.per_teacher_month` | not built; configuration-model §3.2 | count | null (no cap) | global, region, school | yes | `ai_models.manage`; operator | Pemilik; principal | R15; own Gemini keys (D-023) | R5 (P5-04) |
| `ai.quota.per_school_month` | not built | count | null (no cap) | global, region, school | yes | `ai_models.manage`; operator | Pemilik; principal | R15 | R5 (P5-04) |
| `ai.repair.max_calls` | content-engine.md:94, 1 | count | 1 | global | no | `ai_models.manage` | Pemilik | One repair call with the validation errors | R5 (P5-04) |
| `ai.circuit_breaker.window_minutes` | ai-provider-engine.md:170, 10 | duration_minutes | 10 | global | no | `ai_models.manage` | Pemilik | Not in config/ai.ts yet | R5 (P5-04) |
| `ai.circuit_breaker.max_open_minutes` | ai-provider-engine.md:171, 60 | duration_minutes | 60 | global | no | `ai_models.manage` | Pemilik | Doubling cap | R5 (P5-04) |
| `ai.document_long.meetings_per_step` | content-engine.md:104 "one step per batch of meetings" | positive_count | set at build | global | no | `ai_models.manage` | Pemilik | Batch size not decided | R5 (P5-04) |
| `chatbot.monthly_budget_cap` | D-393, spending on the owner's keys | money_idr | null (no cap) | global | yes | ownerOnly | — | R15 | R5 chatbot |
| `chatbot.answer_max_tokens` | sigrak-ai "answer limits" | positive_count | null (provider default) | global | no | `ai_models.manage` | Pemilik | | R5 chatbot |
| `chatbot.gemini.thinking_budget` | sigrak-ai (Gemini OpenAI-compatible) | count | null (provider default) | global | no | `ai_models.manage` | Pemilik | | R5 chatbot |
| `chatbot.school.field_groups` | D-394, permissions per field group | list(enum(attendance, scores, follow_ups, …)) | [] | school | no | principal | — | | R5 chatbot, D-394 |

#### Retention

| Key | Now | Type | Default | Levels | Lock | Who | Approval | Note | Task |
|---|---|---|---|---|---|---|---|---|---|
| `retention.usage_logs_days` | D-118; ai-provider-engine.md:229, 1 month | duration_days | 30 | global | no | `settings.manage` | Pemilik | R10; monthly aggregates kept | R5 (P5-04), D-118 |
| `retention.document_revisions_kept` | D-153, last 5 | positive_count | 5 | global | no | `settings.manage` | Pemilik | Approved revisions always kept (code) | R5 (P5-04), D-153 |
| `retention.public_chatbot_log_days` | D-460, 30 days | duration_days | 30 | global | no | `settings.manage` | Pemilik | R10 | R5 chatbot, D-460 |
| `retention.<data_type>_days` | D-318 per data type | duration_days | per type | global | no | `settings.manage` | Pemilik | One entry per type as slices add data | R5, D-318 |
| `retention.floor.{rapor, leger, graduation, buku_induk}` | D-318, never deleted automatically | enum(never_delete, years) | never_delete | global | yes | ownerOnly | — | Legal floor | R5 (P5-08), D-318 |
| `retention.floor.supervision_years` | D-318, supervision and PKKS at least 5 years | duration_years | 5 | global | yes | ownerOnly | — | Legal floor | R5 (P5-09), D-318 |

### Feature switches (R5)

| Key | Now | Type | Default | Levels | Lock | Who | Approval | Note | Task |
|---|---|---|---|---|---|---|---|---|---|
| `features.ai_multi_key_rotation` | not built | boolean | true | global | yes | ownerOnly | — | D-023: later keys need explicit consent; Google terms risk | R5 (P5-04) |
| `features.template.<template>` | not built (registry active flag, D-013) | boolean | true for rpm, bank_soal, lkpd; Game kelas by plan; tka_package by add-on | global, region, school | yes | `features.manage`; operator | Pemilik; principal | D-013, D-211, D-559 | R5 (P5-04…P5-06) |
| `features.kbc_sd` | product-concept.md:61, off for SD | boolean | false (SD), true (MI) | global, region, school | yes | `features.manage`; operator | Pemilik; principal | D-126, D-368 | R5 (P5-04) |
| `features.bank_soal_exam_mode` | content-engine.md:209, inactive | boolean | false | global | yes | `features.manage` | Pemilik | D-026 | R5 (P5-05) |
| `features.lkpd_pattern.<pattern>` | content-engine.md:167, nine Wave 1 patterns | boolean | Wave 1 on | global | no | `features.manage` | Pemilik | D-329, D-332 | R5 (P5-05) |
| `features.exam_answer_sheet_backup` | D-288 later | boolean | false | global | yes | `features.manage` | Pemilik | | R5 (P5-06) |
| `features.attendance_warning` | D-303, switchable by the school | boolean | true | global, school | no | `features.manage`; operator | Pemilik; — | D-215 H2 | R5 (P5-07) |
| `features.attendance_per_lesson` | D-029, D-522 | boolean | on for SMP/MTs, off for SD/MI | global, region, school | no | `features.manage`; operator | Pemilik; principal | | R5 (P5-07) |
| `features.chatbot_system_qa` | D-393 mode 1 | boolean | true | global, region, school | yes | `features.manage`; operator | Pemilik; — | | R5 chatbot |
| `features.chatbot_school` | D-394 | boolean | false | global, school | yes | `features.manage`; principal | Pemilik; — | Only with the parent agreement (F-023) | R5 chatbot |

## Ranges dropped

Business min–max ranges go (D-557, D-568, R3). Only structural types stay.

| Range | Now | Instead |
|---|---|---|
| Trial input 1–365 and trial days 1–3650 | app/accounts/settings.ts:12,15; app/validators/accounts.ts:94; app/validators/early_access.ts:137; app/accounts/trial.ts:171-175; app/early_access/beta.ts:19 | `duration_days` (≥ 1) |
| Trial extension cap 365 for `trials.manage` | inertia/components/trial_form.tsx:43; inertia/pages/console/school.tsx:213; users.tsx:91; settings.tsx:163-164 | none; `trial.extend_max_days` still caps `trials.extend` |
| Sign-in limits 60–20000 | app/validators/accounts.ts:117; `SIGN_IN_LIMITS` | `positive_count` |
| Early-access quota 0–100000 | app/early_access/settings.ts:33; app/validators/early_access.ts:122 | `count` |
| Chatbot keys max 10 | app/integrations/chatbot.ts:19 | `list` |
| Team keys per provider max 10 | app/integrations/ai_models.ts:170 | `list` |
| Models per purpose 1–5 | app/integrations/ai_models.ts:31; app/integrations/validators.ts:74; `ai_purpose_models` CHECK | `non_empty_list` |
| Gemini keys per teacher (planned) | D-023 (R5 P5-04) | `list`; risk covered by `features.ai_multi_key_rotation` |
| Timetable start 05:00–12:00, end by 18:00 | app/timetable/settings.ts:54-56 | start before end, within 24 h (rules.ts:70) |
| Lessons per day ≤ 12, breaks ≤ 3, break after lesson ≤ 11 | app/timetable/types.ts:29-30; app/timetable/validators.ts:40; inertia/pages/timetable/compose.tsx:240-241,316-317 | `positive_count` |
| JP per row 1–4 | app/timetable/types.ts:25-26; rules.ts:72; time.ts:35; inertia/pages/timetable/class.tsx:66,440-441 | `positive_count`; a generator row-merge rule, if needed, stays code |
| Break 5–60 min, opening row 5–120 min | inertia/pages/timetable/compose.tsx (input ranges) | `duration_minutes` |
| Help message at least 10 characters | app/help/catalog.ts:30 | not empty |
| Problem evidence links ≤ 10, credited names ≤ 10, good-practice authors ≤ 10 | app/problems/catalog.ts:87-88; good_practices_controller.ts:118; problems_controller.ts:417 | `list` |
| Saved views per table ≤ 20 | app/table_views/table_views.ts:21 | `list` |
| Price calculator teachers ≤ 200 | inertia/components/public_tools/price_quote.ts:31; pricing_calculator.tsx:465 | `positive_count` |

## Moved elsewhere

| Item | Now | Goes to | Why |
|---|---|---|---|
| Help categories (7) | app/help/catalog.ts:8-16 | Code list; labels via text overrides (RS-75) | R5, D-320 DB CHECK |
| Good-practice types (5) | app/problems/catalog.ts:72-78 | Code list; labels via text overrides (RS-75) | Same pattern as R5; D-439 |
| Lesson minutes (JP 35) | app/timetable/types.ts:24; time.ts:35; inertia/pages/timetable/class.tsx:66,78 | Profil Jenjang, per level and version | R11, D-250 |
| Homeroom JTM default (SD 2, MI 6) | app/curriculum/policy/level_profiles.ts:39 `homeroom_jtm_default`; product-concept.md:90 (R5 P5-09) | Profil Jenjang | R11, D-212 |
| Role powers | app/staff/powers.ts:111 `POWERS` | Power matrix `role_powers` (RS-74) | §13, D-314 |
| Role scopes | app/staff/roles.ts:42 `ROLE_SCOPES` | Power matrix scopes (RS-74) | §13, D-338 |
| Early-access unscoped roles | app/early_access/access.ts:27 | Role scopes (RS-74) | Same pattern as R12 |
| Announcement kinds by role | app/publishing/announcement_rules.ts:41-45 | Power matrix rows (RS-74) | R12 |
| Problem status transitions | app/problems/catalog.ts:42-50 | Power matrix rows (RS-74) | R12, D-439 |
| School layer editor and proposer roles | app/layers/access.ts:27-28 | Power matrix rows (RS-74) | Same pattern as R12; R1-07 |
| Unpaged console caps `.limit(300)`, `.limit(1000)` | console announcements, events and stories controllers; app/problems/controllers/problems_controller.ts:445 | Paging (RS-77) | R7 |
| Public events and stories cap 50 | app/publishing/controllers/public_controller.ts:173,209 | Paging with `lists.page_size` (RS-77) | R7 |
| "Segera hadir" add-on list | price_quote.ts:25 `['student_book']`; inertia/pages/public/pricing.tsx:184 | Derived from `site.shipped.*` | R20 |
| TKA result levels | content-engine.md:207; D-371 | Curriculum data, `curriculum.publish` with sign-off | R16, D-317 |

## Stays in code or env

| Item | File | Reason |
|---|---|---|
| `APP_KEY`, `DB_*`, `REDIS_*` passwords, `BACKUP_*`, `POSTGRES_PASSWORD`, `MONITOR_DB_PASSWORD`, `STAFF_OWNER_*`, `STAGING_DEMO_PASSWORD` | start/env.ts; config/encryption.ts; deploy/stack.env.example | Encryption and server secrets (D-431) |
| Queue concurrency, `QUEUE_WAIT_ALERT_MS`, `QUEUE_EXPORTS_WAIT_ALERT_MS`, `CPU_POOL_SIZE`, stalled intervals, shutdown grace, job keep | config/queue.ts:31-131; app/services/queue/settings.ts:22-36; app/services/cpu_pool/*; read by app/system_health/queues.ts:44 | Server tuning (R1-10, D-463, D-467, D-469) |
| AI queue lock durations | config/queue.ts:55-102 | Derived from `ai.purpose.*.timeout_seconds` plus a margin (R13) |
| `APP_DOMAIN`, `APP_SCHEME`, `TRUSTED_PROXIES`, `APP_ROLE`, `APP_ENV`, `PORT`, `HOST`, `TZ`, `LOG_LEVEL`, `SESSION_DRIVER`, `LIMITER_STORE`, `TRANSMIT_TRANSPORT`, paths, nginx and Compose vars | start/env.ts; deploy/stack.env.example | Deploy structure, read at boot |
| `MAPS_PUBLIC_BASE_URL`, `SENTRY_*` | config/maps.ts:17; config/error_reporting.ts:11-13 | Deploy endpoints; maps origin feeds the CSP |
| `AI_PROVIDER` and fake delay 1.2 s; `MAIL_MAILER` | config/ai.ts:8,82; config/mail.ts:20 | Test and development switches |
| Env-wins values (`EARLY_ACCESS`, `TURNSTILE_*`, `STORAGE_*`, `SMTP_*`, `MAIL_FROM_*`) | app/early_access/settings.ts:45; config/turnstile.ts; config/drive.ts; config/mail.ts | Env wins (D-431); panel shows them read-only |
| Session cookie names, `sameSite`, `httpOnly`, `secure`; CSP, CSRF, HSTS, nosniff | config/session.ts:12-32; config/app.ts:64-95; config/shield.ts; app/staff/staff_sessions.ts:11 | Security structure (sigrak-web) |
| scrypt cost; TOTP digits 6, period 30 s, window 1, issuer; token format 43 chars | config/hash.ts:35-66; app/staff/two_factor.ts:30-33,96; app/accounts/tokens.ts:8 | Technical, authenticator compatibility |
| Pemilik always has 2FA; high roles granted only by Pemilik; Pemilik excluded from `payments.record`; no self-approval; curriculum four-eyes | app/staff/roles.ts:62; app/staff/powers.ts:41; app/layers/proposals.ts:218,257,740,776; app/layers/access.ts:63; app/curriculum/console/review.ts | §13.3 safeguards (D-339, D-340, D-568) |
| Error scrubber, support-session hidden fields, storage purpose → disk, personal data never on R2, email masking, Markdown tags, honeypot, WhatsApp URL pattern | app/error_reporting/scrubber.ts:20-144; app/system_health/failed_jobs.ts:53,67; app/help/support_sessions.ts:192; app/services/storage/purposes.ts, settings.ts:108-144; app/publishing/markdown.ts:20,39; community_links.ts:59; public_tools_controller.ts:19; console_contact_messages_controller.ts:29-34 | Personal-data and web safeguards (UU PDP, D-484, F-006) |
| `privacy.small_count_views` (only the school's own view shows exact counts) | app/maps/small_counts.ts:19,35 | D-437 fixed rule |
| Staging never indexed; `<title>SIGRAK</title>`, `theme-color`, `lang="id"` | app/publishing/search_engines.ts:12; resources/views/inertia_layout.edge:9-32 | D-487, D-507 |
| Brand name "SIGRAK" (page title suffix, `og:site_name`, palette strip, email header) | inertia/lib/page_title.ts:6; inertia/components/command/palette_logic.ts:84; inertia/components/marketing/public_head.tsx:46; action_html.edge:28 | Brand constant (D-507, D-515); a rename is a release |
| Structural lists: help statuses, note kinds, early-access statuses, staff roles, abilities, activity subjects, layer enums, calendar kinds, effective-day rules, legal page keys, PJOK code | app/help/catalog.ts:20,24; applications_controller.ts:17; app/staff/roles.ts:16; abilities.ts; app/models/staff_activity_log.ts:11; app/layers/types.ts; app/calendar/types.ts, effective_days.ts; app/publishing/legal.ts:14-21; app/timetable/types.ts:83 | Checked in code (§13.1, D-456, D-259) |
| Grades 1–6, academic year ≤ 12 months, class copy naming | app/school_year/*.ts | D-241, D-245 |
| Routes, Indonesian slugs and query keys, 2FA paths | app/staff/two_factor_session.ts:14-15; inertia/components/command/shortcut_root.tsx:15-16; table_state.ts:189-198 | D-149 |
| Type validity: model name pattern, host and bucket regexes, port range, phone `+628…`, input masks (NIK 16, NISN 10, NPSN 8) | app/integrations/validators.ts; app/accounts/phone.ts:10; inertia/lib/input_mask.ts:66-77 | Identity and type rules |
| Text length caps: help message 2000, staff note 4000, email 254, name 150, secret 500, class name 20, problem, contact, publishing, layer and calendar fields; planned RPM wizard note 300 | app/help/catalog.ts:31-32; app/validators/*.ts; app/problems/catalog.ts:81-93; app/publishing/contact.ts:26-33; content-engine.md:69 | Protect database columns (R3) |
| Row counts: bell items per source 5, console recent 10/20, palette results per group 5, palette recent 8, calendar day cell 3, change notice 12, import problems 6, failed jobs per queue 25, notices 20 | app/accounts/notification_summary.ts:14; ai_models_controller.ts:18; ip_allowlist_controller.ts:17; app/palette/search_term.ts:11; recent_items.ts:19; inertia/pages/school/calendar.tsx:331,550; inertia/pages/admin/calendar.tsx:150; config/system_health.ts:32; app/layers/notices.ts:26 | R7 |
| View-state limits: sort 3, pinned 3, filters 20, view JSON 8192 bytes, palette term 2–80, `virtualizeAbove` 60 | app/table_views/view_state.ts:30-42; inertia/components/data_table/table_state.ts:16,49-62; app/palette/search_term.ts:7-8 | Sanitising and performance |
| Caches and probes: sign-in 30 s, regions 10 min, policy profile 10 min, layer resolution, robots, CORS, static, maps, Transmit ping, Turnstile 5 s, Sentry relay, Redis; heartbeat 15 s, readiness 2 s, services 500 ms, AI test 30 s; `last_active_at` 24 h; quota advisory lock | app/accounts/settings.ts:82; app/early_access/regions.ts:15; app/curriculum/policy/policy_profile_resolver.ts:65; config/*.ts; app/healthz/*; app/accounts/last_active.ts:13; app/early_access/provisioning.ts:76 | Technical |
| AI provider facts: key reset zone `America/Los_Angeles`, backoff 1 s/2 s, jitter 250 ms, Gemini error map, adapter list, AI test prompt | app/services/ai/key_selector.ts:12,39; config/ai.ts:54-55; gemini_provider.ts; app/integrations/store.ts:54; ai_models.ts:177,304-305 | Provider facts and technical probe |
| Timetable generator penalties, 40 attempts, 1500 rounds | app/timetable/draft_generator.ts:89,119-129 | Algorithm tuning |
| Design system: motion tokens, debounces, breakpoints, bottom nav 5 slots, badge `99+`, email colours | inertia/css/tokens.css:128-137; inertia/lib/motion.ts; inertia/lib/media.ts:8-9; inertia/lib/navigation.ts:132; resources/views/emails/action_html.edge | Design tokens (D-495); user control is `display.*` |
| Locale `id-ID`, month names, number formats | app/services/i18n/format.ts:9; inertia/lib/dates.ts:6-29 | D-471 |
| Weekday names `DAY_NAMES` | app/calendar/conflict_checker.ts:38 | Use `Intl` or lang weekday keys (RS-75); not a setting |
| One-off record note, fake provider sample, map demo data, hero globe, dev gallery | app/curriculum/console/owner_decision.ts:36; app/services/ai/fake_provider.ts:146; app/maps/demo_counts.ts; inertia/components/marketing/hero_globe.tsx; inertia/pages/dev/components.tsx | Records, tests and decoration |
| Turnstile script URL and `language: 'id'`; map zoom levels and boundary status values | inertia/components/turnstile_widget.tsx:15,58; inertia/components/maps/boundary_map.tsx:73-87,506 | Integration and rendering constants |
| Import and export headings | n/a | D-150, D-564 |
| R5 rules: wizard ≤ 4 steps; Bank Soal item rules; TKA scoring, token length 6; piket options 1/2/4 weeks; closed year read-only; approved revisions kept; toast and Kabar on every result; no parent chatbot; muatan lokal per region in layers | content-engine.md:68,155,204-208; D-030, D-297, D-318, D-153, D-285, D-443, D-018 | Design, template and product rules |

## Values the owner sets before launch

These ship with "no cap" (null) or the code value at build (R15).

| Key | Ships with | Note |
|---|---|---|
| `ai.quota.per_teacher_month` | null | Own Gemini keys (D-023) |
| `ai.quota.per_school_month` | null | |
| `ai.daily_limit_per_key` | 20 for gemini-helium, 20 for gemini-3.8-flash, 500 for gemini-3.5-flash-lite | Re-check the provider free tier (D-128, D-684) |
| `ai.document_long.meetings_per_step` | code value at build | |
| `chatbot.quota.per_plan` | null | D-393 |
| `chatbot.monthly_budget_cap` | null | ownerOnly; spend on the owner's keys |
| `chatbot.answer_max_tokens` | null (provider default) | |
| `chatbot.gemini.thinking_budget` | null (provider default) | |
| `prices.teacher`, `prices.teacher_with_school`, `prices.school` for SMP/MTs | null | D-524: SMP/MTs cost more |
| `prices.supervisor` | null | D-507 |
| `quiz_battle.defaults` | code value at build | |
| `assessment.fase_a_numeric_grades` | null (school chooses) | |
| `assessment.remedial_cap_score` | null | School level only |
| `exam.cards_per_page` | code value at build | |
| `print.duplex` | false | |

## New powers

| Power | Covers |
|---|---|
| `prices.manage` (new, R2) | `prices.*`, `plans.school.accounts_included`; today only `prices.view` exists |
| `system_health.manage` (new, R2) | `jobs.schedule.*`, `jobs.not_retryable_queues`, `system_health.*`; today only `system_health.view` exists |
| `features.manage` (§13.2) | `features.*`, `site.shipped.*`, `site.links.*`, `plans.feature_tier.*` |
| `texts.manage` (§13.2) | `terms.*`, `texts.*` |
| `message_templates.manage` (§13.2) | `templates.message.*` |
| `document_templates.manage` (§13.2) | `print.*` (global), `letterhead.rules`, `berkas.default_profile`, `exam.cards_per_page`, `templates.document.*` |
| `access.manage` (§13.2) | `staff.scope_fields`, the power matrix rows of "Moved elsewhere" |
| `settings.manage` (existing) | All other global and region rows not named above |

## Open questions for the owner

- Time zone: should a school (or a person) in WITA or WIT get its own zone? Today one global `locale.timezone` (R8).
- AI quota: does SIGRAK need `ai.quota.*` at all while teachers use their own keys (D-023)? If not, drop both rows.
- Chatbot: values for the quota per plan, the monthly budget cap, the answer token limit and the thinking budget.
- Prices: SMP/MTs prices (D-524) and the Sigrak Pengawas price (D-507).
- `lists.page_size`: one default of 50 replaces 20, 25, 100 and 200 in some lists. Is 50 right?
- `timetable.weekdays` and `calendar.default_school_days_per_week` describe the same week. Merge them into one setting?
- Brand name: kept in code (D-515). Confirm that a rename stays a release.

## Totals

Inventory rows: schools_users 43, content_curriculum 21, business 19, settings 28, system 42, feature switches 4; total 157. Planned R5 rows: schools_users 1, content_curriculum 34, business 6, settings 6, system 16, feature switches 10; total 73, plus 41 attendance rows in `attendance-design.md` §12. A row with a `<placeholder>` or `{a,b}` key stands for several entries.
