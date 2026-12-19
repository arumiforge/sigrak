# RS-92 — School roles and accounts

- **Phase:** R (Spensada series, after RS-90)
- **Status:** in-progress
- **Tier:** high (D-542): sign-in, passwords, sessions, invitations and role powers
- **Owner:** igi/optimistic-clarke-ofobeu
- **Agents and skills:** orchestrator (main session); `Explore` for the code survey; `database` (migrations: username, must-change flag, invitation channel), `backend` (sign-in, invitations, first-sign-in password change, settings, Profil Jenjang roles and power defaults, Japa tests), `frontend` (sign-in, invitation, set-password and account-creation screens, Indonesian copy); `qa` and `security` reviews as separate agents; skills `sigrak-session`, `sigrak-interview`, `sigrak-web` (sign-in, passwords, rate limits), `sigrak-ui`, `sigrak-feedback`, `bahasa-indonesia-plain`, `sigrak-review`
- **Approver:** owner (product and security; the developer of the area for the code, D-541)
- **Approving PR:** — (this task's PR)
- **Depends on:** RS-90 (D-615…D-617, `docs/drafts/attendance-design.md` §11.1), RS-73…RS-77 (registry, power matrix), RS-45 (Profil Jenjang)
- **Can run in parallel with:** RS-91 (pupils: owns `registry/students.ts`, students routes and lang), RS-46 part d, RS-130
- **Context budget:** medium (100–200K); the code survey and the build go to sub-agents, files are read by excerpt. If the estimate goes above 200K, the task is split into parts below and part a is done in this session.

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
- **Part b (next session): school roles.** `guru_piket`, `wakil_kepala` and `guru_bk` (D-522, D-682) as membership roles; the Profil Jenjang lists the school roles; a school-role power matrix with the §11.1 defaults, editable by the school (D-610, D-559); the operator gives and removes the roles, the principal is notified; `docs/final/data-model.md` roles rows. Needs an `architect` pass on the school-role matrix first.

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

- [ ] Owner choices settled (interview below), decisions recorded
- [ ] Guru piket and Wakil kepala seeded with the §11.1 defaults, editable in the power matrix
- [ ] Username sign-in for every school role, failures throttled per account and IP
- [ ] WhatsApp invitation link and username-with-initial-password account creation; allowed ways per school
- [ ] Initial password changed at the first sign-in; nothing else reachable before
- [ ] Session defaults 8 h idle and 7 days at most; password minimum 8 and common-password check
- [ ] Tests, lint, typecheck and build green; screenshots at 360 and 1280 px
- [ ] `qa` and `security` reviews in the PR body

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

## Next session

Paused on 2026-12-19 at the owner's request (usage limit); nothing is lost, all work is on the branch `igi/optimistic-clarke-ofobeu` and PR #224. Main was merged into the branch once (D-683 went to RS-46; D-688 and D-682 are ours).

Done in part a:
- Interview (two rounds) and D-688, D-682; D-182 and D-183 rewritten in place.
- Migrations (username, nullable email, `password_change_required`, invitation `channel`, `whatsapp`, `name`) with tests.
- Backend step 1: sign-in by email or username (field `login`), first-sign-in change at `/akun/kata-sandi-awal` (page props `{ name, username }`), password stamp per session ends other sessions on any password change, sessions 480 min idle and `security.session_max_days.app` 7 days, `security.password.block_common` with the bundled list, letter-and-digit rule for staff only, setting `accounts.creation_methods` declared. Full test run was 1827/1828 before a fix to `tests/unit/configuration.spec.ts` (that file then passed); re-run the full suite.
- Frontend step 1, **stopped before its checks**: `login.tsx` (school field `login`), new `inertia/pages/auth/first_password.tsx`, keys in `auth.json`. Run `pnpm lint`, `pnpm typecheck`, `pnpm build`, check the page against `sigrak-ui`/`sigrak-feedback`, and take screenshots of `/masuk` and `/akun/kata-sandi-awal` at 360 and 1280 px.

Left in part a, in this order:
1. **Backend step 2** (had not changed any file when stopped): username account creation and WhatsApp invitation links by the operator (teachers) and the console (any role), username suggestion and availability, initial password flashed once, `accounts.creation_methods` enforced, WhatsApp acceptance (person picks username, number cleared), operator and console resets (operator only for accounts whose every membership is in the school and holds no principal or operator role), log and throttle the first-sign-in change, per-account rate limits, page props with `email`/`username` nullable (step 1 sends `''` for a null email on Akun, Guru, console school and console Pengguna), Japa tests. The brief is the "Creating accounts", "Resets" and "Rate limits" bullets above; keep it off `auth.json` and `inertia/pages/auth/*` if a frontend agent runs in parallel.
2. **Frontend step 2:** Guru page (three ways, initial password shown once with copy/print, `wa.me` link and "Salin tautan", reset dialog), invitation page for WhatsApp links (username suggestion), console school page, null email and username on Akun and console Pengguna; screenshots.
3. **Docs (`technical-writer`):** `docs/drafts/settings-inventory.md` rows (`accounts.creation_methods`, `security.session_max_days.app`, `security.password.block_common`, app session 480, letter-and-digit staff only), `THIRD_PARTY_NOTICES.md` (SecLists, MIT), `docs/final/data-model.md` accounts rows (username, nullable email, invitation channel).
4. Full checks, then `qa` and `security` reviews as separate agents (`sigrak-review`), reports in the PR body; then finish part a and start part b in a new session.

Known: the down migration `1766592000001` fails if users without an email exist (forward-only, D-085; acceptable).

## Result

Filled in on finish.
