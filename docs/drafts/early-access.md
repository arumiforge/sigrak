# Early access (RS-32, D-498, D-502)

Design of the beta sign-up on production: who applies, how Tim SIGRAK decides, invitations, the quota and the free month, plus the D-502 refinements (quota vs invitations, regional invitations, teachers name their school, Turnstile in the console and on sign-in, WhatsApp and community links, retention) and the D-504 answers (Turnstile on every instant sign-up, community links by Admin and Koordinator wilayah, WhatsApp on invitations, the home school keeps its region). Short on purpose; the code comments carry the detail.

## 1. Fit with what exists

| Existing piece | How early access uses it |
|---|---|
| `/daftar` self sign-up (D-459, `app/accounts/sign_up.ts`) | Unchanged while early access is **off**. While **on**, the same path shows the beta application instead, so the "Coba gratis" links on sigrak.com and in mails keep working and nothing has to move when early access ends. |
| Flexible trial (`app/accounts/trial.ts`, D-459, D-469) | The trial now starts at the later of `users.trial_started_at` and the end of any beta period that covers the person (their own, or an active school's). Lengths, school extensions and the default stay as they are. |
| Trial extension powers (`trials.manage`, `trials.extend` + the D-481 limit) | Reused as-is for "Tambah hari akses awal" (same check, `authorizeTrialChange` with mode `extend`). |
| School invitations (`/undangan/:token`, D-182) | Untouched. An approved school's operator invites teachers the normal way; those teachers share the school's beta period. |
| Password reset tokens (D-183) | The approval mail's "Atur kata sandi" link is a reset token valid for 7 days (it also confirms the email). |
| `setting_values` + `staff_activity_logs` (D-481, D-482, RS-73) | Four settings (switch, two quotas, invitations vs quota), each change logged like the trial settings. |
| `integration_settings` (D-431, F-005) | Turnstile switch, site key and secret key (encrypted with the app key) since D-502; env wins when set. |
| Kabar targeting (R2-05) | Community links reuse the school role list and the "places of a user" matching (memberships, pengawas assignments). |
| Per-IP flood brakes (`app/accounts/throttles.ts`, D-479) | Same pattern for the application, NPSN lookup and invitation forms, plus a per-email limit. |
| School directory (`school_directory_entries`, D-169) | NPSN lookup fills the school's name, level, kabupaten/kota and kecamatan, for school and (D-502) teacher applications and invitations. |
| Staff scopes (`app/staff/access.ts`) | Invitation regions use the same levels (province, kabupaten/kota, kecamatan). Users in an area now include individual teachers whose home school lies there (D-502). |

## 2. Mode switch

`features.early_access` in `setting_values` (boolean, global level), changed on Konsol › Pengaturan (`settings.manage`, logged). The env `EARLY_ACCESS` (`on`/`off`) wins when set; the console then shows the switch read-only. When neither is set, early access is **on in production** and **off elsewhere** (D-498). Tests turn it on per test by writing the setting.

## 3. Data model

`early_access_applications` (Tim SIGRAK's own table, no `school_id`, no RLS, like `ip_allowlist_entries`):

| Column | Notes |
|---|---|
| `public_id` | UUIDv7 for URLs |
| `kind` | `school` \| `teacher` |
| `status` | `pending` \| `approved` \| `declined` |
| `applicant_name`, `email` | nullable only after anonymising (§7) |
| `whatsapp` | `+628…` (D-502); null only on rows from before D-502 and after anonymising |
| `school_name`, `npsn`, `level` | both kinds since D-502: the school applying, or the school the teacher teaches at (NPSN 8 digits) |
| `region_id`, `district_id` | kabupaten/kota and kecamatan of that school (directory, or the typed kabupaten/kota); drives the Penjualan scope for both kinds |
| `from_directory` | the NPSN matched the directory |
| `message` | optional, ≤ 500 characters ("Apa yang ingin dicoba?") |
| `decided_by_staff_id`, `decided_at`, `decline_reason` | reason optional, ≤ 500 |
| `created_school_id`, `user_id` | what the approval created or linked (not `school_id`: the rows are not school-owned, so no RLS) |
| `anonymised_at` | set by the retention job |

One pending application per email and kind (partial unique index). After a decline the same email may apply again (a new row).

`early_access_invitations` (also Tim SIGRAK's own): `public_id`, `kind`, `note` (≤ 300), `region_id` (D-502: province, kabupaten/kota or kecamatan; null = every region), `token_hash` (only the hash, like other links), `expires_at` (14 days), `created_by_staff_id`, `revoked_at`/`revoked_by_staff_id`, `accepted_at`, `created_school_id`, `user_id`, `whatsapp` (D-504: `+628…`; optional from staff when making the link, replaced by the invitee's own number on use).

Beta period: `schools.beta_started_at`/`beta_ends_at` (school applicants and school invitations) and `users.beta_started_at`/`beta_ends_at` (individual teachers only). A teacher who joins a beta school shares the school's period through the membership, like the school trial extension.

`teacher_home_schools` (D-502): one row per individual teacher: `user_id` (unique), `npsn`, `school_name`, `level`, `region_id`, `district_id`, `from_directory`, `source` (`early_access_application` | `early_access_invitation`). Written on approval of a teacher application and on a teacher invitation. It gives the teacher an area (Penjualan, community links). No `school_id` column (the RLS coverage test treats one as school-owned). **B-01 (unclaimed workspaces, D-500)** builds on it later: teachers with the same NPSN join that school's unclaimed workspace, and B-01 adds its own link column. Not built here.

`community_links` (D-502): `label` (≤ 100), `url` (https only), `audience_roles` (text[]: `principal`, `operator`, `teacher`, `supervisor`; empty = every role), `region_id` (null = every region), `sort_order`, `active`, `updated_by_staff_id`.

`users.last_active_at` (D-502): when the person last used the app (touched on signed-in app pages at most once a day), for retention (§7).

`staff_activity_logs.subject_type` gains `beta_application`, `beta_invitation` and (D-502) `community_link`.

## 4. Flows and states

```
apply ──► pending ──approve──► approved   (account made, free month starts, mail with setup link)
             │
             └──decline──► declined       (plain mail, optional reason; may apply again)

invitation: open ──accept──► accepted     (account made at once, free month starts)
              ├──revoke──► revoked
              └──(14 days)─► expired
```

- **Apply (school):** NPSN first (lookup shows the directory's name; an NPSN SIGRAK already serves is refused with a plain message), then school name, level (SD/MI) and kabupaten/kota when the directory does not know the NPSN; then the operator's name and email, an optional message and the privacy consent. Result page `/daftar/terkirim`; mail "Lamaran akses awal sudah kami terima".
- **Apply (teacher, D-502):** the school they teach at by NPSN (the same lookup component as the school; an unknown NPSN asks for name, level and kabupaten/kota; the region always comes from the school, the free kabupaten field is gone), name, email, WhatsApp, optional message, consent. A school SIGRAK already serves is fine here (the page says the operator can also invite them). An email that already has an account is told to sign in (same rule as the old sign-up).
- **WhatsApp (both kinds, D-502):** required; accepted as `08…`, `628…`, `+628…` with spaces or hyphens; stored `+628…` (10–13 digits written with the leading 0). The consent text names it.
- **Approve:** inside the quota only (§5). School: creates the school (directory data when matched, `region_source` `npsn_directory` or `staff_manual`), the operator account (or links the existing account with that email) and the operator membership, in one transaction. Teacher: creates the account (or uses the existing one). New accounts get a random password and a 7-day "Atur kata sandi" link; existing accounts get a "Masuk" button.
- **Decline:** optional reason, mailed as written; the mail says they may apply again later.
- **Approve (teacher):** also keeps the named school as the teacher's home school.
- **Home school after joining a school (D-504):** the home school keeps its original region. Joining a school (operator invitation, D-459) adds a membership and never changes `teacher_home_schools`, so Penjualan of the home-school region keep reaching the teacher, besides Penjualan of the new school's region.
- **Invitation:** Admin or Penjualan make a link (kind, region, optional note), shown once to copy. Opening it shows the school part (school links: the school; teacher links since D-502: the school they teach at) and the account with a password, so the invitee is in at once; it then sends the D-469 confirmation mail. Single use, 14 days, revocable.
- **WhatsApp on invitations (D-504):** the console form has an optional "Nomor WhatsApp penerima" (same validation and normalisation as the application; the list shows it masked); the invitation form asks for the invitee's own WhatsApp number (required, same field and rule as the application) and the consent text names it. The invitee's number replaces the one staff noted. Never logged. School invitations from operators and from the console Sekolah page (D-182, D-459) are not early access and do not ask for it.
- **Regional invitations (D-502):** Owner and Admin may leave the region empty (every region) or pick one; Penjualan and Koordinator wilayah must pick a region inside their scope (the region or an ancestor is in the scope) and see and revoke only links inside it. On use, the school (the NPSN's directory region, or the typed kabupaten/kota) must lie inside the link's region, else "Sekolah ini berada di luar wilayah undangan…". The console list shows "Berlaku di …" / "Berlaku di semua wilayah"; the invitation page names the region.

## 5. Quota

`early_access.school_quota` (default 20) and `early_access.teacher_quota` (default 100), console settings, logged. Used = schools/users with a beta period. When full: "Setujui" is blocked with a message naming the quota; applicants still apply and wait (their result page says the places are full for now). 

**Invitations and the quota (D-502):** `early_access.invitations_bypass_quota` (boolean, default **false**, logged, Konsol › Pengaturan). Off: a link of a full kind is not made ("Kuota sekolah sudah penuh (x dari y), jadi undangan sekolah belum bisa dibuat…"), and using a link is refused while its kind is full (the link stays open and works again once there is room). On: the RS-32 behaviour; invitations pass the quota and the form only warns. Accepted invitations always count in "used".

## 6. Console

- **Akses awal** (`/akses-awal`, menu group Sekolah): tabs Menunggu / Disetujui / Ditolak, filter by kind and search by name, email, school or NPSN; quota usage at the top; WhatsApp masked (`0812-****-7890`). Detail page with the data (WhatsApp in full with "Hubungi lewat WhatsApp" for staff who may decide it), approve, and decline with a reason in a dialog.
- **Undangan akses awal** (`/akses-awal/undangan`): create form (kind, region picker, optional WhatsApp number, note), list with region and state (open, used, revoked, expired), revoke with confirmation.
- **Pengaturan**: early access on/off, invitations vs quota, the two quotas. **Pengaturan › Integrasi**: Turnstile. **Pengaturan › Tautan komunitas** (`/pengaturan/tautan-komunitas`): community links.
- **Sekolah** detail and **Pengguna**: beta period with "Tambah hari akses awal".

Abilities (new, group `schools`): `early_access.view`, `early_access.decide`, `early_access.invite`. Owner and Admin: all, everywhere. Penjualan and Koordinator wilayah: all three, limited to their **region** scope: they see and decide applications whose kabupaten/kota (or its province, or the kecamatan) is in their regions. Staff whose scope is **only a school list** see no applications and decide none (applicants are not schools yet, and D-486 keeps area work for staff responsible for an area); they also cannot make invitations. Invitations are tied to a region (D-502, §4); `early_access.invite` staff see the links inside their scope.

**Individual teachers in an area (D-502):** `withinScopeForUser` and the Pengguna search count a teacher whose home school (`teacher_home_schools`) lies in the area, besides active memberships. So Penjualan of that region find the teacher and extend the free month ("Tambah hari akses awal") and the trial, both within the D-481 limit. A scope that names only schools never matches a home school.

**Community links (D-502, D-504):** new ability `community_links.manage` (Owner, Admin, Koordinator wilayah; the page left `settings.view`/`settings.manage`). Owner and Admin manage every link (the main channel, links valid everywhere, every region). A Koordinator wilayah manages only WhatsApp group links (`https://chat.whatsapp.com/…`) limited to a region inside their scope (the region or one below it, never "every region"): the list shows only those, the region picker offers only those, links outside are "not found" (404) for change and removal, and a link cannot be moved out of the scope. A Koordinator wilayah whose scope is only a school list gets 403. The menu item "Tautan komunitas" sits under Sistem. Each change is logged (`community_link.create` / `.update` / `.delete`). Shown in the app on Akun as "Komunitas SIGRAK" to signed-in school users only, when a place matches the link's roles and region: an active membership (role; school kecamatan, kabupaten/kota or province), an approved pengawas assignment (role `supervisor`), or, for a teacher without a school, their home school (role `teacher`). Never on public pages; applicants still waiting have no account. Only https URLs (WhatsApp channels `https://whatsapp.com/channel/…`, groups `https://chat.whatsapp.com/…`, any other https page).

## 7. Privacy (UU PDP)

- Stored: applicant name, email, WhatsApp number (D-502), school name/NPSN/level, region, optional message, decision and reason. No password (the account's password is set only after approval or on the invitation form, and only as a hash on the user).
- Purpose: deciding the beta place and contacting the applicant; the form names this (WhatsApp included) and links the privacy policy; a consent tick is required.
- Retention (D-502; job `early-access-prune`, daily on the `default` queue at 01.20 WIB):
  - **Declined:** the application row is **deleted** 90 days after the decision.
  - **Approved (customers):** kept until **5 years after the account stops being active**; then the personal columns (name, email, WhatsApp, school name, NPSN, message, reason) are cleared, and kind, region, dates and status stay for counts. "Stops being active" = the latest of `users.last_active_at` (last use of the app, touched at most once a day), the account's creation and the end of the free beta month (its own or the approved school's). Paid plans do not exist yet; when they do, the end of the last paid period joins this list. An approval whose account was deleted counts from the decision.
  - **Pending:** never auto-deleted while they wait; Tim SIGRAK decides them.
  - **Invitations (D-504):** the WhatsApp number and the staff note of a link never used are cleared 90 days after it was revoked or expired; those of a used link follow the approved rule (5 years after the account stops being active). Open links keep them.
  - The privacy-policy draft (`docs/drafts/marketing-site/legal/kebijakan-privasi.md`) lists the application data, the WhatsApp number, community links and these periods.
- Logs: activity rows carry ids and kinds only, never names, emails or numbers. Application logs show "Sistem" as the actor.
- Lists show the email in full only to staff who may decide (they need it to contact the applicant) and the WhatsApp number masked; the detail page shows the number in full only to staff who may decide that application.

## 8. Abuse protection

- Turnstile (D-502) on the application and invitation forms and on the sign-in pages of `app.` and `admin.` (`/masuk`), and (D-504) on every instant sign-up: `/daftar` while early access is off, and the school invitation link `/undangan/:token` when it makes an account or signs one in (not when a signed-in user joins); same setting, same server-side check, same messages; not on `ujian.` (pupils sign in together in class with exam cards; their own limits apply). Verified server-side for every submit (success and the hostname of the area); fails closed when Cloudflare cannot be reached. On sign-in the check runs before the password, so a failed check never counts as a wrong password.
- Where the settings come from (decided here): Fondasi settings precedence. When any of `TURNSTILE_ENABLED`, `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` is set in env, env decides and Konsol › Integrasi shows the values read-only ("Diatur oleh server", the secret as its last four). Otherwise the console holds the switch and both keys (`integration_settings` key `turnstile`, encrypted whole with the app key; changes logged by field name, never the secret). Neither: off. Turnstile runs only when switched on and both keys are set. Development and tests: off unless a test turns it on (fake verifier).
- CSP always allows `https://challenges.cloudflare.com` for scripts and frames, because the console switch changes without a restart while the policy is read at boot.
- Per-IP flood brakes (D-479): the application shares `/daftar`'s brake (120/min, as the sign-up), NPSN lookup 120/min, invitation form 120/min.
- Per email: 3 applications per hour; a repeat while one is pending shows the same result page and sends nothing.
- Answers do not reveal whether an email applied before.

## 9. Activity log

| Action | Subject | Actor |
|---|---|---|
| `early_access.apply` | application | system |
| `early_access.approve` / `early_access.decline` | application | staff |
| `early_access.invite` / `early_access.revoke` | invitation | staff |
| `early_access.accept` | invitation | system |
| `early_access.extend` | school / user | staff |
| `setting.updated` (`early_access.*`) | setting | staff |
| `integration.updated` / `integration.cleared` (`turnstile`) | integration | staff |
| `community_link.create` / `.update` / `.delete` | community_link | staff |

## 10. Emails (plain Indonesian)

Received, approved (setup link or sign-in), declined (optional reason, may apply again). Invitation acceptance sends the normal D-469 confirmation mail.
