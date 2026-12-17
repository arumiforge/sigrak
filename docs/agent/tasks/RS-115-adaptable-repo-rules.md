# RS-115 — One home per rule, token caps, agent settings and the light starter

- **Phase:** R (side task)
- **Status:** todo
- **Tier:** low (docs only, D-542)
- **Owner:** —
- **Agents and skills:** orchestrator (process files, `.claude/agents/`, `.claude/settings.json`), `technical-writer` for `docs/drafts/repo-rules-light.md`
- **Approver:** owner (D-541)
- **Approving PR:** —
- **Depends on:** —
- **Can run in parallel with:** RS-114 (different files)
- **Context budget:** medium (100–200K); the search for repeated rules goes to a sub-agent that returns a list (file, line, rule, home)

## Goal

Each SIGRAK rule stands in one file and the others link to it (D-673); the token caps (D-556) and the sub-agent settings (D-672) are applied; the light rule set for other repositories is kept in the repository. SIGRAK's own procedure stays as it is.

## Read first

- `CLAUDE.md`, `docs/agent/WORKFLOW.md`, `docs/templates/TASK.md`
- `docs/agent/decisions/process.md`: D-148, D-433, D-540…D-545, D-556, D-624, D-672, D-673
- `docs/drafts/repo-rules-light.md` (the light rule set the owner was given on 2026-12-17)
- `.githooks/`, `.github/workflows/commit-policy.yml`, `push-guard.yml`, `pr-footer.yml`, `.github/pull_request_template.md`, `.claude/settings.json`, `.claude/hooks/` (names and purpose only)

## Output

- **One home per rule (D-673):** list every rule written in more than one of `CLAUDE.md`, `docs/agent/WORKFLOW.md`, `.claude/skills/sigrak-session/SKILL.md`, `docs/agent/session-prompt.md`, `docs/templates/TASK.md`, `.claude/agents/orchestrator.md` and `.github/pull_request_template.md` (known: attribution, merges, branch deletion, context budget, tiers and reviews). Keep each in its home (`CLAUDE.md` for hard rules, `WORKFLOW.md` for procedure) and replace the copies with a link or a one-line pointer. No rule changes meaning.
- **Token caps (D-556):** this task owns `.claude/settings.json` for it (D-543): `autoCompactWindow` 200000. Coordinator under 200K, hand-off at about 160K, sub-agent runs under 150K, written once in their home.
- **Agents (D-672, D-556):** every file in `.claude/agents/` gets `model: inherit` and `effort: high`, and one line that a run stays under 150K and stops at about 120K with what is done and left. Check that a role agent run reports the coordinator's model.
- **Light starter (D-673):** already saved as `docs/drafts/repo-rules-light.md` by the PR that created this task; `technical-writer` updates it only if this task changes a rule it carries (token caps, agent settings).

## Done when

- [ ] Each rule has one home; the copies link to it
- [ ] The starter stands alone (no SIGRAK product terms, no secrets, no emails)
- [ ] Every file in `.claude/agents/` has `model: inherit` and `effort: high`
- [ ] No file still says 250K, 300K or a hand-off at 200K
- [ ] CI green

## Result

—
