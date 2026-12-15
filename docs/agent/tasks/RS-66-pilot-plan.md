# RS-66 — School pilot plan

- **Phase:** RS
- **Status:** done
- **Tier:** low (D-542): a new draft document, no code or data
- **Owner:** rs/rs-66-pilot-plan
- **Agents and skills:** orchestrator, `product-manager`; skills `sigrak-session`, `sigrak-review` (low: CI only) (D-540)
- **Approver:** owner (D-541)
- **Approving PR:** #189 (D-544)
- **Depends on:** D-552, D-600
- **Can run in parallel with:** RS-77, RS-104, RS-106, RS-46 part b, RS-81, RS-110, RS-69, RS-103 (no shared files)
- **Context budget:** small (under 100K)

## Goal

Write the plan for the 90-day school pilot in Kudus (D-552): SD/MI and SMP/MTs sites, per-role time measures, thresholds that unlock marketing claims (attendance targets count present pupils), the evidence pilot, the V-01 lesson-preparation interview, and Kehadiran harian at SMPN 1 Dawe as part of the pilot with no parallel paper record (D-600).

## Read first

- `docs/agent/CONTEXT.md`
- `docs/agent/decisions/product.md`: D-552, D-600 (and D-520, D-522, D-523, D-531, D-601 by grep only, D-545)
- `docs/drafts/research-pack-adoption.md`: rows on the evidence pilot, V-01, the 90-day pilot and acceptance scripts
- `docs/sources/Konteks_SIGRAK_untuk_Agen.md`: pilot and V-01 sections only (search "pilot", "V-01")
- `docs/agent/tasks/RS-78-spensada-attendance.md` (read only): attendance context
- `docs/drafts/alur-sigrak.md` §5 (pilot measures), if present

## Output

- `docs/drafts/pilot-plan.md` (new, English)
- This task file

Other docs are not edited in this task (parallel sessions own them); changes they need are listed under *Follow-ups*.

## Done when

- [x] `docs/drafts/pilot-plan.md` covers sites, timeline (90 days), per-role time measures, claim thresholds, evidence pilot, V-01 interview, Kehadiran harian at SMPN 1 Dawe, exit and stop rules, data and privacy handling
- [x] Owner choices not settled by decisions are listed as open questions in the draft and here
- [ ] CI green; owner merges

## Interview answers

Owner interview 2026-12-15; all recorded in D-657.

| Round | Question | Answer | Decision |
|---|---|---|---|
| 1 | Claim thresholds | Adopt now as console settings, changeable after baseline | D-657 |
| 1 | Sites | 4 SD, 1 MI, 2 SMP (incl. SMPN 1 Dawe), 1 MTs | D-657 |
| 1 | Start | After every tested feature is live | D-657 |
| 1 | Kehadiran at SMPN 1 Dawe | Starts as soon as live, counts in the pilot | D-657 |
| 2 | Re-entry threshold for 8 schools | ≥6 of 8 | D-657 |
| 2 | Evidence pilot site | One class II at an SD | D-657 |
| 2 | Paper during attendance trial | Yes, trial weeks only | D-657 |
| 2 | Face attendance | May be used from the start; consent and legal arranged offline by the owner | D-657 |
| 3 | Stop rule on rising role time | Forum decides: simplify or pause | D-657 |
| 3 | Names in public copy | Never | D-657 |
| 3 | Cost | Free for the whole pilot | D-657 |
| 3 | Observers | Tim Kurikulum & Riset leads, Tim Lapangan supports | D-657 |

## Follow-ups

Full text: [`pilot-plan.md` § Follow-ups](../../drafts/pilot-plan.md#follow-ups).

1. RS-51: measurement events.
2. P5-08, RS-60: absent and make-up score states.
3. RS-65: handover design before job 3.
4. RS-47 / RS-90…RS-100: exit test and trial cases in acceptance.
5. `alur-sigrak.md` §5: link the plan, add operator time and SMP/MTs sites.
6. `research-pack-adoption.md`: mark the pilot rows as carried.
7. `BACKLOG.md`: tasks to run and to close the pilot.
8. RS-54: pilot schools' agreement.
9. `docs/handbook/` (owner's handbook): add D-657 once RS-81 frees the file.

## Result

`docs/drafts/pilot-plan.md` (product-manager): eight coded Kudus sites (4 SD, 1 MI, 2 SMP incl. SMPN 1 Dawe, 1 MTs); five phases over 90 days (preparation with the V-01 interview, baseline days 1–14, first use, steady use, close with the Forum decision); per-role measures timed by hand until RS-51; claim thresholds as console settings (attendance and evidence targets count present pupils, kept apart from coverage); the evidence pilot; Kehadiran harian at SMPN 1 Dawe as trial then full use with no paper record (D-600); acceptance tests on made-up data; stop and exit rules; data and privacy. Owner interview settled all eleven open questions as D-657 (sites now eight schools; thresholds adopted as settings). Tier low: CI only. Approving PR #189.
