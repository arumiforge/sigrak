# RS-104 — Owner's round-2 changes in code

- **Phase:** RS
- **Status:** in-progress
- **Tier:** medium (D-542; raise to high if the permission change touches more than the `access.manage` grant)
- **Owner:** rs/rs-104-owner-round2-code
- **Agents and skills:** orchestrator, `database` (forward migration), `backend` (code and Japa tests), `qa` review; skills `sigrak-session`, `sigrak-review`
- **Approver:** owner (D-541)
- **Approving PR:** the RS-104 PR
- **Depends on:** RS-74 (RS-101 interview)
- **Can run in parallel with:** RS-77, RS-46 part b, RS-81 (no shared files)
- **Context budget:** small (under 100K)

## Goal

Apply the owner's round-2 choices (RS-101) in code: only Pemilik holds `access.manage` and edits the power matrix (D-578), and an STS or SAS on a national holiday warns by default instead of refusing, while an active joint-leave day stays refused (D-574, D-260).

## Read first

- `docs/agent/decisions/product.md`: D-578, D-579, D-580, D-574, D-260 (grep by ID)

## Checked against RS-74 part d (#160)

Nothing of this task was done there: `access.manage` is still granted to Admin in `app/staff/powers.ts` and in the seed of `database/migrations/1765700000001_create_role_powers_table.ts`; `calendar.exam_on_national_holiday` still defaults to `error`, and the conflict checker treats joint leave and national holidays alike.

## Output

- `database/migrations/<new>_remove_admin_access_manage.ts` (`database`): forward migration deleting or un-granting the Admin `access.manage` row of `role_powers`; down restores it.
- `app/staff/powers.ts`, `app/staff/abilities.ts` comment (`backend`): Admin no longer holds `access.manage`.
- `app/configuration/registry/content_curriculum.ts`, `app/calendar/defaults.ts`, `app/calendar/conflict_checker.ts` (`backend`): default `warning`; joint leave always refused; national holiday warns unless the setting says `error`.
- Japa tests for both.

## Done when

- [ ] Admin no longer holds `access.manage` in code or in the stored matrix after migration; Pemilik still does; tests cover it.
- [ ] `calendar.exam_on_national_holiday` defaults to `warning`; an exam on a national holiday warns by default and is refused with `error`; an exam on an active joint-leave day is always refused; tests cover the three cases.
- [ ] Lint, typecheck and the touched test suites pass; `qa` review in the PR body.

## Result

—
