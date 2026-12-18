# Workflow

How phased, parallel work is done so agents stay consistent, save tokens, and can pick up where others left off.

## Phases and tasks

- Work is split into **phases** (`P1`, `P2`, …). A phase finishes before the next one starts, unless a task in the next phase has no dependency on unfinished work.
- Each phase is split into **tasks** (`P1-01`, `P1-02`, …). Active tasks are listed in `PROGRESS.md`, every other open task in `BACKLOG.md` (D-544). Each task is described in `tasks/<ID>-<slug>.md` (copy `docs/templates/TASK.md`), with its risk tier (D-542), the agents and skills it uses (D-540), the approving human by role (D-541) and, once known, the approving PR.
- A task must be small enough for one agent/session, with clear inputs, outputs, and dependencies. Tasks without mutual dependencies can run in parallel.

## Running in parallel

- **Sub-agents** (inside one session): the coordinating agent gives each sub-agent one task file path, nothing else. The sub-agent reads `CLAUDE.md`, `CONTEXT.md`, and its task file only.
- **Parallel sessions**: each session works on its own short-lived branch, named `<phase>/<task-id>-<slug>` (e.g. `p1/p1-02-architecture`) unless the session was given a branch. Only `main` stays: delete the branch once it is merged (D-148).
- Two tasks must not edit the same file. If they would, mark one as depending on the other, or split the file.
- Shared files (`PROGRESS.md`, `BACKLOG.md`, `docs/agent/decisions/*.md`, `CONTEXT.md`) get small, line-level edits only, to keep merges easy: touch your own rows and entries, nothing else.
- PR bodies carry no AI footer; `commit-policy` fails the PR until it is clean. A cloud session's proxy appends the footer on every PR write and the `pr-footer` workflow removes it; read the saved body back after that run (`CLAUDE.md`).
- Repository visibility is never checked and the owner is never asked to confirm it (D-441).
- In Claude cloud sessions, use the container's full capacity: independent commands as parallel tool calls or in the background, independent parts of a task as parallel sub-agents started in one message (D-442, limits there).

## Task lifecycle

1. **Check claims:** at session start list the open PRs (`gh api 'repos/arumiforge/sigrak/pulls?state=open' --jq '.[] | "\(.number) \(.head.ref) \(.title)"'`). A task with an open PR is claimed, even when `PROGRESS.md` on `main` does not show it yet; never take it over or reuse its branch.
2. **Claim with an early PR:** branch from `main`; move the task's row from `BACKLOG.md` to `PROGRESS.md` (or add it) with `in-progress` and your owner label; create or update the task file with the fields above. Commit, push and open the PR into `main` right away, its title naming the task ID and its body saying it is the claim and the work is in progress (D-544). The open PR is the claim every Claude account sees.
3. **Work:** read only what the task file lists under *Read first*. Write drafts in `docs/drafts/` (docs) or the code paths listed in the task. Push small commits to the same PR.
4. **Decide:** a new or changed decision goes in its area file in `docs/agent/decisions/` (`DECISIONS.md` says which file holds what); a changed one is rewritten in place and anything it replaces is deleted, with no history note (D-433). A new ID is the next number after the highest used in any area file or in *Removed IDs*. If it changes the stack or a convention, update `CONTEXT.md` (and `context-details.md`) too.
5. **Review by tier (D-542):** low needs CI only. Medium and high get a reviewer that runs as a separate agent on the diff, the task file and the decisions it cites, never the session that wrote the change; its report goes in the PR body. High also needs the `security` report and the human of the area confirming in the PR (`Developer: approved at <sha>`, D-541). Production work (live servers, secrets, DNS, backups) is run by the owner; agents prepare scripts and guides only (D-485).
6. **Finish in the same PR:** set the task file to `done`, fill *Result* (what was done, the approving PR, open follow-ups), delete the task's row from `PROGRESS.md`, add a short handoff note. A task merged as `review` keeps its row until the owner's separate decision closes it. The owner's merge approves the exact head commit (D-541, D-544); an agent merges only when the owner asks in the conversation and allows the push guard's prompt (D-624). Use `review` only for work merged while it still waits for a separate owner decision. After the merge, delete the task branch on the remote and locally (D-148).
7. **Blocked:** set `blocked`, write the reason and what is needed in the task file and the handoff notes.

## Docs pipeline

| Stage | Folder | Language | Rule |
|---|---|---|---|
| Draft | `docs/drafts/` | English | Work in progress; may be incomplete. |
| Final | `docs/final/` | English | Approved by owner; moved here from drafts (`git mv`). |
| PDF | `docs/pdf/` | Indonesian | Generated from a final doc for developers to read. Same file name, `.pdf`. |

PDF generation: translate the final markdown into Indonesian in `docs/pdf/src/<name>.md` (committed, D-156), then render to `docs/pdf/` with `node scripts/docs-pdf/build.cjs <name>` (see [`scripts/docs-pdf/README.md`](../../scripts/docs-pdf/README.md)). Keep code blocks, identifiers, commands, and file paths unchanged; translate prose, headings, and table text. Regenerate the PDF whenever its final doc changes: update only the translated lines that changed, in the same commit as the final doc.

## Saving tokens

- Read only the files a task needs. Don't scan the whole repo to "get context" — `CONTEXT.md` is the context.
- Decisions: open only the area file in `docs/agent/decisions/` that a choice touches, and search it by ID or keyword (`grep -n '^### D-123 ' docs/agent/decisions/*.md`) instead of reading it whole (D-545).
- Link to existing docs instead of repeating them.
- Keep agent files short. Delete stale handoff notes, done task rows and superseded decisions; nothing is archived, git history keeps it (D-433).
- Context budget (D-556): no task needs more than 300K in one session. Sessions auto-compact at 250K (`autoCompactWindow` in `.claude/settings.json`). Every task file states a *Context budget* (small under 100K, medium 100–200K, large); split a large task into parts before claiming it, or send its heavy reading and checks to sub-agents or a workflow that return only conclusions.
- Interviews come first in a task and are committed before the rest of the work.
- At about 200K, if more than a small step remains: commit, push, write *Next session* in the task file and give the owner the starter prompt from [`session-prompt.md`](session-prompt.md).
- Read by excerpt (`grep -n`, line ranges); never read large files or PDFs whole in the main session.
- Give sub-agents a task file path, not a long prompt.

