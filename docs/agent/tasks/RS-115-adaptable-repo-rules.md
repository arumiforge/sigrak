# RS-115 — SIGRAK's repository rules as a starter for other repositories

- **Phase:** R (side task)
- **Status:** todo
- **Tier:** low (docs only, D-542)
- **Owner:** —
- **Agents and skills:** orchestrator (process files and `.claude/agents/`), `technical-writer` for the draft
- **Approver:** owner (D-541)
- **Approving PR:** —
- **Depends on:** —
- **Can run in parallel with:** RS-114 (different files)
- **Context budget:** small (under 100K)

## Goal

One English Markdown document another repository's session can follow to adopt SIGRAK's repository rules, without SIGRAK's product content and without the role agents and skills.

## Read first

- `CLAUDE.md`, `docs/agent/WORKFLOW.md`, `docs/templates/TASK.md`
- `docs/agent/decisions/process.md`: D-148, D-433, D-540…D-545, D-556, D-624, D-672
- `.githooks/`, `.github/workflows/commit-policy.yml`, `push-guard.yml`, `pr-footer.yml`, `.github/pull_request_template.md`, `.claude/settings.json`, `.claude/hooks/` (names and purpose only)

## Output

- `.claude/agents/*.md` (all 13): add `model: inherit` and `effort: high` to the frontmatter (D-672), and a line that the run stays under 150K and stops at about 120K with what is done and left (D-556); check that the Agent tool picks them up (a role agent run reports the coordinator's model).
- Context budget (D-556), this task owns `.claude/settings.json` for it: `autoCompactWindow` 200000; the 200K coordinator cap, hand-off at about 160K and sub-agent cap of 150K in `CLAUDE.md`, `docs/agent/WORKFLOW.md`, `docs/agent/session-prompt.md`, `docs/templates/TASK.md` and `.claude/skills/sigrak-session/SKILL.md`.

- `docs/drafts/repo-rules-starter.md`: what to copy and how to adapt it: `CLAUDE.md` skeleton (start of session, no AI attribution, one branch, commits, language table, token budget), `docs/agent/` layout (CONTEXT, PROGRESS, BACKLOG, WORKFLOW, decisions split by area, task template), risk tiers and reviews, claim by early PR, git hooks and the `commit-policy`, `push-guard` and `pr-footer` workflows, `.claude/settings.json` and hooks (session start, push guard), with the files to copy listed by path and the SIGRAK-only parts marked to leave out.
- The sub-agent rule (D-672) and the token caps (D-556) in the starter: role agents with `model: inherit` and `effort: high`, no smaller built-in agents for task work.
- Left out on purpose: the `sigrak-*` skills and the role agents in `.claude/agents/`; the document names them once as optional and says the other repository adds its own only when it needs them.

## Done when

- [ ] The document stands alone (no SIGRAK product terms, no secrets, no emails)
- [ ] Each copied file is listed with what to change in it
- [ ] Every file in `.claude/agents/` has `model: inherit` and `effort: high`
- [ ] No file still says 250K, 300K or a hand-off at 200K
- [ ] CI green

## Result

—
