---
name: sigrak-session
description: Start and end every work session in the SIGRAK repository the same way across Claude accounts — sync, git identity and hooks, read CLAUDE.md, docs/agent/CONTEXT.md and docs/agent/PROGRESS.md, check open PRs, claim a task with an early PR on its own branch, record decisions in docs/agent/decisions/, and finish in the same PR by setting the task to done and updating PROGRESS.md and the task file. Use at the start of every session and before ending one (or when the context is getting long).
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
   `.claude/skills/sigrak-*`, D-490); Fondasi is a reference (D-548): nothing new from it comes in without an owner
   interview (`sigrak-interview`), and the Fondasi repository is opened only for an update check on request
   (`docs/agent/fondasi-check.md`).
4. Read `CLAUDE.md` → `docs/agent/CONTEXT.md` → `docs/agent/PROGRESS.md` → your task file in `docs/agent/tasks/`.
   Decisions live in `docs/agent/decisions/<area>.md` (`docs/agent/DECISIONS.md` is the guide): open only the area a
   choice touches and search it by ID or keyword instead of reading it whole (D-545). `BACKLOG.md` only when picking a task.
5. List the open PRs: `gh api 'repos/arumiforge/sigrak/pulls?state=open' --jq '.[] | "\(.number) \(.head.ref) \(.title)"'`.
   A task with an open PR is claimed by another session, even if `PROGRESS.md` on `main` does not show it (D-544).
6. Claim the task with an early PR: on a branch `<phase>/<task-id>-<slug>` unless you were given one (never another
   session's branch), move its row from `BACKLOG.md` to `PROGRESS.md` (`in-progress`, owner label), and create or update
   the task file from `docs/templates/TASK.md` with tier (D-542), agents and skills (D-540), approving human by role
   (D-541) and approving PR. Commit, push and open the PR into `main` at once; that PR is the claim.
7. Tell the user where things stand and what you will do. Never check repository visibility or ask the owner
   to confirm it (D-441).

## During
- Context budget (D-556): auto-compact at 250K (`autoCompactWindow` in `.claude/settings.json`); no task needs more
  than 300K in one session. Check the task's *Context budget*; split a large task or give its heavy reading to
  sub-agents or a workflow. An interview comes first and is committed before the rest. At about 200K with more than a
  small step left: commit, push, write *Next session* in the task file and give the owner the starter prompt from
  `docs/agent/session-prompt.md`.
- Task list for multi-step work; decisions recorded in their area file in `docs/agent/decisions/` as they happen (next
  free ID across all area files and *Removed IDs*; `CONTEXT.md` too if the stack or a convention changes); a changed decision is rewritten in place and what it replaces is deleted, with no history note
  (D-433); ask the owner for choices that are theirs.
- Two tasks never edit the same file; shared agent files get small line-level edits.
- Cloud session: run independent commands as parallel tool calls or in the background, and independent parts of the
  task as parallel sub-agents in one message; one test run at a time against `sigrak_test` (D-442).
- Conventional Commits, small and often, pushed often; no AI attribution anywhere. Verify (tests, lint, build,
  screenshots at 360 and 1280 px for UI) before claiming done. PRs into `main`; merge only when the owner asks and allows the guard's prompt (D-541, D-624).
- Review by tier (D-542): medium and high get a reviewer run as a separate agent given only the diff, the task file and the decisions it cites, never this session;
  its report goes in the PR body. High also needs `security` and the human of the area in the PR (D-541).
- PR bodies carry no AI footer. A cloud session's proxy appends one on every PR write and the `pr-footer` workflow
  removes it; read the saved body back after that run (`CLAUDE.md`).

## End
In the task's PR: set the task file to `done` and fill *Result* (including the approving PR), delete the row from
`PROGRESS.md` (a task merged as `review` keeps its row), add a short handoff note there (at most five, a few lines each; delete older ones, no archive). The
owner's merge approves it (D-544); `review` only for work merged while it waits for a separate owner decision. Commit,
push, update the PR. After the merge, delete the task branch on the remote and locally (D-148). No emails, names, IPs
or tokens in the repository.
