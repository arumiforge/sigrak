# RS-110 — Push-guard test in CI

- **Phase:** RS
- **Status:** in-progress
- **Tier:** low (CI workflow only; no app code, data or permissions change, D-542)
- **Owner:** rs/rs-110-push-guard-ci
- **Agents and skills:** orchestrator, `devops`; `sigrak-session`, `sigrak-review` (D-540)
- **Approver:** owner (D-541)
- **Approving PR:** this task's PR
- **Depends on:** RS-109
- **Can run in parallel with:** RS-77, RS-104, RS-106, RS-46, RS-81, RS-66, RS-69, RS-103 (no shared files)
- **Context budget:** small (under 100K)

## Goal

Run `python3 .claude/hooks/test_push_guard.py` in CI on every PR that changes `.claude/hooks/`, so a guard change that breaks the sample commands cannot merge unnoticed (D-624).

## Read first

- `docs/agent/decisions/process.md`: D-624
- `docs/agent/tasks/RS-109-push-guard-variable-pr.md` (Result)
- `.github/workflows/boundaries.yml` (pinning and permissions style)

## Output

- `.github/workflows/push-guard.yml` (new). `ci.yml`, the other workflows and `.claude/hooks/` stay unchanged.

## Done when

- [ ] Workflow runs on pull requests (and pushes to `main`) with a `paths` filter on `.claude/hooks/**` and the workflow file itself
- [ ] Actions pinned to full commit SHAs, `permissions: contents: read`, checkout without persisted credentials
- [ ] The test passes locally and the new job runs green on this PR

## Result

Filled in on finish.
