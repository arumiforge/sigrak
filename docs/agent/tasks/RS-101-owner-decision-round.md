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
| 1 | RS-07, RS-16 | Close both? | Yes | PROGRESS rows deleted |
| 1 | RS-09 | Minutes before failover to `sigrak-2` | 15 minutes | D-652; `docs/server/runbook-insiden.md` |
| 1 | RS-06 | Retention of contact-form data | 12 months after the reply | D-650 (product, see below); privacy §7 |
| 1 | RS-06 | Retention of Acara registrations | 12 months after the event | D-650; privacy §7 |
| 1 | RS-06 | Retention of rate-limit IP data | 24 hours | D-650; privacy §7 |
| 1 | RS-06 | Game kelas trial as a setting? | Yes, console setting, default 7 days | D-651 (product, see below) |
| 1 | RS-06 | Default school trial at sign-up | 30 days (console setting) | D-651 |
| 1 | RS-42 | Close after the reboot check on `sigrak-1`; keep balloon blocked? | Owner checks; close; keep blocked | D-497 confirmed in place |
| 1 | RS-55 Q13 | Fetch the official PDFs? | Yes, the owner downloads later | RS-102; RS-55 done |

## Decisions waiting for `product.md`

`docs/agent/decisions/product.md` is held by the open PR #160 (RS-74 part d). These entries go to the bottom of `product.md` once #160 is merged (this PR, rebased), and are listed in this PR's body until then.

### D-650 — Retention of public-site form data
Accepted · 2026-12-14 · RS-06, RS-101 · owner's choice (interview 2026-12-14)
Contact-form messages are kept 12 months after the reply, Acara registrations 12 months after the event, and the IP data used for form rate limits 24 hours; then they are deleted (privacy policy §7).
Reason: enough for follow-up with schools and the next year's events, no longer than needed under UU PDP.

### D-651 — Trial lengths are console settings
Accepted · 2026-12-14 · RS-06, RS-101 · owner's choice (interview 2026-12-14) · refines D-159
The Game kelas trial of D-159 becomes a console setting with a default of 7 days (still once per teacher). The default school trial at sign-up (`trial.default_days`) is 30 days. Public pages name no fixed number for the school trial.
Reason: both can change without a release (D-557); 30 days covers one cycle of lesson plans and assessment.

## Done when

- [ ] Owner list given and order agreed
- [ ] Every answer recorded (decision, task file, PROGRESS, BACKLOG)
- [ ] Answers for files held by other open PRs noted in this PR's body

## Result

Filled in on finish.
