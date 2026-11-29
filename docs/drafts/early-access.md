# Early access (RS-32, D-498)

Design of the beta sign-up on production: who applies, how Tim SIGRAK decides, invitations, the quota and the free month. Short on purpose; the code comments carry the detail.

## 1. Fit with what exists

| Existing piece | How early access uses it |
|---|---|
| `/daftar` self sign-up (D-459, `app/accounts/sign_up.ts`) | Unchanged while early access is **off**. While **on**, the same path shows the beta application instead, so the "Coba gratis" links on sigrak.com and in mails keep working and nothing has to move when early access ends. |
| Flexible trial (`app/accounts/trial.ts`, D-459, D-469) | The trial now starts at the later of `users.trial_started_at` and the end of any beta period that covers the person (their own, or an active school's). Lengths, school extensions and the default stay as they are. |
| Trial extension powers (`trials.manage`, `trials.extend` + the D-481 limit) | Reused as-is for "Tambah hari akses awal" (same check, `authorizeTrialChange` with mode `extend`). |
| School invitations (`/undangan/:token`, D-182) | Untouched. An approved school's operator invites teachers the normal way; those teachers share the school's beta period. |
| Password reset tokens (D-183) | The approval mail's "Atur kata sandi" link is a reset token valid for 7 days (it also confirms the email). |
| `app_settings` + `staff_activity_logs` (D-481, D-482) | Three new settings, each change logged like the trial settings. |
| Per-IP flood brakes (`app/accounts/throttles.ts`, D-479) | Same pattern for the application, NPSN lookup and invitation forms, plus a per-email limit. |
| School directory (`school_directory_entries`, D-169) | NPSN lookup fills the school's name, level, kabupaten/kota and kecamatan. |

## 2. Mode switch

`early_access.enabled` in `app_settings` (boolean), changed on Konsol › Pengaturan (`settings.manage`, logged). When no row exists, the env `EARLY_ACCESS` (`on`/`off`) decides; when that is empty too, early access is **on in production** and **off elsewhere** (D-498). Tests turn it on per test by writing the setting.

## 3. Data model

`early_access_applications` (Tim SIGRAK's own table, no `school_id`, no RLS, like `ip_allowlist_entries`):

| Column | Notes |
|---|---|
| `public_id` | UUIDv7 for URLs |
| `kind` | `school` \| `teacher` |
| `status` | `pending` \| `approved` \| `declined` |
| `applicant_name`, `email` | nullable only after anonymising (§7) |
| `school_name`, `npsn`, `level` | school: required (NPSN 8 digits); teacher: optional "tempat mengajar" name only |
| `region_id`, `district_id` | kabupaten/kota (required, for Penjualan scope) and kecamatan (from the directory) |
| `from_directory` | the NPSN matched the directory |
| `message` | optional, ≤ 500 characters ("Apa yang ingin dicoba?") |
| `decided_by_staff_id`, `decided_at`, `decline_reason` | reason optional, ≤ 500 |
| `created_school_id`, `user_id` | what the approval created or linked (not `school_id`: the rows are not school-owned, so no RLS) |
| `anonymised_at` | set by the retention job |

One pending application per email and kind (partial unique index). After a decline the same email may apply again (a new row).

`early_access_invitations` (also Tim SIGRAK's own): `public_id`, `kind`, `note` (≤ 300), `token_hash` (only the hash, like other links), `expires_at` (14 days), `created_by_staff_id`, `revoked_at`/`revoked_by_staff_id`, `accepted_at`, `created_school_id`, `user_id`.

Beta period: `schools.beta_started_at`/`beta_ends_at` (school applicants and school invitations) and `users.beta_started_at`/`beta_ends_at` (individual teachers only). A teacher who joins a beta school shares the school's period through the membership, like the school trial extension.

`staff_activity_logs.subject_type` gains `beta_application` and `beta_invitation`.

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
- **Apply (teacher):** name, email, kabupaten/kota where they teach, optional school name and message, consent. An email that already has an account is told to sign in (same rule as the old sign-up).
- **Approve:** inside the quota only (§5). School: creates the school (directory data when matched, `region_source` `npsn_directory` or `staff_manual`), the operator account (or links the existing account with that email) and the operator membership, in one transaction. Teacher: creates the account (or uses the existing one). New accounts get a random password and a 7-day "Atur kata sandi" link; existing accounts get a "Masuk" button.
- **Decline:** optional reason, mailed as written; the mail says they may apply again later.
- **Invitation:** Admin or Penjualan make a link (kind, optional note), shown once to copy. Opening it shows the school or teacher form with a password, so the invitee is in at once; it then sends the D-469 confirmation mail. Single use, 14 days, revocable.

## 5. Quota

`early_access.school_quota` (default 20) and `early_access.teacher_quota` (default 100), console settings, logged. Used = schools/users with a beta period. When full: "Setujui" is blocked with a message naming the quota; applicants still apply and wait (their result page says the places are full for now). **Invitations bypass the quota**: they are a deliberate choice by staff; the create form and list warn when the quota is already full, and the acceptance still counts in "used".

## 6. Console

- **Akses awal** (`/akses-awal`, menu group Sekolah): tabs Menunggu / Disetujui / Ditolak, filter by kind and search by name, email, school or NPSN; quota usage at the top. Detail page with the data, approve, and decline with a reason in a dialog.
- **Undangan akses awal** (`/akses-awal/undangan`): create form, list with state (open, used, revoked, expired), revoke with confirmation.
- **Pengaturan**: early access on/off and the two quotas.
- **Sekolah** detail and **Pengguna**: beta period with "Tambah hari akses awal".

Abilities (new, group `schools`): `early_access.view`, `early_access.decide`, `early_access.invite`. Owner and Admin: all, everywhere. Penjualan and Koordinator wilayah: all three, limited to their **region** scope: they see and decide applications whose kabupaten/kota (or its province, or the kecamatan) is in their regions. Staff whose scope is **only a school list** see no applications and decide none (applicants are not schools yet, and D-486 keeps area work for staff responsible for an area); they also cannot make invitations. Invitations are not tied to a region.

## 7. Privacy (UU PDP)

- Stored: applicant name, email, school name/NPSN/level, region, optional message, decision and reason. No phone, no password (the account's password is set only after approval or on the invitation form, and only as a hash on the user).
- Purpose: deciding the beta place and contacting the applicant; the form names this and links the privacy policy; a consent tick is required.
- Retention (`early-access:prune`, daily on the `default` queue): declined applications are anonymised 90 days after the decision (name, email, school name, NPSN, message and reason cleared; kind, region, dates and status kept for counts); approved ones after 365 days (the account holds the data). Pending applications are never auto-deleted while they wait; Tim SIGRAK decides them.
- Logs: activity rows carry ids and kinds only, never names or emails. Application logs show "Sistem" as the actor.
- Lists show the email in full only to staff who may decide (they need it to contact the applicant).

## 8. Abuse protection

- Turnstile on the application and invitation forms (`TURNSTILE_ENABLED`, `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`, Fondasi settings.md); verified server-side for every submit (success and hostname); fails closed when Cloudflare cannot be reached. Off when not enabled (development and tests unless a test turns it on with a fake verifier).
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

## 10. Emails (plain Indonesian)

Received, approved (setup link or sign-in), declined (optional reason, may apply again). Invitation acceptance sends the normal D-469 confirmation mail.
