# RS-125 — Staff password link follow-ups

- **Phase:** R (side task)
- **Status:** in-progress
- **Tier:** high (sign-in and sessions, D-678)
- **Owner:** igi/eloquent-edison-loayvb
- **Agents and skills:** `backend` (code and tests), `devops` (guide line); review `qa`, `security`; skill `sigrak-web`
- **Approver:** owner (developer role, D-541)
- **Approving PR:** the session PR on `igi/eloquent-edison-loayvb`
- **Depends on:** RS-123
- **Can run in parallel with:** RS-87, RS-111, RS-117, RS-127
- **Context budget:** small

## Goal

Close the low notes from the RS-123 security review and apply D-678: a password set through a set-password link ends the account's other sessions.

## Read first

- `docs/agent/tasks/RS-123-staff-reset-password.md` (*Result*)
- `docs/agent/decisions/product.md`: D-677, D-678, D-482 (2FA reset signs out every session; reuse that mechanism)

## Output

**backend** (`commands/`, `config/`, `app/`, `tests/`):
- `commands/staff_reset_password.ts`: printed mail errors strip every control and format character (`/[\p{Cc}\p{Cf}]/gu`), not only C0 and DEL; move `printable()` so the command's doc comment sits on the class.
- `config/mail.ts`: fix the inaccurate "Every mail is queued" comment to say what really happens.
- D-678: where a staff member sets a password through a set-password link (invitation, console resend, `staff:reset-password`), end every other open session of the account, the same way a 2FA reset does; audit it if the 2FA reset is audited. Japa tests for the new behaviour and the stripping.

**devops** (`docs/server/panduan-sigrak-1.md` only, Indonesian, D-419): beside the `clear` advice after copying a printed link, add `tmux clear-history`.

## Done when

- [ ] Control and format characters stripped, with a test
- [ ] Other sessions end after a link-set password, with a test; the current flow otherwise unchanged
- [ ] Comment fixes; guide line added
- [ ] Lint, typecheck and the touched tests pass

## Result

—
