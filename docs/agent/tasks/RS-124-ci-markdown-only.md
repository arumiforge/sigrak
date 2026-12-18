# RS-124 — Faster CI for Markdown-only PRs

- **Phase:** R (side task)
- **Status:** in-progress
- **Tier:** medium (D-542): CI decides which checks guard a merge
- **Owner:** claude/rs-124-ci-markdown-only
- **Agents and skills:** `devops` (workflow), `qa` (review), `sigrak-review`
- **Approver:** developer (DevOps; D-541); the owner merges
- **Approving PR:** this task's PR
- **Depends on:** —
- **Can run in parallel with:** RS-119, RS-122, RS-123 (no shared files)
- **Context budget:** small (under 100K)

## Goal

The `app` job in `.github/workflows/ci.yml` runs in full on every PR, about 9 minutes, even when only Markdown changed (for example #208). Markdown-only PRs should finish in a minute or two without weakening any check on code.

## Read first

- `docs/agent/decisions/stack.md`: D-084 (CI); `docs/agent/decisions/operations.md`: D-428 (supply chain); `docs/agent/decisions/process.md`: D-542, D-623
- `.github/workflows/ci.yml`

## Output

- `.github/workflows/ci.yml`

## Done when

- [ ] On a PR whose diff (base to head) holds only `*.md` files, the `app` job keeps its name and runs only install and `format:check`, skipping lint, typecheck, audit, Typst, tests and build.
- [ ] Any other file in the diff (`docs/data/`, JSON, YAML, code), and every push to `main`, runs the job in full. No `paths-ignore`.
- [ ] `check`, gitleaks and Trivy are unchanged.
- [ ] Shown working with a Markdown-only test and a code test (run links in the PR); the test commits are gone before review.
- [ ] qa report in the PR.

## Result

Filled in on finish.

Throwaway line for the RS-124 test.
