# RS-92 — School roles and accounts

- **Phase:** R (Spensada series, after RS-90)
- **Status:** in-progress (part a in #224, part b1 in #231; part b2 in its PR)
- **Tier:** high (D-542): sign-in, passwords, sessions, invitations and role powers
- **Owner:** pw/brave-einstein-64h4xe (part b2)
- **Agents and skills:** orchestrator (main session); `Explore` for the code survey; `architect` (part b: school-role power matrix), `database` (migrations: username, must-change flag, invitation channel; part b: roles), `backend` (sign-in, invitations, first-sign-in password change, settings, Profil Jenjang roles and power defaults, Japa tests), `frontend` (sign-in, invitation, set-password and account-creation screens, Indonesian copy); `qa` and `security` reviews as separate agents; skills `sigrak-session`, `sigrak-interview`, `sigrak-web` (sign-in, passwords, rate limits), `sigrak-ui`, `sigrak-feedback`, `bahasa-indonesia-plain`, `sigrak-review`
- **Approver:** owner (product and security; the developer of the area for the code, D-541)
- **Approving PR:** part a #224; part b1 #231; part b2 its own PR
- **Depends on:** RS-90 (D-615…D-617, `docs/drafts/attendance-design.md` §11.1), RS-73…RS-77 (registry, power matrix), RS-45 (Profil Jenjang)
- **Can run in parallel with:** RS-91 (pupils: owns `registry/students.ts`, students routes and lang), RS-46 part d, RS-130
- **Context budget:** part b2 about 170K in the main session: start, decisions and claim 80K, step 1 (resets and retention) 25K, step 2 (editable matrix) 35K, reviews and handoff 30K. Reading `changes.ts`, building and checks go to the role agents. Above 200K: finish and review step 1, hand step 2 to a new session.

## Goal

School staff accounts as D-610…D-612 decide: Guru piket and Wakil kepala are school roles from the Profil Jenjang with the pack's default powers (attendance design §11.1), every school role can sign in with a username, the operator creates an account by email invitation, WhatsApp invitation link or username with an initial password (allowed ways set per school), an initial password is changed at the first sign-in, and school sessions and passwords follow the D-612 defaults.

## Read first

- `docs/agent/CONTEXT.md`
- `docs/agent/decisions/product.md`: D-610, D-611, D-612, D-182, D-183, D-570, D-678, D-559, D-479
- `docs/drafts/attendance-design.md` §11.1 (powers by role)
- `docs/drafts/settings-inventory.md` ("Accounts" and "Sessions" rows)
- `.claude/skills/sigrak-web/` (passwords, rate limits, sessions)

## Parts

The code survey found no school-role power matrix (the RS-74 matrix covers staff roles only), no `username` column, a required `email`, and sessions with an idle limit only. The task is split (D-556):

- **Part a (this session): accounts and sign-in.** Username sign-in, the three ways to create an account with the allowed-ways setting, the initial password changed at the first sign-in, operator and console password resets, session defaults (8 h idle, 7 days at most) and password rules (minimum 8, common-password check, no letter-and-digit rule for school accounts).
- **Part b: school roles** (design `docs/drafts/school-role-powers.md`, decisions D-690, D-691). Split again (D-556):
  - **b1 (#231):** `guru_piket`, `wakil_kepala`, `guru_bk` as membership rows with the database trigger and `school_role_events`; availability switches with the per-level profile default; the code catalogue with §11.1 defaults and `schoolCan`/`requirePower`; the operator and console give and remove roles (no self-grant); the principal's "Perubahan peran" list on Persetujuan; the Guru BK reset event; a read-only matrix page; `docs/final/data-model.md` rows.
  - **b2 (this PR), in two steps:**
    1. *Resets and retention* (D-693): `school_role_events` stores a reset without an added role; operator resets of every account and console resets of a Guru BK are listed on Persetujuan and Log pengaturan; rows are deleted after 30 days.
    2. *Editable matrix* (D-690): `school_role_powers`, the change-flow subject `school_role_power` (operator proposes, principal approves), stored cells in `schoolCan`, editable `/peran-sekolah`; `all_any_date` dropped from `attendance.board_names`.

## Part a plan (developer's choices, D-541)

- **Data (`database`):** `users.email` nullable, unique `lower(email)` where present; `users.username` nullable, unique `lower(username)`, format `^[a-z][a-z0-9._-]{2,29}$` (no `@`, so the sign-in field tells email from username); a CHECK that email or username is present; `users.password_change_required` boolean default false; `users.signed_in_at` not needed (the absolute limit lives in the session). `invitations`: `channel` ∈ {`email`, `whatsapp`} default `email`, `email` nullable, `whatsapp` (normalised, `app/accounts/phone.ts`) nullable, CHECK that the channel's address is present, open-row uniqueness per (school, channel address, role); the number is cleared when the invitation is accepted or cancelled (UU PDP, `sigrak-web`). Forward-only migrations (D-085).
- **Sign-in:** one field "Email atau nama pengguna"; `@` means email lookup, otherwise username lookup, both case-insensitive; throttle per identifier and IP as now (`limits.sign_in_failures`). The same neutral error for unknown account and wrong password.
- **First sign-in:** while `password_change_required` is set, every app route except sign-out and the change page redirects to the change page (`/akun/kata-sandi-awal`); saving a new password (not equal to the initial one) clears the flag and ends the account's other sessions (as D-678).
- **Creating accounts (operator, Guru page; console, school page):** the three ways, each offered only when the school's `accounts.creation_methods` allows it. Username way: name, username (suggested by an endpoint, availability checked), optional email; the app generates the initial password (about 10 characters from an unambiguous alphabet), returned once in a flash to the creating page, never logged or stored in plain text; membership active at once; an optional email gets the existing confirmation mail. WhatsApp way: name and number; an invitation row with channel `whatsapp`; the page shows a `wa.me` link with a prefilled Indonesian message and a "Salin tautan" fallback; resend makes a new token. Accepting a WhatsApp invitation: the person picks a username (suggested) and a password.
- **Resets:** the operator resets the password of an account whose every active membership is in this school and holds no principal or operator role; the result is a new initial password (shown once) or a new WhatsApp set-password link; all sessions of that account end; logged. Other accounts (principal, operator, several schools) are reset by Tim SIGRAK from the console with the same two results. Email reset mails go only to verified emails, with the same answer either way (D-183).
- **Settings (`registry/schools_users.ts`):** `accounts.creation_methods` (list of `email_invitation`, `whatsapp_link`, `username_password`; default all three; global and school; operator); `security.session_minutes.app` default 480 (D-612); new `security.session_max_days.app` default 7 (absolute, Pemilik-only, enforced from the sign-in time stored in the session); `security.password.require_letter_and_digit` applies to staff only (school accounts have no composition rule, D-612); new `security.password.block_common` default true (Pemilik-only) with a bundled list of common passwords including Indonesian ones (licence noted in the file header).
- **Ending other sessions:** each session keeps a stamp of the password it signed in with (`app/accounts/user_sessions.ts`), so any password change (first sign-in, Akun, reset link, operator reset) ends the account's other sessions without a schema change; sessions from before this change take the stamp on their next request.
- **Email reset mails** go to a verified email, or to an account without a username (self-sign-up teachers confirm their email through the reset link, D-469).
- **Common passwords:** SecLists 10k list (MIT) plus Indonesian entries in `app/accounts/data/common_passwords.txt`.
- **Rate limits:** username suggestion and availability per account; account creation and resets per account; WhatsApp acceptance under the invitation throttle.

## File ownership

RS-92 owns `app/configuration/registry/schools_users.ts`, `start/routes/auth.ts`, `resources/lang/id/auth.json`, `resources/lang/id/accounts.json`, `docs/data/profiles/*.json`; in `docs/final/data-model.md` only the roles and accounts rows. It never touches `registry/students.ts`, students routes or students lang (RS-91). Shared one-line edits (`start/routes.ts`, registry imports, `nav.json`) are allowed; main is merged into the branch before the merge.

## Output

- Migrations, models, services, controllers, validators, routes, pages and lang for the items in *Goal*
- `docs/data/profiles/*.json` (roles Guru piket and Wakil kepala), power-matrix defaults
- Registry entries in `app/configuration/registry/schools_users.ts`
- Japa tests
- `docs/final/data-model.md` (roles and accounts rows), decisions in `docs/agent/decisions/product.md`

## Done when

- [x] Owner choices settled (interview below), decisions recorded
- [ ] Guru piket and Wakil kepala seeded with the §11.1 defaults, editable in the power matrix (part b)
- [x] Username sign-in for every school role, failures throttled per account and IP
- [x] WhatsApp invitation link and username-with-initial-password account creation; allowed ways per school
- [x] Initial password changed at the first sign-in; nothing else reachable before
- [x] Session defaults 8 h idle and 7 days at most; password minimum 8 and common-password check
- [x] Tests, lint, typecheck and build green; screenshots at 360 and 1280 px
- [x] `qa` and `security` reviews in the PR body

## Interview answers

| Round | Question | Answer | Decision |
|---|---|---|---|
| R1 | How does an account without an email recover a forgotten password? | Through the operator, or Tim SIGRAK when the school has no operator account | D-688, D-183 |
| R1 | May a username or WhatsApp account have an email? | Yes, optional | D-688 |
| R1 | Username rule on the one sign-in page | Unique across SIGRAK, the app suggests one | D-688 |
| R1 | Who sets the initial password? | The app makes it, shown once to the operator | D-688 |
| R2 | Who picks the username with a WhatsApp link? | The person, when opening the link (suggested, editable) | D-688 |
| R2 | Does the console use the three ways too? | Yes, and the school's allowed-ways setting applies | D-688 |
| R2 | Guru piket: fixed role or daily duty schedule? | Fixed role; a duty schedule may come later | D-682 |
| R2 | Who gives Guru piket, Wakil kepala and Guru BK? | The operator; logged, the principal is notified | D-682, D-182 |
| R3 | How long is an unused WhatsApp invitation's number kept? | Deleted 7 days after it expires; Pemilik-only setting | D-688 |
| R3 | Reset scope wider than R1 (operator any eligible teacher, console any school account)? | Keep it wide, and send a notice to the confirmed email on every reset | D-688, D-183 |
| B1 | Merge rights across base roles (principal who also teaches)? | No, the role switch stays; only added roles join the teacher role | D-690 |
| B1 | Who edits the school matrix? | The operator proposes, the principal approves | D-690 |
| B1 | May the operator give an added role to themselves? | No; Tim SIGRAK gives it from the console | D-691 |
| B1 | Operator reset of a Guru BK account (could read counselling notes)? | Allowed; the principal and the Guru BK's confirmed email are notified | D-691 |
| B2 | Roles in the SD and MI profiles | All three listed; only Guru piket on by default, Wakil kepala and Guru BK off but switchable per school or several schools | D-690 |
| B2 | Principal's notice channel | Persetujuan only, no email | D-691 |
| B2 | Wakil kepala's powers | §11.1 only | D-690 |
| b2 | Which password resets does the principal see? | Every reset the operator does, for any account | D-693 |
| b2 | Is a console reset of a Guru BK shown to the principal? | Yes, as "Tim SIGRAK" | D-693 |
| b2 | How long are role change records kept? | 30 days | D-693 |
| B2 | Locked columns and a national default matrix | Principal, operator and counselling access locked in code; national matrix later | D-690 |

## Next session

Part b2 is paused at the owner's request, in PR #236 on branch `pw/brave-einstein-64h4xe`. Carry on in that PR; do not redo what is built.

Built and committed: step 1 (reset events, 30-day job, pages) and, for step 2, the table migration, the matrix page with the change-flow views, and the docs. The matrix backend (`app/configuration/school_role_powers.ts`, `changes.ts` wiring, `app/school_roles/{access,school_cells}.ts`, `POST /peran-sekolah/ubah`, `matrix_changes.spec.ts`) is the last commit on the branch; read its message for its state.

Still to do, in this order:
1. Finish the matrix backend if its commit says so; typecheck (root and inertia) must be clean.
2. Merge `origin/main`, then run the full suite, lint, typecheck, format check and build. Run one heavy command at a time: the container ran out of memory with parallel runs.
3. `qa` and `security` as separate agents on the named head commit. Security checks `prune_school_role_events()`, the own-role rule at propose and apply, the catalogue fallback and tenant isolation. Fix the findings.
4. Browser check on the real app, light and dark, 360 and 1280 px: Persetujuan, Log pengaturan, Peran sekolah, Ringkasan (school and console), Riwayat versi, the reset dialog on Guru. The matrix was seen with mock props only.
5. Compare `docs/drafts/school-role-powers.md` §3.4 and §3.6 with the backend code: they were written before it.
6. *Result*, *Done when*, PROGRESS.md, the PR body with the review section; then ask the owner before merging. Tell the owner that the 30 days are fixed in the database function (no panel setting) and that the console has no page yet to propose a school's matrix change.

Carried notes:
- The Indonesian `docs/pdf/src/data-model.md` lacks the WhatsApp columns of `invitations` (part a) and the school-role rows (b1): a separate docs pass (D-156).
- `docs/final/data-model.md` lets the homeroom teacher see BK notes, against D-522: same docs pass.
- The BK module must look up who handles the pupil before it passes `responsible: true` to `schoolCan` (scope `handled_pupils`).
- The developer handbook's role table (`docs/pdf/src/developer-handbook.md` §2.1) lacks the three added roles: same docs pass.
- Before attendance ships: decide whether `attendance.leave_view` for Guru piket and Guru BK follows the backdating limit (`docs/drafts/attendance-design.md` §11.1 names only entering and changing leave), and how the principal approves corrections (D-604 has no power entry). `schoolCan` does not apply the D-614 history limit for a wali kelas on `attendance.recap`; the recap query must.
- Closing a dialog with the keyboard drops focus to the page body on every page (`inertia/components/patterns/responsive_dialog.tsx`): its own small task.
- The staff reset page shows no password hint; failed sign-ins per username could be watched later (part a).

## Result

**Part a (PR #224):** sign-in by email or username (`login` field), the three ways to create an account on Guru and in the console with `accounts.creation_methods` enforced on the server, username suggestion and availability (reserved names refused), the initial password shown once (history encrypted and scrubbed), WhatsApp links through `wa.me` with "Salin tautan", the first-sign-in change at `/akun/kata-sandi-awal`, operator and console resets with a notice mail to a confirmed email, a password stamp per session that ends other sessions on any change, sessions 480 min idle and 7 days at most, the common-password list (SecLists, MIT), per-account limits, unused WhatsApp invitations deleted 7 days after expiry (`whatsapp-invitations-prune`). Decisions D-688 (new), D-682 (part b), D-182 and D-183 rewritten. Checks, reviews and screenshots: PR body.

**Part b1 (PR #231):** `guru_piket`, `wakil_kepala` and `guru_bk` as membership rows with a database trigger (an active Guru row is required and ends them), `school_role_events` with RLS, one availability switch per role with the Profil Jenjang default (SD and MI: only Guru piket on), the code catalogue with the §11.1 defaults and `schoolCan` / `requirePower`, giving and removing on Guru and in the console without self-grant, "Perubahan peran" on Persetujuan with the unread count in the header (marking read covers only the rows shown) and read-only on Log pengaturan for operator and principal, the Guru BK reset event, and the read-only matrix at `/peran-sekolah`. Counselling records use the scope `handled_pupils` for Guru BK, refused unless the caller says the person handles the pupil (D-522). A second toast on the same page no longer disappears (`flash_toasts.tsx`, every page). Decisions D-690, D-691. Checks, reviews and screenshots: PR body.
