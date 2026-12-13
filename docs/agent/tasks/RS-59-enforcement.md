# RS-59 — Enforcement: permission rules, PR template, ruleset guide

- **Phase:** RS
- **Status:** done
- **Tier:** medium (D-542)
- **Owner:** rs/rs-59-enforcement
- **Agents and skills:** orchestrator (main session), `qa` review; skills `sigrak-session`, `sigrak-interview`, `sigrak-review`
- **Approver:** developer (process and tooling, D-541); the owner sets the ruleset from the guide
- **Approving PR:** #145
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
| 1 | When is the ruleset on `main` set (private repo needs a paid plan, D-428)? | Not set; the guide is written for later | D-623 |
| 1 | May the owner bypass the ruleset in an emergency? | No bypass | D-623 |
| 1 | Must a branch be up to date with `main` before merging? | Yes (recommended) | D-623 |
| 1 | Does every session run as the orchestrator? | Yes (recommended) | D-624 |

## Plan

1. `.claude/hooks/push-guard.py` and the permission rules plus `"agent": "orchestrator"` in `.claude/settings.json`; test with sample commands.
2. `.github/pull_request_template.md`.
3. `docs/server/aturan-cabang-main.md` (Indonesian, D-419), linked from `docs/server/README.md`.
4. `qa` review as a separate agent; report in the PR body.

## Done when

- [x] Owner choices recorded as D-… entries (interview)
- [x] Permission rules and guard in `.claude/settings.json`; tested: push to `main`, force push and writes under `docs/sources/` are stopped or asked, a task branch push and `gh api` PR still work
- [x] PR template with tier, task, decisions, checks, review section and screenshots; no AI attribution
- [x] Owner guide for the ruleset
- [x] `qa` report in the PR

## Result

- `.claude/settings.json`: `agent: orchestrator`; deny rules for push to `main` and force push; ask for `Edit(/docs/sources/**)`; a `PreToolUse` Bash hook runs `.claude/hooks/push-guard.py` (D-624). Role write scopes stay in `.claude/hooks/agent-scope.py` (RS-58).
- The guard refuses push to `main` (refspecs, `HEAD`/`@` or a bare push while on `main`, wildcards, `--all`, `--mirror`, deletes), force push in every flag form, `gh pr merge`, `gh api` merges and auto-merge, GraphQL ref writes and contents writes on `main`; it reads shells, `eval`, substitutions, wrappers and piped here-documents, and asks before file writes under `docs/sources/`. 71 cases pass; a live `git push --dry-run --force` was refused, and the task branch push and the `gh api` PR edits worked.
- `.github/pull_request_template.md`: summary, task and tier, decisions, checks, screenshots, review section (D-541…D-543); no attribution.
- `docs/server/aturan-cabang-main.md`: ruleset settings and steps; not set while the plan is free (D-623, D-428).
- `qa`: review 1 changes needed (fixed), review 2 pass with notes (fixed); reports in PR #145.

Follow-ups: confirm in a cloud session that `Edit(/docs/sources/**)` prompts and that the `agent` setting takes effect; the owner sets the ruleset if the plan changes; RS-63 (CI tier check) and RS-50 (template lines).
