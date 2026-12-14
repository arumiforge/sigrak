# RS-101 — Owner decision round (December 2026)

- **Phase:** R
- **Status:** in-progress
- **Tier:** low (docs only, D-542)
- **Owner:** rs/owner-decision-round
- **Agents and skills:** orchestrator; `sigrak-session`, `sigrak-interview`; Explore sub-agents for reading
- **Approver:** owner (D-541)
- **Approving PR:** the PR of branch `rs/owner-decision-round` (D-544)
- **Depends on:** —
- **Can run in parallel with:** RS-74 part d (#160, no shared files besides the agent files)
- **Context budget:** medium (100–200K); heavy reading goes to sub-agents (D-556)

## Goal

Put every item that waits on the owner in one list, interview the owner in short rounds, and record each answer as a decision, in the item's task file and in PROGRESS and BACKLOG.

## Read first

- `docs/agent/PROGRESS.md` (review and blocked rows), `docs/agent/BACKLOG.md` (open owner questions), `docs/drafts/open-questions.md`
- `docs/agent/decisions/product.md`: open decisions D-568…D-579
- `docs/agent/tasks/RS-61-owner-review-round.md`

## Output

- Decisions D-650…D-679 in their area files; confirmed decisions in place
- Task files of the items answered; `PROGRESS.md`, `BACKLOG.md`

## Interview

| # | Item | Question | Answer | Recorded as |
|---|---|---|---|---|

## Done when

- [ ] Owner list given and order agreed
- [ ] Every answer recorded (decision, task file, PROGRESS, BACKLOG)
- [ ] Answers for files held by other open PRs noted in this PR's body

## Result

Filled in on finish.
