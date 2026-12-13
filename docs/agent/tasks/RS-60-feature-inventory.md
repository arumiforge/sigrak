# RS-60 — Feature inventory (pilot 1, dynamic workflow)

- **Phase:** R (agent operating model, RS-56 plan)
- **Status:** in-progress
- **Tier:** medium (D-542)
- **Owner:** rs/rs-60-feature-inventory
- **Agents and skills:** dynamic workflow (RS-56 pilot 1) with role agents `technical-writer` (handbook and PDF source), `product-manager` (inventory rows), `qa` (independent review); skills `sigrak-session`, `sigrak-review`
- **Approver:** owner (D-541)
- **Approving PR:** this task's PR
- **Depends on:** RS-58 (done); RS-59 preferred first but not merged, so workflow agents only read and write this task's outputs
- **Can run in parallel with:** RS-73 part d, RS-46 part a, RS-59, RS-61 (no shared files besides a `PROGRESS.md` row)
- **Context budget:** medium (about 150K in the main session); the handbook (148 KB English, the same in Indonesian) and the code are read only by workflow agents, which return conclusions

## Goal

One place for each feature's real state (D-546): `docs/agent/feature-inventory.md` with implementation, verification and requirement status per feature. Absorbs RS-43: the developer handbook stops citing removed decision IDs and old-stack wording, and links to the inventory instead of claiming build status.

## Read first

- `docs/agent/decisions/process.md`: D-542, D-546
- `docs/agent/DECISIONS.md` *Removed IDs*
- `docs/agent/tasks/RS-56-agent-operating-model.md` (pilot measures)

## Output

- `docs/agent/feature-inventory.md` (new)
- `docs/final/developer-handbook.md` and `docs/pdf/src/developer-handbook.md`: removed IDs replaced by their successors, old-stack wording (VPS-disk storage, 7-day trial, Typst "after the spike", "Built" labels from the removed build) corrected, link to the inventory
- `docs/handbook/index.html`: removed IDs, if any
- `docs/agent/PROGRESS.md`: row and handoff note

## Done when

- [ ] Inventory lists every feature of the handbook's chapter 4 and the built foundation, with the three statuses, decisions and code paths
- [ ] No removed ID is cited in the handbook (English, Indonesian source, owner's handbook) except where a sentence is about the removal itself
- [ ] Old-stack wording corrected in both languages; the "Built" label replaced by a link to the inventory
- [ ] CI green; `qa` report in the PR body

## Pilot record (RS-63)

Filled in at the end.

## Result

Filled in on finish.
