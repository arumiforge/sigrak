# RS-64 — Research pack check, Excalidraw review, Fondasi uptake

- **Phase:** R (side task)
- **Status:** review
- **Tier:** low (docs only; no code, no data import)
- **Owner:** igi/nifty-allen-wt0045
- **Agents and skills:** dynamic workflow (readers per research group, Excalidraw review, Fondasi docs and data readers, one adversarial verifier per track); `sigrak-data` for the uptake
- **Approver:** owner
- **Approving PR:** #130
- **Depends on:** RS-49 (research digest at `41f31f9`)
- **Can run in parallel with:** RS-59, RS-60, RS-61
- **Context budget:** large (one session, compacted once); D-556 now splits such work

## Goal

Answer three owner questions of 2026-12-13: (1) is the research pack `sigrak-riset.zip` (copy of `arumiforge/risetsigrak` at `41f31f9` plus `_konteks/` summaries of 2026-12-12) already adopted in SIGRAK, and what is missing; (2) should SIGRAK add Excalidraw, where and how; (3) what has Fondasi added since `fe88569` that fits SIGRAK.

## Read first

- `docs/agent/CONTEXT.md`, `docs/agent/fondasi-check.md`, `docs/drafts/fondasi-uptake.md`
- `docs/sources/Konteks_SIGRAK_untuk_Agen.md` (digest of the same commit), `docs/drafts/alur-sigrak.md`

## Output

- `docs/drafts/research-pack-adoption.md` — adoption table per research file and topic, gaps, proposed follow-up tasks
- `docs/drafts/excalidraw-evaluation.md` — facts, use cases, constraints, recommendation, owner questions
- `docs/drafts/fondasi-uptake.md` — "Last checked" moved to Fondasi `b68fd7f`; new items under *Take from Fondasi* or *Owner must decide*

## Done when

- [x] Each research group has an adoption status with SIGRAK evidence
- [x] Excalidraw recommendation with owner questions
- [x] Fondasi uptake list updated; nothing copied that needs an owner decision
- [x] Owner interview held and recorded (decisions, follow-up tasks)

## Result

Run as one dynamic workflow: three research readers, one Excalidraw reader, two Fondasi readers, each with an adversarial verifier whose corrections are folded into the drafts.

- **Research pack:** [`research-pack-adoption.md`](../../drafts/research-pack-adoption.md). Already held at source level (`docs/sources/Konteks_SIGRAK_untuk_Agen.md`, same commit; the 2026-12-12 summaries add nothing) and mostly adopted as decisions (D-526…D-535); specs, data and code are largely missing. Four conflicts (C1 D-172 vs D-532 is a fix, C2 sumbangan per child needs the owner), eight internal inconsistencies, eight proposed follow-ups.
- **Excalidraw:** [`excalidraw-evaluation.md`](../../drafts/excalidraw-evaluation.md). Adopt later with conditions: not during the freeze (D-406); an own perfect-freehand board for the IFP *papan kosong* (D-175); Excalidraw for a Peta konsep board if the owner approves it, after its next x.1 release; tldraw rejected (licence key). Nine owner questions.
- **Fondasi `fe88569` → `b68fd7f`:** `docs/fondasi/decisions.md` (as received, F-041…F-052) and `school-admin.md` (no SIGRAK changes) refreshed; README, `THIRD_PARTY_NOTICES.md` and [`fondasi-uptake.md`](../../drafts/fondasi-uptake.md) updated (sekolah version fixed to 2026-11-27). F-052, its wording in four copies, `counselling.md`, and the seven new data sets wait for the owner (table in `fondasi-uptake.md`).

## Interview answers

Held on 2026-12-13 (`sigrak-interview`). The owner asked to re-decide every choice the findings had made on their own.

