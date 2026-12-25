# RS-62 — Console Validator and data review flow

- **Phase:** R5
- **Status:** in-progress (part a)
- **Tier:** high (permissions, curriculum data and academic rules, D-542)
- **Owner:** pw/busy-carson-bzfye6
- **Agents and skills:** `system-analyst`, `database`, `backend`, `qa`, `security`; `sigrak-session`, `sigrak-interview`, `sigrak-review`
- **Approver:** owner (product rules); Developer (database, backend, security)
- **Approving PR:** #243
- **Depends on:** RS-45, RS-58, RS-59, RS-73…RS-77
- **Can run in parallel with:** RS-91 (part b2 owns `inertia/lib/navigation.ts`; part b here waits for its merge)
- **Context budget:** medium per part; main session up to 200K, sub-agents up to 150K

## Goal

Give Tim Validasi SIGRAK a console role and a data review flow: they re-check the data the owner signed off (D-547) and record their verdict as `Tim Validasi SIGRAK` with its date (D-112).

- **Part a:** interview, specification, role, data and service.
- **Part b:** console pages, after RS-91 part b2 is in `main`.

## Read first

- `docs/agent/decisions/process.md`: D-541, D-542, D-547
- `docs/agent/decisions/domain.md`: D-112, D-113, D-364, D-447, D-700…D-705
- `docs/agent/decisions/product.md`: D-314, D-317, D-338, D-339
- `docs/drafts/internal-roles.md` §2, §3, §5
- `app/curriculum/console/review.ts`, `app/staff/`

## Interview answers

| Round | Question | Answer | Decision |
|---|---|---|---|
| 1 | Which data is reviewed first | All data at once, taxonomy, regulations and profiles included | D-700 |
| 1 | Portion of one curriculum decision | Per subject per phase | D-700 |
| 1 | Data outside the Validator's scope | May decide everything; the scope only sorts the list | D-701 |
| 1 | Validators needed | One, configurable | D-701 |
| 2 | Rejection of data in use | Stays in use, Pemilik decides | D-702 |
| 2 | What a fix request holds | Remarks and proposed text; Tim SIGRAK corrects the file | D-702 |
| 2 | Who activates new data | Pemilik or Kurator Kurikulum; current holders for calendars and catalogs | D-703 |
| 2 | Order for new data | Pemilik or Validator, whichever first; the re-check stays on the list | D-703 |
| 3 | Partly approved version | May be activated; only approved portions are used | D-703 |
| 3 | Checklist | Required to approve | D-702 |
| 3 | Dividing the work | Validators take reviews themselves; Pemilik or Admin releases | D-701 |
| 3 | Reminders | Console home only | D-702 |
| 4 | `docs/data/taxonomy` missing from the production build | Add it to `adonisrc.ts` in this PR | — |
| 4 | Validator's `layers.approve` also activates calendars | Remove calendar activation only, in a follow-up | D-701 |
| 4 | TKA frameworks and region list | Not reviewed for now | D-700 |
| 4 | Corrected data in use | Waits for approval of the new content | D-703 |
| 5 | Rollback of MI's or MTs's JP version | SD and SMP approvals stay | D-704 |
| 5 | Stopped calendar can be activated again | Refuse it in this PR, small change in `app/calendar` | D-702 |
| 5 | Publishing a partly approved JP version | Not until each portion is checked (P5-04) | D-705 |

## Output (part a)

- `docs/drafts/data-validation-flow.md`
- `database/migrations/1766800…`, `database/schema.ts`, `tests/rls_tables.ts`, `docs/final/data-model.md` (new table rows)
- `app/staff/`, `app/curriculum/`, routes, `resources/lang/id`, tests; `adonisrc.ts` (one word) and `app/calendar` (a stopped package cannot be activated), both with the owner's go-ahead

Not touched: `inertia/`, `docs/data/`, `app/students`, `app/problems`, `app/integrations`, `app/timetable`.

## Done when

- [x] Owner's answers recorded as decisions before any code
- [x] Specification with flow, states, powers, edge cases and acceptance tests
- [ ] Migration, read rights and data model rows
- [ ] Service, routes, texts and tests
- [ ] `qa` and `security` reports in the PR body

## Next session

Filled in at the end of part a.

## Result

—
