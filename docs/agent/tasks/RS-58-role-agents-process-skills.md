# RS-58 — Role agents and process skills

- **Phase:** R (side task)
- **Status:** done
- **Tier:** medium (D-542)
- **Owner:** igi/affectionate-sagan-yph5fv
- **Agents and skills:** none yet (this task creates them); `sigrak-session`; reviewer: the new `qa` agent on this PR's diff
- **Approver:** owner (process and docs, D-541)
- **Approving PR:** #129
- **Depends on:** RS-56, RS-57
- **Can run in parallel with:** RS-61 (no shared files); RS-59 waits for this task

## Goal

Thirteen short role agents in `.claude/agents/` with a strict write scope each, and the process skills `sigrak-review` and `sigrak-interview` (D-540). Check in the installed Claude Code how agents are loaded, how the orchestrator runs as the main session, whether write scopes can be enforced per agent, and whether a dynamic workflow can run these agents within their limits.

## Read first

- `docs/agent/tasks/RS-56-agent-operating-model.md` (Plan)
- `docs/agent/decisions/process.md`: D-540, D-541, D-542 (D-543 for what RS-59 enforces)
- `docs/agent/decisions/domain.md`: D-447

## Output

- `.claude/agents/<role>.md` × 13, `.claude/hooks/agent-scope.py` (write scope hook)
- `.claude/skills/sigrak-review/SKILL.md`, `.claude/skills/sigrak-interview/SKILL.md`
- This file (findings in *Result*); `docs/agent/PROGRESS.md` row and handoff note; D-540 rewritten in place

Not touched: `.claude/settings.json`, `.github/`, `.claude/skills/sigrak-session/` (RS-59 does the enforcement).

## Done when

- [x] 13 agent files: task, write paths, domain skills, tools; `qa` and `security` read and run checks only
- [x] Reviewer functions inside `qa`, `security`, `business-analyst`; no session reviews its own change
- [x] `sigrak-review` and `sigrak-interview` skills
- [x] Findings on frontmatter, orchestrator as main session, per-agent write scopes and dynamic workflows recorded below
- [x] `qa` run on this PR's diff, report in the PR body

## Result

Thirteen role agents, the write-scope hook and the skills `sigrak-review` and `sigrak-interview` are in place; D-540 now names the orchestrator's start command and the hook. Reviewer: `qa` on this PR's diff in three rounds (changes needed at `786f8096` and `e91c5378`, pass with notes at `2737e741`, notes fixed after), report in the PR body. The `qa` runs used a worktree; Claude Code checks trust on the main folder, so the main folder was marked trusted in the container's own config for the second and third runs and its hook was seen refusing commands. Approving PR: #129.

**Write scopes** (summary; the full list is the hook line of each agent file): orchestrator `docs/agent/`, `docs/handbook/`, `docs/templates/`, `.claude/`, `CLAUDE.md`, `AGENTS.md`, `docs/fondasi/`; product-manager drafts, finals, task files, backlog; business-analyst drafts, `docs/data/`; system-analyst drafts; architect drafts, finals, `spikes/`; ui-ux drafts, `ai/`, screenshots; frontend `inertia/`, `resources/lang/`, `public/`, `tests/`, `vendor/`, its config files; backend `app/`, `start/`, `config/`, `commands/`, `providers/`, `bin/`, views, lang, `tests/`, `tsconfig.json`, `eslint.config.js`, `.env.example`, `.env.test`; database `database/`, `tests/`; devops `deploy/`, `docker/`, `scripts/`, `docs/server/`, `.github/`, `.githooks/`, package files, repository dotfiles, `THIRD_PARTY_NOTICES.md`; technical-writer drafts, finals, PDFs, handbook, README, changelog; qa and security nothing. No role writes `docs/sources/`.

### Findings in the installed Claude Code (2.1.346), tested with `claude -p` in scratch projects

| Question | Finding |
|---|---|
| Agent file format | Markdown with YAML frontmatter; `name` and `description` required (parse error otherwise). Used here: `tools` (allowlist), `skills` (preloads the skill text into the agent: verified), `hooks`. Also parsed: `disallowedTools`, `model`, `permissionMode`, `isolation`, `background`, `effort`. A running session does not see a new agent file at once (the Agent tool answered "not found" right after the file was written); this session listed the agents later, after its worker restarted, so start a new session or expect a delay. |
| `tools` | Limits the tool set (an agent with `Read, Bash` had exactly those). `Agent(<name>, …)` limits which agents it may start (verified: other names refused). `Write(docs/**)` in `tools` does **not** limit paths: the write to `app/` went through. |
| Orchestrator as main session | `claude --agent orchestrator`, or `"agent": "orchestrator"` in settings (verified with `--settings`). The agent's `tools` and `hooks` then apply to the main session. The orchestrator has no `tools` line so it keeps Skill, AskUserQuestion and MCP tools; `Agent(<roles>)` would also drop those. |
| Per-agent path limits | **Yes, through `hooks` in the agent's frontmatter:** a `PreToolUse` hook on `Write|Edit` refused writes outside the scope, for the agent as subagent, as main session and inside a workflow. The hook input carries `agent_type`, so RS-59 could also use one hook in `.claude/settings.json`. Two limits: (1) Claude Code runs agent hooks only when the folder is trusted; in an untrusted folder it skips them with an error in the debug log (seen for a `claude -p` child in this container's checkout, which is not in the trust list). In a git worktree, Claude Code checks trust on the main repository folder, not on the worktree. Permission rules in `.claude/settings.json` applied without trust. (2) Bash can still write: writer roles are limited on Write/Edit only; `qa` and `security` get a Bash guard by pattern (redirections, `rm`, `mv`, `sed -i`, git writes, GitHub writes, installs), a guardrail rather than a wall. `permissionMode: plan` on a subagent did not stop a Bash write. |
| Settings rules in agents | A `deny` rule in `.claude/settings.json` (`Write(secret/**)`) refused the write in subagents and in workflow agents. |
| Dynamic workflow (ultracode) | `agent(..., {agentType: '<name>'})` runs agents from `.claude/agents/` and keeps their `tools`, frontmatter hooks and the settings deny rules; permission prompts still apply (a compound Bash command needed approval and was refused in headless mode). Starting the workflow itself asks for approval ("Review dynamic workflow before running"; headless needed `--allowedTools Workflow`). Tested in a child session; this session ran without ultracode. |

### For RS-59

- Permission rules are the only layer that held in an untrusted folder: deny pushes to `main` and force pushes, ask before `docs/sources/`, and consider a settings-level `PreToolUse` hook keyed on `agent_type` as a second copy of the scopes.
- The Bash guard of `qa` and `security` misses writes hidden in `bash -c` or `python3 -c` and refuses scripts that merely contain GitHub write commands as text; RS-63 counts such cases.
- Allow read-only commands the reviewers need without prompts (`git status`, `git diff`, `git log`, `gh api` GET, `pnpm lint|typecheck|test`): `qa` hit an approval prompt on `git status` in headless mode.
- Whether a cloud session counts the repository as trusted (the platform's repository-trust confirmation) decides whether agent hooks run there; check it in the first session that runs `--agent orchestrator`.

Open: RS-63 measures write-scope blocks that stopped a legitimate change.
