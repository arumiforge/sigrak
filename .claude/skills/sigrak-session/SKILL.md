---
name: sigrak-session
description: Start and end every work session in the SIGRAK repository the same way across Claude accounts — sync, git identity and hooks, read CLAUDE.md, docs/agent/CONTEXT.md and docs/agent/PROGRESS.md, claim a task on its own branch, record decisions, hand off by updating PROGRESS.md and the task file. Use at the start of every session and before ending one (or when the context is getting long).
---

# Session start and handoff

Follows SIGRAK's copy of Fondasi's agent workflow (`docs/fondasi/agent-workflow.md`), adapted to SIGRAK's own layout in `docs/agent/` (`WORKFLOW.md` has the details).

## Start
1. `git fetch origin && git status && git log --oneline -5 origin/main`
2. Git identity and hooks (`.claude/hooks/session-start.sh` does this; check before the first commit):
   `git config --local user.name "Arumi Studios"`, `git config --local user.email "arumiforge@gmail.com"`,
   `git config --local core.hooksPath .githooks`
3. Environment: Node 26 for the app at the repository root (cloud sessions: `.claude/cloud/setup.sh`, `docs/agent/cloud-environment.md`);
   `scripts/docs-pdf/` only for developer PDFs. Fondasi rules, docs and skills are SIGRAK's own copies (`docs/fondasi/`,
   `.claude/skills/sigrak-*`, D-490); the Fondasi repository is opened only for an update check on request
   (`docs/agent/fondasi-check.md`).
4. Read `CLAUDE.md` → `docs/agent/CONTEXT.md` → `docs/agent/PROGRESS.md` → your task file in `docs/agent/tasks/`.
   Read `docs/agent/DECISIONS.md` only when a choice touches an earlier decision, and then search it by ID or keyword instead of reading it whole.
5. Claim the task in `PROGRESS.md` (`in-progress`, owner label), on a branch `<phase>/<task-id>-<slug>` unless you were
   given one; never use another session's branch. Commit and push the claim first.
6. Tell the user where things stand and what you will do. Never check repository visibility or ask the owner
   to confirm it (D-441).

## During
- Context window: sessions auto-compact at 350K tokens (`autoCompactWindow` in `.claude/settings.json`). When a task
  will not fit, finish a clean step, hand off (End) and let a new session continue.
- Task list for multi-step work; decisions recorded in `DECISIONS.md` as they happen (and `CONTEXT.md` if the stack or a
  convention changes); a changed decision is rewritten in place and what it replaces is deleted, with no history note
  (D-433); ask the owner for choices that are theirs.
- Two tasks never edit the same file; shared agent files get small line-level edits.
- Cloud session: run independent commands as parallel tool calls or in the background, and independent parts of the
  task as parallel sub-agents in one message; one test run at a time against `sigrak_test` (D-442).
- Conventional Commits, small and often, pushed often; no AI attribution anywhere. Verify (tests, lint, build,
  screenshots at 360 and 1280 px for UI) before claiming done. PRs into `main`; never merge unless the owner asks.
- PR bodies carry no AI footer. A cloud session's proxy appends one on every PR write, so tell the owner to delete it
  on GitHub; a local session reads the saved body back (`CLAUDE.md`).

## End
Fill *Result* in the task file and set its status (`review` or `done`); add a short handoff note in `PROGRESS.md`
(at most five; delete older ones, no archive); commit, push, open or update the PR. After the merge, delete the task
branch on the remote and locally (D-148). No emails, names, IPs or tokens in the repository.
