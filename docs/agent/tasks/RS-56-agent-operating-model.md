# RS-56 — Agent operating model: review of the owner's Master Specification v1.1

- **Phase:** R (side task)
- **Status:** done
- **Owner:** nty/cool-fermat-3opdz4
- **Depends on:** —
- **Can run in parallel with:** every other task (touches only the files below)

## Goal

Review the owner's *Master Agent Development Specification v1.1* (multi-agent development under human control, kept outside the repository) against how SIGRAK works today, interview the owner in Indonesian on every point, record the answers as decisions and plan the follow-up work in phases.

## Read first

- `CLAUDE.md`, `docs/agent/CONTEXT.md`, `docs/agent/PROGRESS.md`, `docs/agent/WORKFLOW.md`
- `docs/agent/DECISIONS.md`: D-006, D-112, D-113, D-433, D-442, D-447, D-485, D-517

## Output

- `docs/agent/DECISIONS.md`: D-540…D-547; D-112 and D-113 rewritten in place
- This file (interview summary, plan, pilot measures)
- `docs/agent/PROGRESS.md`: rows RS-56…RS-63, RS-43 and RS-45 notes, handoff note
- `docs/handbook/index.html`: section 14 panel on how the team and agents work (v6)

## Done when

- [x] Owner answered every question (8 rounds, 2026-12-12)
- [x] Decisions recorded; follow-up tasks in `PROGRESS.md`
- [x] Handbook updated

## Findings that drove the interview

- Ten items waited in `review` for one person.
- No independent review step; the session that wrote a change also judged it.
- Rules lived in prose only; branch protection could not be read and no ruleset existed.
- The handbook's "Built" labels still cite the removed Laravel build (RS-43).
- A session read about 43 KB (about 11K tokens) before work started.
- Claims were pushed to task branches, so sessions on other Claude accounts could not see them; 32 commits to `PROGRESS.md` and 29 merges of `origin/main` into branches since 2026-12-01.
- Approvals named no commit.

## Interview answers (owner, 2026-12-12)

| Round | Question | Answer | Decision |
|---|---|---|---|
| R1 | People in the process | Owner, developer, Tim Validasi SIGRAK | D-541 |
| R1 | Agent shape | 13 role agents | D-540 |
| R1 | Independent review | Medium and high tiers | D-542 |
| R1 | Language | Keep the Indonesian exceptions (D-002, D-156, D-419) | D-540 |
| R2 | Who approves | Split by area (owner, developer, Tim Validasi) | D-541 |
| R2 | Who merges | Owner only | D-541 |
| R2 | How agents run | Orchestrator calls the role agents | D-540 |
| R2 | When Tim Validasi reviews | Later, in the app's console | D-547 |
| R3 | Rollout of agents | All 13 at once, short files | D-540 |
| R3 | Write rights | Strict scope per role | D-540, D-543 |
| R3 | Developer approval | CODEOWNERS wanted; not possible while the developer uses the owner's GitHub account, so a role line in the PR until then | D-541 |
| R3 | Console Validator | Built at the start of R5, before P5-04 | D-547 |
| R4 | Risk tiers | Four tiers | D-542 |
| R4 | Separate reviewer agents | No; folded into `qa`, `security`, `business-analyst` | D-540 |
| R4 | Enforcement | Ruleset on `main`, permission rules, PR template, CI tier check after the pilot | D-543 |
| R4 | Task store | Markdown, trimmed (after comparing Markdown, GitHub Issues and Plane on cost, tokens and cross-account use) | D-544 |
| R5 | Session start | Trim all three start files | D-545 |
| R5 | Feature inventory | Yes; absorbs RS-43 | D-546 |
| R5 | Pending data | Owner validates now; Tim Validasi re-checks later | D-547 |
| R5 | Codex | Stays for visual assets | D-540 |
| R6 | Pilots | Feature inventory, then RS-45 | plan below |
| R6 | Real data in production | None yet | D-547 |
| R6 | The specification file | Stays outside the repository | D-540 |
| R6 | Decision log | Split by area | D-545 |
| R7 | Split shape | Folder of area files, `DECISIONS.md` as a guide, IDs unchanged | D-545 |
| R7 | Reviewer report | Section in the PR body | D-541, D-543 |
| R7 | When a task is `done` | Set in its PR; the merge approves | D-544 |
| R7 | Process skills | `sigrak-review`, `sigrak-interview` | D-540 |
| R8 | Developer's GitHub account | Uses the owner's account for now | D-541 |
| R8 | Rollout | Record first, build in later PRs | plan below |
| R8 | Other tasks | Keep running in parallel | plan below |
| R8 | Where the inventory lives | `docs/agent/`, no PDF | D-546 |

## Plan

Each phase is one or more tasks in `PROGRESS.md`; tasks in the same phase run in parallel.

1. **Record** (this task): D-540…D-547 and this plan.
2. **Groundwork:**
   - RS-57 (lighter start, decision log split, workflow and template fields). It moves many `PROGRESS.md` rows, so it should merge before the other PRs touch that file again.
   - RS-58 (13 agents and 2 skills; also checks whether a dynamic workflow can run the role agents from `.claude/agents/` and keeps their `tools` limits and the permission rules).
   - RS-61 (owner review round).
   - RS-59 (permission rules, PR template, ruleset guide) after RS-58, because both change `.claude/settings.json`.
3. **Pilots:**
   - Pilot 1, medium tier: RS-60, the feature inventory, run as a dynamic workflow (its prompt asks for one with the word `ultracode`), after RS-59 where possible.
   - Pilot 2, high tier: RS-45, the level-neutral schema. Both need RS-58. If RS-45 must start earlier, it follows D-542's high tier by hand.
4. **Pilot review** (RS-63): measures below, adjustments to agents and rules, CI tier check (D-543), and a D-… entry on when to use dynamic workflows.
5. **Console Validator** (RS-62) at the start of R5, before P5-04; then Tim Validasi re-checks the owner-checked data.

**Dynamic workflows until RS-63** (owner, 2026-12-12): ultracode is not turned on for whole sessions, because it runs every request as a workflow and uses far more tokens. A task made of many independent items (inventories, data checks against sources, review sheets) asks for a workflow in its own prompt. Design work and code that must stay in one line of reasoning (RS-58, RS-59, RS-45) run as normal sessions. Workflow agents follow the permission rules, so RS-59 should land before heavy use.

## Pilot measures (RS-63)

- Bytes read at session start (target about 21 KB).
- Time from the first PR commit to the merge.
- Review rounds per PR, and findings by `qa` and `security` before the merge.
- Defects found after the merge.
- Merge conflicts in `PROGRESS.md`.
- Write-scope blocks that stopped a legitimate change.
- Sessions per task, and tokens where the client shows them.
- Workflow against a normal session: tokens, time and findings of RS-60 (workflow) next to a comparable task without one; whether the workflow used the role agents and kept their limits (RS-58's finding).
- The owner's estimate of review time per PR.

## Result

Owner interview held on 2026-12-12 in eight rounds. Decisions D-540…D-547 recorded; D-112 and D-113 rewritten for the owner's interim sign-off. Follow-up tasks RS-57…RS-63 added; RS-43 folded into RS-60; RS-45 is pilot 2. Handbook v6 adds the working model to section 14.

Open:
- The owner sets the GitHub ruleset once RS-59's guide is merged.
- The developer gets an own GitHub account, which unlocks CODEOWNERS (D-541).
