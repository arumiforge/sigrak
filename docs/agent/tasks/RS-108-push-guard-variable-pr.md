# RS-108 — Push guard: block merges that name the PR through a shell variable

- **Phase:** R
- **Status:** in-progress
- **Tier:** low (process file, no product, code or data change; D-542)
- **Owner:** igi/nice-cannon-q9nb6t
- **Agents and skills:** orchestrator only (`.claude/hooks/` is a process file, D-543); skills `sigrak-session`, `sigrak-interview`
- **Approver:** owner (process, D-541)
- **Approving PR:** this task's PR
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

- [ ] `gh api -X PUT …/pulls/<any segment>/merge` and `…/ccr/auto_merge` are refused for `$n`, `${n}`, `"$n"`, `$(…)`, backticks and `$((…))`
- [ ] GET calls such as `gh api repos/…/pulls/$n` and `…/pulls/$n/merge` without PUT still pass
- [ ] `python3 .claude/hooks/test_push_guard.py` passes
- [ ] Owner's answer on merges asked for in chat recorded

## Interview

| Question | Answer | Decision |
|---|---|---|
| May an agent merge when the owner asks for it in chat? | — | — |

## Result

—
