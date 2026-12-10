# Workflow

How phased, parallel work is done so agents stay consistent, save tokens, and can pick up where others left off.

## Phases and tasks

- Work is split into **phases** (`P1`, `P2`, …). A phase finishes before the next one starts, unless a task in the next phase has no dependency on unfinished work.
- Each phase is split into **tasks** (`P1-01`, `P1-02`, …), each listed in `PROGRESS.md` and described in `tasks/<ID>-<slug>.md` (copy `docs/templates/TASK.md`).
- A task must be small enough for one agent/session, with clear inputs, outputs, and dependencies. Tasks without mutual dependencies can run in parallel.

## Running in parallel

- **Sub-agents** (inside one session): the coordinating agent gives each sub-agent one task file path, nothing else. The sub-agent reads `CLAUDE.md`, `CONTEXT.md`, and its task file only.
- **Parallel sessions**: each session works on its own short-lived branch, named `<phase>/<task-id>-<slug>` (e.g. `p1/p1-02-architecture`) unless the session was given a branch. Only `main` stays: delete the branch once it is merged (D-148).
- Two tasks must not edit the same file. If they would, mark one as depending on the other, or split the file.
- Shared files (`PROGRESS.md`, `DECISIONS.md`, `CONTEXT.md`) get small, line-level edits only, to keep merges easy.
- PR bodies carry no AI footer; `commit-policy` fails the PR until it is clean. A cloud session's proxy appends the footer on every PR write, so tell the owner to delete it on GitHub; a local session reads the saved body back (`CLAUDE.md`).
- Repository visibility is never checked and the owner is never asked to confirm it (D-441).
- In Claude cloud sessions, use the container's full capacity: independent commands as parallel tool calls or in the background, independent parts of a task as parallel sub-agents started in one message (D-442, limits there).

## Task lifecycle

1. **Claim:** in `PROGRESS.md`, set the task to `in-progress` with your owner label. Commit and push this first, so others see the claim.
2. **Work:** read only what the task file lists under *Read first*. Write drafts in `docs/drafts/` (docs) or the code paths listed in the task.
3. **Decide:** a new or changed decision goes in `DECISIONS.md`; a changed one is rewritten in place and anything it replaces is deleted, with no history note (D-433). If it changes the stack or a convention, update `CONTEXT.md` too.
4. **Finish:** set status to `review` (needs owner approval) or `done`; fill *Result* in the task file; add a short handoff note in `PROGRESS.md`. After the work is merged into `main`, delete the task branch on the remote and locally.
5. **Blocked:** set `blocked`, write the reason and what is needed in the task file and the handoff notes.

## Docs pipeline

| Stage | Folder | Language | Rule |
|---|---|---|---|
| Draft | `docs/drafts/` | English | Work in progress; may be incomplete. |
| Final | `docs/final/` | English | Approved by owner; moved here from drafts (`git mv`). |
| PDF | `docs/pdf/` | Indonesian | Generated from a final doc for developers to read. Same file name, `.pdf`. |

PDF generation: translate the final markdown into Indonesian in `docs/pdf/src/<name>.md` (committed, D-156), then render to `docs/pdf/` with `node scripts/docs-pdf/build.cjs <name>` (see [`scripts/docs-pdf/README.md`](../../scripts/docs-pdf/README.md)). Keep code blocks, identifiers, commands, and file paths unchanged; translate prose, headings, and table text. Regenerate the PDF whenever its final doc changes: update only the translated lines that changed, in the same commit as the final doc.

## Saving tokens

- Read only the files a task needs. Don't scan the whole repo to "get context" — `CONTEXT.md` is the context.
- Link to existing docs instead of repeating them.
- Keep agent files short. Delete stale handoff notes, done task rows and superseded decisions; nothing is archived, git history keeps it (D-433).
- Sessions auto-compact at 350K tokens of context (`autoCompactWindow` in `.claude/settings.json`). Hand off (`sigrak-session` End) before a long task would run past it.
- Give sub-agents a task file path, not a long prompt.
