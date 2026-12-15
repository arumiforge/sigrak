# RS-110 — Push-guard test in CI

- **Phase:** RS
- **Status:** done
- **Tier:** low (CI workflow only; no app code, data or permissions change, D-542)
- **Owner:** rs/rs-110-push-guard-ci
- **Agents and skills:** orchestrator, `devops`; `sigrak-session`, `sigrak-review` (D-540)
- **Approver:** owner (D-541)
- **Approving PR:** #187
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

- [x] Workflow runs on pull requests (and pushes to `main`) with a `paths` filter on `.claude/hooks/**` and the workflow file itself
- [x] Actions pinned to full commit SHAs, `permissions: contents: read`, checkout without persisted credentials
- [x] The test passes locally and the new job runs green on this PR

## Result

- `.github/workflows/push-guard.yml` (new, by `devops`): job "Push guard tests" on `pull_request` and `push` to `main` with a `paths` filter on `.claude/hooks/**` and the workflow file, plus `workflow_dispatch`; `permissions: contents: read`, checkout pinned to the full SHA (v7.0.1) without persisted credentials, runner Python (the test uses the standard library only), 5-minute timeout, superseded PR runs cancelled.
- `python3 .claude/hooks/test_push_guard.py` passes locally (2 tests, OK) and in CI on #187 (Push guard tests green at `e4bd3cea`).
- Review: low tier, CI only (D-542). Approving PR: #187, the owner's merge approves it (D-544).
- No open questions; no follow-ups. Not done: adding the job as a required check (no ruleset on the free plan, D-428).
