# RS-124 — Faster CI for Markdown-only PRs

- **Phase:** R (side task)
- **Status:** done
- **Tier:** medium (D-542): CI decides which checks guard a merge
- **Owner:** claude/rs-124-ci-markdown-only
- **Agents and skills:** `devops` (workflow), `qa` (review), `sigrak-review`
- **Approver:** developer (DevOps; D-541); the owner merges
- **Approving PR:** #212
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

- [x] On a PR whose diff (base to head) holds only `*.md` files, the `app` job keeps its name and runs only install and `format:check`, skipping lint, typecheck, audit, Typst, tests and build.
- [x] Any other file in the diff (`docs/data/`, JSON, YAML, code), and every push to `main`, runs the job in full. No `paths-ignore`.
- [x] `check`, gitleaks and Trivy are unchanged.
- [x] Shown working with a Markdown-only test and a code test (run links in the PR); the test commits are gone before review.
- [x] qa report in the PR.

## Result

- **How:** checkout fetches depth 2; a *Change scope* step runs `git diff --name-only --no-renames -z HEAD^1 HEAD` on the PR's merge commit (no API call, no new action). If every file ends in `.md`, the seven heavy steps (environment, lint, typecheck, audit, Typst, tests, build) are skipped; install and `format:check` run. A push, a missing second parent, an empty or failed diff, renames, `.MD` or `.mdx` all run in full. Postgres and Redis still start (job-level services, a few seconds).
- **Proof:** a throwaway PR into a test base carrying this `ci.yml` (trigger widened to that base): Markdown-only diff 1 min 15 s with only install and format check; after a `.ts` change 11 min 12 s, every step run. Both green. Test PR #214 closed; the task branch never held test commits.
- **Note:** Prettier ignores `docs` and `*.md` (`.prettierignore`), so on the fast path `format:check` checks no changed file; it proves the install works. A Markdown check would be a separate task.
- **Review:** qa passed with notes (PR body).
