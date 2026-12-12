# RS-58 — Role agents and process skills

- **Phase:** R (side task)
- **Status:** in-progress
- **Tier:** medium (D-542)
- **Owner:** igi/affectionate-sagan-yph5fv
- **Agents and skills:** none yet (this task creates them); `sigrak-session`; reviewer: the new `qa` agent on this PR's diff
- **Approver:** owner (process and docs, D-541)
- **Approving PR:** this task's PR
- **Depends on:** RS-56, RS-57
- **Can run in parallel with:** RS-61 (no shared files); RS-59 waits for this task

## Goal

Thirteen short role agents in `.claude/agents/` with a strict write scope each, and the process skills `sigrak-review` and `sigrak-interview` (D-540). Check in the installed Claude Code how agents are loaded, how the orchestrator runs as the main session, whether write scopes can be enforced per agent, and whether a dynamic workflow can run these agents within their limits.

## Read first

- `docs/agent/tasks/RS-56-agent-operating-model.md` (Plan)
- `docs/agent/decisions/process.md`: D-540, D-541, D-542 (D-543 for what RS-59 enforces)
- `docs/agent/decisions/domain.md`: D-447

## Output

- `.claude/agents/<role>.md` × 13
- `.claude/skills/sigrak-review/SKILL.md`, `.claude/skills/sigrak-interview/SKILL.md`
- This file (findings in *Result*); `docs/agent/PROGRESS.md` row and handoff note

Not touched: `.claude/settings.json`, `.github/`, `.claude/skills/sigrak-session/` (RS-59 does the enforcement).

## Done when

- [ ] 13 agent files: task, write paths, domain skills, tools; `qa` and `security` read and run checks only
- [ ] Reviewer functions inside `qa`, `security`, `business-analyst`; no session reviews its own change
- [ ] `sigrak-review` and `sigrak-interview` skills
- [ ] Findings on frontmatter, orchestrator as main session, per-agent write scopes and dynamic workflows recorded below
- [ ] `qa` run on this PR's diff, report in the PR body

## Result

Filled in on finish.
