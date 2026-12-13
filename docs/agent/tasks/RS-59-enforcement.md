# RS-59 — Enforcement: permission rules, PR template, ruleset guide

- **Phase:** RS
- **Status:** in-progress
- **Tier:** medium (D-542)
- **Owner:** rs/rs-59-enforcement
- **Agents and skills:** orchestrator (main session), `qa` review; skills `sigrak-session`, `sigrak-interview`, `sigrak-review`
- **Approver:** developer (process and tooling, D-541); the owner sets the ruleset from the guide
- **Approving PR:** — (this task's PR)
- **Depends on:** RS-58
- **Can run in parallel with:** RS-73 part d, RS-46 part a (no shared files)
- **Context budget:** small (under 100K); the review runs as a separate `qa` agent (D-556)

## Goal

Put D-543 into tools: Claude Code permission rules that stop pushes to `main` and force pushes and ask before writes under `docs/sources/`, a PR template with the fields of D-541 and D-542, and an owner guide for the GitHub ruleset on `main`. The normal agent flow (branch, push the task branch, open a PR through `gh api`) must keep working.

## Read first

- `docs/agent/decisions/process.md`: D-540…D-544; `docs/agent/decisions/operations.md`: D-428
- `.claude/settings.json`, `.claude/hooks/agent-scope.py`, `.github/workflows/ci.yml`, `commit-policy.yml`, `pr-footer.yml`

## Output

- `.claude/settings.json` (permission rules and a push guard hook)
- `.claude/hooks/` (push guard)
- `.github/pull_request_template.md`
- Owner guide in Indonesian for the ruleset on `main`

## Interview answers

| Round | Question | Answer | Decision |
|---|---|---|---|
| 1 | When is the ruleset on `main` set (private repo needs a paid plan, D-428)? | Not set; the guide is written for later | D-620 |
| 1 | May the owner bypass the ruleset in an emergency? | No bypass | D-620 |
| 1 | Must a branch be up to date with `main` before merging? | Yes (recommended) | D-620 |
| 1 | Does every session run as the orchestrator? | Yes (recommended) | D-621 |

## Plan

1. `.claude/hooks/push-guard.py` and the permission rules plus `"agent": "orchestrator"` in `.claude/settings.json`; test with sample commands.
2. `.github/pull_request_template.md`.
3. `docs/server/aturan-cabang-main.md` (Indonesian, D-419), linked from `docs/server/README.md`.
4. `qa` review as a separate agent; report in the PR body.

## Done when

- [ ] Owner choices recorded as D-… entries (interview)
- [ ] Permission rules and guard in `.claude/settings.json`; tested: push to `main`, force push and writes under `docs/sources/` are stopped or asked, a task branch push and `gh api` PR still work
- [ ] PR template with tier, task, decisions, checks, review section and screenshots; no AI attribution
- [ ] Owner guide for the ruleset
- [ ] `qa` report in the PR

## Result

Filled in on finish.