| Round | Question | Answer | Decision |
|---|---|---|---|
| 1 | Adopt F-052 (Fondasi is a reference)? | Adopt; what was copied stays valid | D-548, D-408 |
| 1 | Keep the refreshed `decisions.md` and `school-admin.md`? | Keep | D-549 |
| 1 | F-052 wording in the four copies | Apply with the decision | D-548 |
| 1 | School coordinates (`sekolah` 2026-11-27) | Cross-check in a data task | D-549 (RS-69) |
| 2 | `counselling.md` | Copy as the RS-47 reference | D-549 |
| 2 | New data sets | Take KAIH, `asesmen-rapor`, `klasifikasi-arsip`, BK structure as drafts | D-549 (RS-69) |
| 2 | BK questionnaire | Decide in RS-47 | D-549 |
| 2 | Typing, BOSP, `skema-ptk` | Typing and BOSP become candidates; `skema-ptk` waits for P4-01 | D-555, D-549 |
| 3 | C1: D-172 against D-532 | Fix D-172 now | D-172 |
| 3 | C2: sumbangan amount per child, per-student detail | Keep D-300 and D-299 | D-300, D-299 |
| 3 | C3: attendance order | Keep D-523, add the cheap paths | D-523 |
| 3 | C4: pengawas sees per-teacher figures | Keep D-531 | D-552 |
| 4 | Class handover | New task with an interview | D-552 (RS-65) |
| 4 | Pilot plan | New task | D-552 (RS-66) |
| 4, 5 | Research data and other platforms | Take all four catalogs; ideas and mechanics in SIGRAK's own form | D-550, D-551 (RS-68) |
| 4 | Inconsistencies | Decisions now (D-018, D-029, D-224), docs in their own tasks | D-018, D-029, D-224 |
| 5 | Raw research | Keep in `docs/sources/` | D-551 |
| 5 | Later candidates | All four | D-552, D-555 |
| 5 | Market findings | Into the digest via RS-10 | D-551 |
| 6 | Research guide site | Not ported; ideas to RS-05 | D-551 |
| 6 | Excalidraw | Later, with conditions | D-553 |
| 6 | IFP board | Both: a SIGRAK board on the IFP, Excalidraw on the laptop | D-553 |
| 7 | Peta konsep | Yes, R5 with Game kelas | D-553 |
| 7 | Excalidraw version | Next x.1 release after an IFP test | D-553 |
| 7 | Saving on the IFP | Nothing kept unless saved from the phone | D-553 |
| 7 | Photos on a board | Allowed, stored in Indonesia | D-553 |
| 8 | Photo retention | One school year | D-553 |
| 8 | Board in the PDF | PNG in the journal attachment | D-553 |
| 8 | Package | Game kelas add-on | D-553 |
| 8 | Translation, collaboration | Complete the Indonesian strings; no live collaboration | D-553 |
| 9 | Pupil and parent accounts (owner's message) | One shared account per pupil, "Murid & orang tua"; review D-010, D-027, D-225 in a task | D-554 (RS-67) |
| 9 | Who decides what continues | Tim Kurikulum & Riset | D-555 |
| 9 | Candidates | Typing, pupil questionnaire, pupil and parent channels, BOSP/ARKAS | D-555 |
| 10 | Research archive (owner's message: no references to competitors) | Keep, with names replaced and competitor links removed | D-551, D-550 |
| 10 | Competitors in RS-10 | Ideas and gaps without names | D-551 |

## Plan after the interview

- Decisions D-548…D-555 added; D-018, D-029, D-172, D-224, D-299, D-300, D-408 and D-523 rewritten in place.
- Fondasi: `counselling.md` copied; F-052 wording in `app-contract.md`, `server-playbook.md`, `ui.md`, `data.md`; headers at `b68fd7f`; `CLAUDE.md`, skill headers and `fondasi-check.md` reworded (D-548).
- Research archive in `docs/sources/risetsigrak-41f31f9/` with names and competitor links removed (D-551); the two drafts made name-free.
- `ifp-classroom.md` and `developer-handbook.md` (final and Indonesian PDF) follow D-172 and D-550.

## Follow-up tasks

| ID | Task | Tier |
|---|---|---|
| RS-65 | Class handover when a teacher is absent (interview first) | medium |
| RS-66 | School pilot plan | low |
| RS-67 | Review of pupil and parent accounts (D-010, D-027, D-225; UU PDP, PP 17/2025) | high |
| RS-68 | Research catalogs: IFP concepts, game patterns, KOSP into `good_practices`, Kudus and Jawa Tengah rules | medium |
| RS-69 | Fondasi data drafts and the school-coordinate cross-check | low |
| R5 | Peta konsep and boards in the Game kelas add-on (D-553) | — |

Also recorded at the owner's request: D-556 context budget (auto-compact at 250K, budget per task, hand-off at about 200K, [`session-prompt.md`](../session-prompt.md)).

Added to existing rows: RS-47 (BK reference, attendance paths, BK line fixes), RS-51 (evidence chain), RS-10 (name-free market findings, "about 70"), RS-05 (archive ideas), RS-48 (SMP scope line).
