# RS-64 — Research pack check, Excalidraw review, Fondasi uptake

- **Phase:** R (side task)
- **Status:** review (owner decisions pending)
- **Tier:** low (docs only; no code, no data import)
- **Owner:** igi/nifty-allen-wt0045
- **Agents and skills:** dynamic workflow (readers per research group, Excalidraw review, Fondasi docs and data readers, one adversarial verifier per track); `sigrak-data` for the uptake
- **Approver:** owner
- **Approving PR:** #130
- **Depends on:** RS-49 (research digest at `41f31f9`)
- **Can run in parallel with:** RS-59, RS-60, RS-61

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

## Result

Run as one dynamic workflow: three research readers, one Excalidraw reader, two Fondasi readers, each with an adversarial verifier whose corrections are folded into the drafts.

- **Research pack:** [`research-pack-adoption.md`](../../drafts/research-pack-adoption.md). Already held at source level (`docs/sources/Konteks_SIGRAK_untuk_Agen.md`, same commit; the 2026-12-12 summaries add nothing) and mostly adopted as decisions (D-526…D-535); specs, data and code are largely missing. Four conflicts (C1 D-172 vs D-532 is a fix, C2 sumbangan per child needs the owner), eight internal inconsistencies, eight proposed follow-ups.
- **Excalidraw:** [`excalidraw-evaluation.md`](../../drafts/excalidraw-evaluation.md). Adopt later with conditions: not during the freeze (D-406); an own perfect-freehand board for the IFP *papan kosong* (D-175); Excalidraw for a Peta konsep board if the owner approves it, after its next x.1 release; tldraw rejected (licence key). Nine owner questions.
- **Fondasi `fe88569` → `b68fd7f`:** `docs/fondasi/decisions.md` (as received, F-041…F-052) and `school-admin.md` (no SIGRAK changes) refreshed; README, `THIRD_PARTY_NOTICES.md` and [`fondasi-uptake.md`](../../drafts/fondasi-uptake.md) updated (sekolah version fixed to 2026-11-27). F-052, its wording in four copies, `counselling.md`, and the seven new data sets wait for the owner (table in `fondasi-uptake.md`).

**Owner:** one interview (`sigrak-interview`) on F-052, the BK/safe-school parts, `kebiasaan-anak-hebat` and `asesmen-rapor`, the Excalidraw questions, C2, and which research follow-ups to open. The task closes when those are answered and recorded.
