# RS-104 — Owner's round-2 changes in code

- **Phase:** RS
- **Status:** done
- **Tier:** medium (D-542; raise to high if the permission change touches more than the `access.manage` grant)
- **Owner:** rs/rs-104-owner-round2-code
- **Agents and skills:** orchestrator, `database` (forward migration), `backend` (code and Japa tests), `qa` review; skills `sigrak-session`, `sigrak-review`
- **Approver:** owner (D-541)
- **Approving PR:** #184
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

- [x] Admin no longer holds `access.manage` in code or in the stored matrix after migration; Pemilik still does; tests cover it.
- [x] `calendar.exam_on_national_holiday` defaults to `warning`; an exam on a national holiday warns by default and is refused with `error`; an exam on an active joint-leave day is always refused; tests cover the three cases.
- [x] Lint, typecheck and the touched test suites pass; `qa` review in the PR body.

## Result

Done in PR #184 (approving PR; the owner's merge approves it).
- **Power matrix (D-578):** `access.manage` removed from Admin in `app/staff/powers.ts`; forward migration `1766400000001_remove_admin_access_manage.ts` un-grants the seeded Admin cell (bumps `version`, skips a cell a change request wrote; down re-grants). Admin's matrix page is read-only and its POST returns 403; staff-scope usulan and `staff.scope_fields` follow, as D-580 already says. Tests that used Admin as a matrix editor grant `access.manage` through the matrix instead.
- **Exam on a holiday (D-260, D-574):** `calendar.exam_on_national_holiday` defaults to `warning` (registry, `BUILT_IN_CALENDAR_DEFAULTS`, `calendarDefaults`); the conflict checker refuses an STS or SAS on an active joint-leave day always (`calendar.errors.exam_on_joint_leave`) and warns on a national holiday unless the setting is `error`. Indonesian texts in `calendar.json` and the setting label split holiday from joint leave.
- **Checks:** lint, typecheck, full Japa suite (backend run), touched specs again by qa; qa pass with notes, two notes fixed after the reviewed commit.
- **Follow-ups:** `docs/drafts/configuration-model.md` §13 still says Admin edits the matrix and scopes: RS-81 (#185) did not cover it, so it needs a later docs sync. No test covers a school-kept ("tetap masuk") joint-leave day letting an exam through (not covered before either).
