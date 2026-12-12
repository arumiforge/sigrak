# RS-57 — Lighter session start and decision log split

- **Phase:** R (side task)
- **Status:** done
- **Tier:** medium (D-542)
- **Owner:** igi/epic-franklin-3ygdr3
- **Agents and skills:** `sigrak-session`; a separate reviewer sub-agent on the diff (the `qa` role until RS-58 lands)
- **Approver:** owner (process and docs, D-541)
- **Approving PR:** #127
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

- [x] Start reading (`CLAUDE.md` + `CONTEXT.md` + `PROGRESS.md`) at about 21 KB; hard rules in `CLAUDE.md` unchanged
- [x] Every decision ID in exactly one area file, text unchanged except D-433
- [x] No reference to `DECISIONS.md` left that has become wrong
- [x] Reviewer report in the PR body
- [x] CI green

## Result

Done in PR #127 (tier medium; the owner's merge approves it).

**Session-start reading** (`CLAUDE.md` + `docs/agent/CONTEXT.md` + `docs/agent/PROGRESS.md`, bytes, `wc -c`):

| File | Before (`main` at `b33a4d5f`) | After |
|---|---|---|
| `CLAUDE.md` | 7,597 | 6,275 |
| `docs/agent/CONTEXT.md` | 11,939 | 4,796 |
| `docs/agent/PROGRESS.md` | 26,703 | 8,747 |
| **Total** | **46,239** | **19,818** |

RS-56 quoted about 43 KB; the rows it added brought the start to 46 KB before this task. Target about 21 KB: met.

- `CLAUDE.md`: both hard-rule sections byte for byte unchanged; stack summary dropped (in `CONTEXT.md`), Fondasi, language and working-style text condensed with links; start step lists the open PRs.
- `CONTEXT.md`: summary only; the full product paragraph, doc map, stack and infrastructure text moved verbatim to `docs/agent/context-details.md`.
- `PROGRESS.md`: in progress, review and blocked, next five; handoff notes shortened. `docs/agent/BACKLOG.md` holds the other 37 open tasks, the remaining work and the open owner questions. Deleted as finished: RS-43 (details in the RS-60 row), RS-44, RS-49, RS-56, P5-01, P5-02.
- Decision log: 440 entries in `docs/agent/decisions/` (product 218, domain 88, stack 54, operations 45, process 35), text unchanged except D-433, rewritten for the folder. Areas set by four classifier agents with a second-opinion pass and a manual check (D-401 → domain; D-407 → stack; D-428 → operations, so D-424…D-432 sit together). `DECISIONS.md` is the guide (files, how to find, add and change entries) and keeps *Removed IDs* unchanged.
- References: `CLAUDE.md`, `WORKFLOW.md`, `sigrak-session`, `docs/server/`, the handbook (index and README), `docs/fondasi/` SIGRAK notes, drafts, open task files, and three final docs with their translations and rebuilt PDFs (`developer-handbook`, `product-concept`, `ifp-classroom`). Left as they are: `docs/sources/`, `docs/fondasi/decisions.md`, `docs/fondasi-audit.md` and finished task files (history; the guide resolves their IDs).
- `WORKFLOW.md`, `sigrak-session`, `docs/templates/TASK.md`: tier, agents and skills, approver by role and approving PR fields; open-PR check at start; claim by early PR; review by tier; the PR sets `done` and deletes the row.

Review: a separate reviewer (content and process lenses, each finding checked by another agent) on the diff, this file and D-433, D-540…D-547; report in the PR body. All confirmed findings fixed.

Follow-ups: none. R0-03 is `todo` in its file but listed nowhere; left for the owner's review round.
