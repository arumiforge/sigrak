# RS-123 — Server command to reset a staff password

- **Phase:** R (side task)
- **Status:** in-progress
- **Tier:** high (D-542): sign-in and access recovery for staff, including the Pemilik
- **Owner:** claude/rs-123-staff-reset-password
- **Agents and skills:** `backend` (command, tests), `technical-writer` (server guide), `qa` and `security` (review), `sigrak-review`, `sigrak-web`
- **Approver:** developer (backend, security; D-541) confirms in the PR; the owner merges
- **Approving PR:** this task's PR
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

- [ ] `staff:reset-password --email …` issues a new set-password link the same way `resendPasswordLink` does (old links stop working as they do there) and mails it; when mail fails it prints the link once, with its expiry, and says so plainly.
- [ ] It refuses an unknown email and a disabled account with a clear message and a non-zero exit code, and changes nothing.
- [ ] It writes an audit entry with no staff member as actor, like `staff:reset-2fa`; the link and the token never go into logs or the audit entry.
- [ ] Japa tests: mailed link, printed link on mail failure, unknown email, disabled account, audit entry, the old link no longer valid.
- [ ] The server guide shows the command beside `staff:reset-2fa` (when to use it, the command, what happens).
- [ ] `pnpm lint`, `pnpm typecheck`, the tests pass; qa and security reports in the PR.

## Result

Filled in on finish.
