# RS-101 — Owner decision round (December 2026)

- **Phase:** R
- **Status:** done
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
| 2 | D-571 | Approval switch on from the start? | Yes, on | Confirm D-571 (product.md, see below) |
| 2 | D-578 | Who edits the power matrix? | **Only Pemilik** (changes the default: Admin gets no `access.manage`) | Rewrite D-578; code change RS-104 |
| 2 | D-570 | Unset quotas and prices ship as "no cap" or today's code value? | Yes; the owner fills them before launch | Confirm D-570; RS-103 |
| 2 | D-574 | Exam on a national holiday | **Warning only** (changes the default of D-574; D-260 becomes a warning by default) | Rewrite D-574; code change RS-104 |
| 2 | D-573 | Calendar layer proposals still wait for Pemilik? | Yes | Confirm D-573 |
| 2 | D-573 | Scheduling horizon | 12 months | Confirm D-573 |
| 2 | D-569 | Pemilik email only for "Darurat" requests | Yes | Confirm D-569 |
| 2 | D-568…D-579 | All other defaults | Accepted as they stand | D-568, D-569, D-570, D-571, D-572, D-573, D-574, D-578, D-579 → Accepted |
| 3 | P4-22, RS-15 data, D-368 | Review sheets in `docs/drafts/owner-review/` | Approved as proposed (details in the RS-61 task file) | RS-61 interview (parts b, c) |
| 4 | R3-10, D-431 | Mail settings from the console? | All of them from the console, the SMTP password as an encrypted secret | D-431 rewritten; RS-106 |
| 4 | R3 | Secret scanning with push protection; CSP reports to GlitchTip | Both adopted | D-653; `docs/server/rekomendasi-tambahan.md` |
| 4 | P4-01 | Restart Buku Induk? When? | Yes, in v1, after RS-91; add-on per D-158 stays; KGB and kepangkatan history included | D-654 (product, see below); P4-01 task file |
| 4 | P4-01 | Homeroom teachers see Buku Induk without NIK? | Yes | P4-01 task file, draft |
| 4 | P4-01 | Required local Buku Induk layout? | None; SIGRAK layout | P4-01 task file, draft |
| 4 | P4-01 | Dapodik sample exports | The owner sends them later | RS-105 |
| 4 | D-144 | e-Rapor layout timing | Stays after the Asesmen slice | D-144 unchanged; open-questions row removed |
| 4 | SK 9941/2025 | Keep looking for an official copy? | No, the copies suffice (D-622) | open-questions row removed |
| 4 | Fondasi | Staff console host and agent file layout exception | Record it | D-655 |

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

### D-654 — Buku Induk and Dapodik sync in v1
Accepted · 2026-12-14 · P4-01, RS-101 · owner's choice (interview 2026-12-14) · replaces D-161, keeps D-158
Buku Induk, file-based Dapodik sync and KGB and kepangkatan history are in v1, as the add-on of D-158. They are built in R5 right after the pupil data task RS-91, on the design draft `docs/drafts/buku-induk-dapodik.md` (P4-01). Homeroom teachers may view their own pupils' Buku Induk pages read-only, without NIK. SIGRAK uses its own Buku Induk layout; no local office requires one.
Reason: schools need the master record from the start, and it shares the pupil and class tables of RS-91.
When filed, D-161 moves to *Removed IDs* in `DECISIONS.md` as `D-161 → D-654`.

### Status changes for D-568…D-579 (owner, round 2)

- D-568, D-569, D-570, D-571, D-572, D-573, D-579: status line becomes `Accepted · 2026-12-14 · … · owner confirmed the default (RS-101 interview)`; text unchanged.
- D-574: Accepted with one change: an exam on a national holiday gives a warning by default instead of being refused; the setting can still switch it to "refuse". D-260 follows (refuse → warning by default).
- D-578: Accepted with one change: only Pemilik edits the power matrix. Admin gets no `access.manage`; the "changes by non-Pemilik wait for Pemilik" and "a non-Pemilik's `access.manage` must reach every school" rules go. Pemilik can still grant `access.manage` to another role later through the matrix.

## Done when

- [x] Owner list given and order agreed
- [x] Every answer recorded (decision, task file, PROGRESS, BACKLOG)
- [x] Answers for files held by other open PRs noted in this PR's body

## Result

Approving PR: #161 (the owner's merge approves it, D-544).

- Four rounds on 2026-12-14: quick closures, the configuration defaults D-568…D-579, the P4-22 and RS-15 data reviews, server and deferred items.
- Filed: D-652 (failover 15 min), D-653 (secret scanning, CSP reports), D-655 (Fondasi exception); D-431 rewritten (mail from the console); D-497 and D-144 confirmed.
- Waiting for `product.md` (held by #160): D-650, D-651, D-654 and the D-568…D-579 status changes above; filed by RS-107 after #160 merges.
- Closed: RS-06, RS-07, RS-09, RS-16, RS-42, RS-55; open-questions rows for e-Rapor and SK 9941/2025. P4-01 unblocked.
- New: RS-102 (owner PDFs), RS-103 (quota and price sheet), RS-104 (D-578 and D-574 code), RS-105 (owner Dapodik samples), RS-106 (mail settings in the console), RS-107 (file the product decisions).
- Next: RS-61 part b and c data PRs, RS-107, RS-104.
