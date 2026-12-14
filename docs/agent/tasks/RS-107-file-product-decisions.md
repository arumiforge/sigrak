# RS-107 — File the RS-101 product decisions

- **Phase:** RS
- **Status:** done
- **Tier:** low (D-542; decision records only, no code)
- **Owner:** rs/rs-107-file-product-decisions
- **Agents and skills:** orchestrator; sigrak-session (D-540)
- **Approver:** owner (D-541)
- **Approving PR:** the RS-107 PR (D-544)
- **Depends on:** #160 merged
- **Can run in parallel with:** RS-75
- **Context budget:** small

## Goal

File the owner's RS-101 answers that waited for `decisions/product.md` while #160 held it, and record the owner's confirmation of D-578, D-579 and D-580 (2026-12-14).

## Read first

- `docs/agent/tasks/RS-101-owner-decision-round.md`
- `docs/agent/decisions/product.md`: D-159, D-161, D-260, D-568…D-580

## Output

- `docs/agent/decisions/product.md`, `docs/agent/DECISIONS.md`
- `docs/agent/tasks/RS-101-owner-decision-round.md`, `docs/agent/BACKLOG.md`, `docs/agent/PROGRESS.md`

## Done when

- [x] D-650, D-651 and D-654 filed; D-161 moved to *Removed IDs* as `D-161 → D-654`; D-159 points to the trial setting
- [x] D-568…D-573 and D-579 accepted as they stand
- [x] D-574 accepted with a warning by default; D-260 follows
- [x] D-578 accepted with only Pemilik editing the power matrix
- [x] D-580 accepted (owner confirmed it 2026-12-14); its rights follow D-578
- [x] Product count in `DECISIONS.md` recounted (265)

## Result

- Owner: "konfirmasi D-580, D-578, D-579" (2026-12-14). D-578 and D-579 were already answered in RS-101 round 2: D-578 is filed with that answer (only Pemilik), D-579 unchanged. D-580 gets the same rights: Pemilik, or a role Pemilik later grants `access.manage`.
- Code for D-578 (remove Admin's `access.manage`) and D-574 (warning by default): RS-104. Docs that still cite D-161: RS-81.
