# RS-103 — Quota and price sheet before launch

- **Phase:** R (configuration, before launch)
- **Status:** review (sheet merged; waits for the owner's answers)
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

- [x] Every quota, cap and price in the registry with no cap or a code default no decision fixes is on the sheet
- [x] Hard-coded limits and prices found outside the registry are listed separately as follow-ups
- [x] Each row has a recommendation with a reason and an empty owner column
- [x] CI green

## Result

- `docs/drafts/owner-review/RS-103-quotas-prices.md` (written by `business-analyst`): 15 numbered rows in Indonesian (teacher AI 1–5, chatbot 6–9, prices 10–13, uploads 14, other 15), each with key, location, today's value, what it limits, a recommendation with reason and an empty owner column. Prices carry no invented numbers: the SMP/MTs tiers (D-524) and `prices.supervisor` (D-507) say "isi sebelum dijual". Trial and exam values have no rows because D-160, D-459, D-481 and D-498 fix them.
- Hard-coded caps K1–K8 are listed as follow-ups. K1–K4 (`CHATBOT_MAX_KEYS`, `TEAM_KEYS_PER_PROVIDER`, `MAX_LESSONS_PER_DAY`, `MAX_BREAKS`) contradict D-570, which drops these business ranges. K8 cuts good-practice authors to ten without a message.
- Approving PR: #188. Low tier: CI only.
- **Open for the owner:** fill the Jawaban column. Rows 4–9 and 13 are planned settings (from `docs/drafts/settings-inventory.md`) that are not built yet, so their answers become the defaults in R5. Left out on purpose: the `limits.*` rate limits (D-479), engine tuning (`ai.repair.max_calls`, step budgets), `exam.cards_per_page`, the mail template caps and the 200-teacher calculator cap in `inertia/`.
- **Follow-up (new task once the owner answers):** remove K1–K4 per D-570, turn K5–K8 into settings or keep them with a decision, and enter the answered values in the console.
