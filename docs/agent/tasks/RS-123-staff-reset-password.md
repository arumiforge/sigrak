# RS-123 — Server command to reset a staff password

- **Phase:** R (side task)
- **Status:** done
- **Tier:** high (D-542): sign-in and access recovery for staff, including the Pemilik
- **Owner:** claude/rs-123-staff-reset-password
- **Agents and skills:** `backend` (command, tests), `technical-writer` (server guide), `qa` and `security` (review), `sigrak-review`, `sigrak-web`
- **Approver:** developer (backend, security; D-541) confirms in the PR; the owner merges
- **Approving PR:** #210
- **Depends on:** —
- **Can run in parallel with:** RS-119, RS-122, RS-124 (no shared files; RS-119 edits a different file in `docs/server/`)
- **Context budget:** small (under 100K) per agent

## Goal

A Pemilik who forgot the password while no other Pemilik can sign in has no way back today: `staff:create-owner` refuses while an active owner exists, and only an owner may send an owner's set-password link (`refuseHigh`). A server command fixes that (D-677).

## Read first

- `docs/agent/decisions/product.md`: D-677, D-343, D-482 (the *Staff 2FA* line)
- `commands/staff_reset_two_factor.ts` (the pattern), `commands/staff_create_owner.ts`
- `app/staff/staff_accounts.ts`: `issuePasswordLink`, `mailPasswordLink`, `resendPasswordLink`
- `docs/server/panduan-sigrak-1.md`: Tahap 7 (`staff:create-owner`, first sign-in and 2FA)

## Output

- `commands/staff_reset_password.ts`: `node ace staff:reset-password --email <email>`
- `app/staff/staff_accounts.ts`: only if a small exported helper is needed (no change to what console actions allow)
- `tests/`: Japa tests for the command
- `docs/server/panduan-sigrak-1.md`: a subsection in Tahap 7 with `staff:reset-password` and `staff:reset-2fa`, in Indonesian (D-419); no server guide documented `staff:reset-2fa` before
- `docs/handbook/index.html`: one line in the staff section on the two server commands (D-677)

## Done when

- [x] `staff:reset-password --email …` issues a new set-password link the same way `resendPasswordLink` does (old links stop working as they do there) and mails it; when mail fails it prints the link once, with its expiry, and says so plainly.
- [x] It refuses an unknown email and a disabled account with a clear message and a non-zero exit code, and changes nothing.
- [x] It writes an audit entry with no staff member as actor, like `staff:reset-2fa`; the link and the token never go into logs or the audit entry.
- [x] Japa tests: mailed link, printed link on mail failure, unknown email, disabled account, audit entry, the old link no longer valid.
- [x] The server guide shows the command beside `staff:reset-2fa` (when to use it, the command, what happens).
- [x] `pnpm lint`, `pnpm typecheck`, the tests pass; qa and security reports in the PR.

## Result

- `node ace staff:reset-password --email <email>` (`commands/staff_reset_password.ts`) calls `resetPasswordFromServer` in `app/staff/staff_accounts.ts`: it issues a new set-password link the way the console's resend does (earlier links stop working) and mails it at once. When mail is not set up or fails, it prints the link once with its expiry in WIB. Unknown and disabled accounts are refused with exit code 1 and nothing changes.
- Audit: `staff.link_server` ("Tautan kata sandi dibuat dari server") with no staff member, `{ from: 'server', delivered: 'mail' | 'printed' }`, written with `logSystemActivity`; the link and token stay out of logs.
- The env `smtp` mailer now has the console mailer's timeouts (10/10/20 s), so a stalled mail server ends in the printed-link path instead of holding the row lock; the same limits now apply to queued mail sent by `worker-default` (a hung send fails and is retried).
- Mail error text is printed without control characters, cut to 200 characters.
- Guide: new subsection in Tahap 7 of `docs/server/panduan-sigrak-1.md` with `staff:reset-password` and `staff:reset-2fa` (no server guide documented `staff:reset-2fa` before). Owner handbook: one line on both commands.
- Tests: 5 in `tests/functional/staff/reset_password_command.spec.ts`; staff tests pass.
- Review: qa and security passed with notes at 1717e1df; findings fixed; re-review at f1c1211e passed with notes (PR body).
- Follow-up RS-125 (backlog): the low security notes from the re-review, and an owner decision on whether a password set through a link ends the account's other sessions (a 2FA reset does, D-482; already so before RS-123).
