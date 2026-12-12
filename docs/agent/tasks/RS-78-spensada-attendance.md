# RS-78 — Spensada attendance adaptation

- **Phase:** R (side task)
- **Status:** in-progress
- **Tier:** medium (D-542): docs and decisions only; each build task sets its own tier
- **Owner:** rs/rs-78-spensada-adaptation
- **Agents and skills:** orchestrator (main session); `Explore` / `general-purpose` sub-agents for the pack reading and the mapping, `qa` for the review; skills `sigrak-session`, `sigrak-interview`
- **Approver:** owner (product, scope, release, D-541)
- **Approving PR:** #133
- **Depends on:** — (uses D-557…D-567 from RS-71 part a)
- **Can run in parallel with:** RS-71 part b, RS-72…RS-77 (that series uses D-568…D-599 and RS-79…RS-89; this task uses D-600 and up and RS-90 and up)
- **Context budget:** large (D-556), kept under 300K by giving all pack reading to sub-agents that return conclusions only; hand-off at about 200K (*Next session* below)

## Goal

Spensada is the owner's daily student attendance app for one SMP (QR scan at gate stations, leave and sick requests, recaps, WhatsApp notices). Adapt it into SIGRAK: map every concept and feature against SIGRAK, settle every conflict, decision, assumption and open question with the owner, and turn the result into SIGRAK decisions and ordered build tasks. No code changes in this task.

## Read first

- `docs/agent/CONTEXT.md`
- `docs/sources/spensada/README.md`, `01-domain-concepts.md`, `05-decisions-and-open-questions.md`, `02-features.md` (by sub-agents only), `06-mapping-template.md`
- `docs/agent/decisions/product.md`: D-339 (roles), D-522, D-523 (attendance by level), D-554 (pupil accounts), D-557…D-567 (configuration first)
- `docs/agent/decisions/domain.md`: D-456 (layer model)

Rules: `docs/sources/spensada/` stays as received; `reference/` is evidence only and is never copied into code.

## Output

- `docs/drafts/spensada-mapping.md`: the filled worksheet (EXISTS / EXTEND / NEW / CONFLICT / DROP)
- `D-600…` entries in `docs/agent/decisions/<area>.md`, counts in `DECISIONS.md`
- The interview table below
- Build tasks `RS-90…` in `BACKLOG.md`, in the pack's order adapted to SIGRAK

## Parts

1. **Mapping** — sub-agents read the pack and SIGRAK's docs and decisions and fill the worksheet; they return the conflicts and open points only.
2. **Interview** — `sigrak-interview` rounds until nothing is open: every CONFLICT, every Spensada decision that does not fit SIGRAK, every assumption and open question, scope and release placement, school rules that become settings (D-557).
3. **Record** — decisions, interview table, build tasks.
4. **Review** — `qa` (medium tier), CI green, merge `origin/main`; the owner merges.

## Done when

- [ ] `docs/drafts/spensada-mapping.md` complete, every row with a fit
- [ ] Every conflict and open point answered by the owner and recorded as a decision
- [ ] Build tasks in `BACKLOG.md`
- [ ] `qa` review in the PR body, CI green

## Interview answers

| Round | Question | Answer | Decision |
|---|---|---|---|

## Result

Filled in on finish.
