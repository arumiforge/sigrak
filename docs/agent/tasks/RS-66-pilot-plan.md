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

## Open questions

Full text and recommendations: [`pilot-plan.md` § Open questions](../../drafts/pilot-plan.md#open-questions).

1. Adopt the proposed thresholds as one `D-…` (rec.: yes, values as settings).
2. Sites S1 (SD), S2 (MI), S4 (MTs); include an MTs (rec.: yes, one each).
3. Start date (rec.: after Kehadiran and the job 1–2 slices are live).
4. Kehadiran strand starts early at SMPN 1 Dawe (rec.: yes, counted in the pilot).
5. Evidence pilot class II at SD or MI (rec.: MI).
6. Paper record during the attendance trial (rec.: trial weeks only).
7. Face attendance in the pilot (rec.: off; QR or NISN cards).
8. Extra stop rule when a role's time rises (rec.: yes, review in the Forum).
9. Naming pilot schools in public copy (rec.: only with written consent; Kudus unnamed).
10. Access cost for 90 days (rec.: extend the D-498 free period).
11. Who observes (rec.: Tim Kurikulum & Riset leads, Tim Lapangan supports).

## Follow-ups

Full text: [`pilot-plan.md` § Follow-ups](../../drafts/pilot-plan.md#follow-ups).

1. Thresholds decision in `decisions/product.md`.
2. RS-51: measurement events.
3. P5-08, RS-60: absent and make-up score states.
4. RS-65: handover design before job 3.
5. RS-47 / RS-90…RS-100: exit test and trial cases in acceptance.
6. `alur-sigrak.md` §5: link the plan, add operator time and SMP/MTs sites.
7. `research-pack-adoption.md`: mark the pilot rows as carried.
8. `BACKLOG.md`: tasks to run and to close the pilot.
9. RS-54: pilot schools' agreement.

## Result

`docs/drafts/pilot-plan.md` (product-manager): four coded Kudus sites (S1 SD, S2 MI, S3 SMPN 1 Dawe, S4 MTs); five phases over 90 days (preparation with the V-01 interview, baseline days 1–14, first use, steady use, close with the Forum decision); per-role measures timed by hand until RS-51; claim thresholds marked *proposed* (attendance and evidence targets count present pupils, kept apart from coverage); the evidence pilot; Kehadiran harian at SMPN 1 Dawe as trial then full use with no paper record (D-600); acceptance tests on made-up data; stop and exit rules; data and privacy. No new decision: the thresholds wait for the owner (open question 1). Tier low: CI only. Approving PR #189.
