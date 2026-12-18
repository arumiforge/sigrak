# RS-125 — Staff password link follow-ups

- **Phase:** R (side task)
- **Status:** done
- **Tier:** high (sign-in and sessions, D-678)
- **Owner:** igi/eloquent-edison-loayvb
- **Agents and skills:** `backend` (code and tests), `devops` (guide line); review `qa`, `security`; skill `sigrak-web`
- **Approver:** owner (developer role, D-541)
- **Approving PR:** [#216](https://github.com/arumiforge/sigrak/pull/216)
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

- [x] Control and format characters stripped, with a test
- [x] Other sessions end after a link-set password, with a test; the current flow otherwise unchanged
- [x] Comment fixes; guide line added
- [x] Lint, typecheck and the touched tests pass

## Result

Done in [#216](https://github.com/arumiforge/sigrak/pull/216); qa and security reviewed it.

- `setPasswordFromLink` in `app/staff/staff_accounts.ts` sets `sessionsValidAfter` to now as the last write of the transaction that sets the password, so every open session of the account ends (the link page is guest-only, D-678). The 2FA resets in `app/staff/two_factor.ts` use the same order (D-482).
- A sign-in counts from the start of its password check (`session_controller.ts` passes that time to `markSignedIn` and `rememberPending`; the code step keeps it), so a sign-in that read the old password before the reset commits is dropped too. Only one started during the last write and the commit could pass. Deterministic tests force that order. The change is logged as `staff.password_set` with `from: 'link'` and `sessions_ended: true`, without the link or token. The first set-up from an invitation does the same; harmless, since no session exists yet.
- A 2FA sign-in started with the old password is dropped at the code step when it began before `sessionsValidAfter` (`two_factor_challenge_controller.ts`, test in `two_factor.spec.ts`), so it cannot open a fresh session either.
- `staff:reset-password` turns `\p{Cc}`, `\p{Cf}`, `\p{Zl}` and `\p{Zp}` in printed mail errors into spaces and cuts them at 200 characters without splitting one; `config/mail.ts` comment fixed.
- Guide (`panduan-sigrak-1.md`): `clear && tmux clear-history` in the pane where the link appeared, and start the reset commands with a space so the email stays out of `~/.zsh_history` (`HIST_IGNORE_SPACE`); the sudo log still records it.
- Tests: `tests/functional/staff/staff_accounts.spec.ts`, `reset_password_command.spec.ts`, `two_factor.spec.ts`.
