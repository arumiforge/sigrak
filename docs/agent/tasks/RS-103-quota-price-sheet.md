# RS-103 — Quota and price sheet before launch

- **Phase:** R (configuration, before launch)
- **Status:** done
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

## Interview answers

| Round | Question | Answer | Decision |
|---|---|---|---|
| 1 | Prices for SMP/MTs and SIGRAK Pengawas | Guru Rp120,000; Guru with SIGRAK Sekolah Rp20,000 less; Sekolah Rp2,000,000; Pengawas Rp240,000; all editable in the console | D-667 |
| 1 | Caps still in code (K1–K8) | Remove K1–K4; K5–K8 become settings | D-667 |
| 1 | Running values (rows 1–5, 14, 15) | Review one by one (rounds 3–4) | — |
| 2 | Price check | Guru with SIGRAK Sekolah is Rp100,000 | D-667 |
| 2 | Chatbot quota per person per month | Guru 100, Sekolah 300, Pengawas 200, trial 20 | D-667 |
| 2 | Chatbot monthly cost cap | Rp1,000,000 | D-667 |
| 3 | Teacher key per day; concurrent generations; attempts per step; monthly AI quotas | 20 with a re-check before launch; 2; 4; no cap, settings kept | D-667 |
| 4 | Upload request size; kept timetable drafts (explained first) | 20 MB; 10 | D-667 |

## Result

- `docs/drafts/owner-review/RS-103-quotas-prices.md` (written by `business-analyst`): 15 numbered rows plus 8 caps still in code (K1–K8), each with key, location, today's value, what it limits, a recommendation and the owner's answer, filled in the owner interview of 2026-12-15 and recorded as D-667.
- Approving PR: #188. Low tier: CI only.
- Left out on purpose: the `limits.*` rate limits (D-479), engine tuning (`ai.repair.max_calls`, step budgets), `exam.cards_per_page`, the mail template caps and the 200-teacher calculator cap in `inertia/`.
- **Follow-ups:** RS-112 (code, medium): SMP/MTs and Pengawas price defaults, remove K1–K4, K5–K8 as settings, K8 refuses with a message. RS-113 (before launch, low): re-check the Gemini free-tier limits in AI Studio and add `ai.daily_limit_per_key` rows for active fallback models. Chatbot quota and budget defaults are set when the chatbot is built (D-393, D-667).
