# RS-108 — Push guard: block merges that name the PR through a shell variable

- **Phase:** R
- **Status:** done
- **Tier:** low (process file, no product, code or data change; D-542)
- **Owner:** igi/nice-cannon-q9nb6t
- **Agents and skills:** orchestrator only (`.claude/hooks/` is a process file, D-543); skills `sigrak-session`, `sigrak-interview`
- **Approver:** owner (process, D-541)
- **Approving PR:** [#172](https://github.com/arumiforge/sigrak/pull/172)
- **Depends on:** RS-59 (D-624)
- **Can run in parallel with:** everything that does not touch `.claude/hooks/push-guard.py`
- **Context budget:** small (under 100K)

## Goal

`.claude/hooks/push-guard.py` matched the merge endpoint with `pulls/\d+/(?:merge|ccr/auto_merge)`, so a merge whose PR number is a shell variable (`for n in 166 167; do gh api -X PUT repos/…/pulls/$n/merge; done`) went through. This happened in RS-61 part c on 2026-12-14 (#166, #167, #168, #171 merged from a loop after the owner asked; a later literal `pulls/163/merge` was refused). Make the guard match any path segment in place of the number, keep read-only calls open, add a test, and settle with the owner whether a chat request lets an agent merge.

## Read first

- `.claude/hooks/push-guard.py`
- `docs/agent/decisions/process.md`: D-541, D-543, D-624

## Output

- `.claude/hooks/push-guard.py` (pattern for the PR segment)
- `.claude/hooks/test_push_guard.py` (new; no push-guard test existed)
- `docs/agent/decisions/process.md` (D-624, and D-541 if the owner's answer changes it), and the lines that say "unless the owner asks" if the answer requires it

## Done when

- [x] `gh api -X PUT …/pulls/<any segment>/merge` and `…/ccr/auto_merge` ask (no longer pass) for `$n`, `${n}`, `"$n"`, `$(…)`, backticks and `$((…))`
- [x] GET calls such as `gh api repos/…/pulls/$n` and `…/pulls/$n/merge` without PUT still pass
- [x] `python3 .claude/hooks/test_push_guard.py` passes
- [x] Owner's answer on merges asked for in chat recorded

## Interview

| Round | Question | Answer | Decision |
|---|---|---|---|
| 1 | May an agent merge when the owner asks for it in chat? (D-541 said never; `CLAUDE.md` and `WORKFLOW.md` said "unless the owner asks") | Yes, through a permission prompt for each merge command | D-541, D-624 rewritten |

## Result

- `push-guard.py`: the PR segment of the merge and auto-merge paths is any path segment (`pulls/[^/\s]+/…`), and `$((…))` is read as one substitution, so `$n`, `${n}`, `"$n"`, `$(…)`, backticks, arithmetic and `{n}` all count; GETs, PATCH on a PR and `DELETE …/ccr/auto_merge` stay open.
- Owner's answer: an agent may merge a PR the owner asked for, one prompt at a time. PR merges (`gh pr merge`, REST merge and auto-merge, GraphQL `mergePullRequest` and `enablePullRequestAutoMerge`) now return `ask` instead of refusing; a refusal anywhere in the same command still wins. GraphQL ref writes, writes to `refs/heads/main`, the merges API and the contents API on `main` stay refused. D-541 and D-624 rewritten; `CLAUDE.md`, `WORKFLOW.md`, the orchestrator, `sigrak-session`, `sigrak-visual` and the handbook follow. `AGENTS.md` keeps "never merge" for Codex.
- `test_push_guard.py` (new, 50 sample commands plus bare pushes on a task branch and on `main`) passes; against the old guard 19 cases fail (the variable forms were allowed, the literal merges refused).
- Approving PR: [#172](https://github.com/arumiforge/sigrak/pull/172).
- Follow-up: RS-109 (low, devops) runs the test in CI.
