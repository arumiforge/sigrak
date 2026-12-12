# RS-57 — Lighter session start and decision log split

- **Phase:** R (side task)
- **Status:** in-progress
- **Tier:** medium (D-542)
- **Owner:** igi/epic-franklin-3ygdr3
- **Agents and skills:** `sigrak-session`; a separate reviewer sub-agent on the diff (the `qa` role until RS-58 lands)
- **Approver:** owner (process and docs, D-541)
- **Approving PR:** —
- **Depends on:** RS-56
- **Can run in parallel with:** RS-58, RS-61 (no shared files; RS-57 merges first because it moves `PROGRESS.md` rows)

## Goal

Cut what a session reads at start from about 43 KB to about 21 KB, split the decision log by area, and bring the workflow, the session skill and the task template in line with D-544 and D-545.

## Read first

- `docs/agent/tasks/RS-56-agent-operating-model.md`
- D-433, D-540…D-547 (decision log)

## Output

- `CLAUDE.md`, `docs/agent/CONTEXT.md`, `docs/agent/PROGRESS.md` trimmed; details behind links
- `docs/agent/BACKLOG.md`: every open task that is not active
- `docs/agent/decisions/{product,domain,stack,operations,process}.md`; `docs/agent/DECISIONS.md` as the guide with *Removed IDs*; D-433 rewritten for the folder
- References to `DECISIONS.md` across the repository kept correct
- `docs/agent/WORKFLOW.md`, `.claude/skills/sigrak-session/SKILL.md`, `docs/templates/TASK.md`: new task fields, claim through an early PR, open-PR check at start, the PR sets `done`

Not touched: `.claude/agents/`, `.claude/settings.json`, `.github/` (RS-58, RS-59).

## Done when

- [ ] Start reading (`CLAUDE.md` + `CONTEXT.md` + `PROGRESS.md`) at about 21 KB; hard rules in `CLAUDE.md` unchanged
- [ ] Every decision ID in exactly one area file, text unchanged except D-433
- [ ] No reference to `DECISIONS.md` left that has become wrong
- [ ] Reviewer report in the PR body
- [ ] CI green

## Result

Filled in on finish.
