# RS-103 — Quota and price sheet before launch

- **Phase:** R (configuration, before launch)
- **Status:** in-progress
- **Tier:** low (D-542): one new review sheet in `docs/drafts/owner-review/`, no code or data change
- **Owner:** rs/rs-103-quota-price-sheet
- **Agents and skills:** orchestrator, `business-analyst` (reads the registry and `app/`, writes the sheet); skills `sigrak-session`, `bahasa-indonesia-plain` (D-540)
- **Approver:** owner (D-541)
- **Approving PR:** this task's PR
- **Depends on:** RS-74 (registry in place)
- **Can run in parallel with:** RS-77, RS-104, RS-106, RS-46, RS-81, RS-110, RS-66, RS-69 (no shared files)
- **Context budget:** small (under 100K)

## Goal

List every quota, cap and price that ships as "no cap" or today's code value (D-570) in one review sheet (D-547) the owner fills; the owner then sets them in the console before launch.

## Read first

- `docs/agent/decisions/product.md`: D-570 (*Unset values*), D-557
- `docs/agent/decisions/process.md`: D-547
- `app/configuration/registry/*.ts`; hard-coded limits and prices elsewhere in `app/` (read only)
- An existing sheet for the format, e.g. `docs/drafts/owner-review/P4-22-reg.md`

## Output

- `docs/drafts/owner-review/RS-103-quotas-prices.md` (new; Indonesian for the owner like the other sheets): setting key, where it lives, today's value, what it limits, recommended value with reason, a column for the owner's answer.

## Done when

- [ ] Every quota, cap and price in the registry with no cap or a code default no decision fixes is on the sheet
- [ ] Hard-coded limits and prices found outside the registry are listed separately as follow-ups
- [ ] Each row has a recommendation with a reason and an empty owner column
- [ ] CI green

## Result

Filled in on finish.
