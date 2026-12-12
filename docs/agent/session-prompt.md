# Starter prompt for a new session

The owner pastes one of these into a new session (D-556). Fill in the `<…>` parts; a session that hands off fills them in for the owner. One task, or one part of a task, per session.

## Start or continue a task

```text
Run the sigrak-session skill and take task <ID> (docs/agent/tasks/<ID>-<slug>.md, or its BACKLOG.md row if no file exists yet).
Context budget (D-556): stay under 300K. Before claiming, estimate the budget in the task file; if it is large, split it into parts and do only part <a> here.
Heavy reading and checks go to sub-agents or a workflow that return only conclusions; read files by excerpt.
<If the task needs the owner:> Open with the owner interview (sigrak-interview) on the open choices in the task; record and commit the answers before anything else.
<If continuing:> Carry on from "Next session" in the task file; do not re-read what it marks as done.
At about 200K: commit, push, write "Next session" in the task file and give me the starter prompt for the next session.
Reply to me in Indonesian.
```

## Pick the next task

```text
Run the sigrak-session skill. From PROGRESS.md and BACKLOG.md, propose the next 2–3 tasks that are unclaimed (no open PR), with their tier and context budget, and ask me which to take with AskUserQuestion.
Then follow the "Start or continue a task" rules (D-556). Reply to me in Indonesian.
```
