#!/usr/bin/env python3
"""Write scope for a role agent (D-540, RS-58).

Called from the `hooks` block of `.claude/agents/<role>.md` as a PreToolUse hook:
  agent-scope.py <path>...     Write/Edit/NotebookEdit only inside these repository paths
  agent-scope.py --read-only   no file writes, and Bash commands that change files or the repository are refused

Paths outside every checkout of the repository (scratch files) are not limited. Bash is checked only for --read-only agents,
by pattern, so it is a guardrail rather than a wall. Claude Code runs agent hooks only in a trusted folder
(see docs/agent/tasks/RS-58-role-agents-process-skills.md, Result). Exit code 2 refuses the call and shows
the reason to the agent.
"""
import json
import os
import re
import subprocess
import sys

WRITE_TOOLS = ("Write", "Edit", "MultiEdit", "NotebookEdit")

START = (r"(?:^|[;&|(`\n]\s*|\$\(\s*|\bsudo\s+|\bxargs\s+(?:-\S+\s+)*)"
         r"(?:\w+=\S*\s+|(?:env|command|exec|nice|time|nohup|timeout|stdbuf)\s+(?:-\S+\s+)*(?:\d\S*\s+)?)*"
         r"(?:\S*/|\\)?")
GIT = r"\bgit\s+(?:(?:-[Cc]\s+\S+|--?[\w-]+(?:=\S+)?)\s+)*"
BASH_WRITES = [
    (r"(?<![<>-])>{1,2}(?!=)", "writes a file with a redirection"),
    (START + r"(?:rm|rmdir|mv|cp|mkdir|touch|chmod|chown|ln|truncate|dd|install|tee|patch|unzip|tar|unlink|shred|rsync)\b",
     "changes files"),
    (r"\b(?:sed|perl|ruby)\b[^;&|\n]*\s(?:-\w*i\w*\b|--in-place)|\bawk\s+-i\s+inplace", "edits files in place"),
    (r"\bfind\b.*\s-(?:delete|exec(?:dir)?\s+\S*rm)\b", "deletes files"),
    (r"\s--(?:fix|write)\b|\bpnpm\s+run\s+(?:format|db:)", "rewrites files"),
    (GIT + r"(?:commit|push|add|rm|mv|checkout|switch|reset|restore|merge|rebase|"
     r"cherry-pick|revert|clean|apply|am|pull|update-ref|gc|prune|notes|symbolic-ref|replace|filter-branch|"
     r"filter-repo|init|clone)\b",
     "changes the repository"),
    # Listing forms stay allowed: git branch -a, git tag --list, git stash list, git worktree list, git config --get.
    (GIT + r"(?:branch|tag)\b(?=[^;&|\n]*(?:\s-[dDmMcCf]\b|\s--(?:delete|move|copy|force)\b))"
     r"|" + GIT + r"(?:branch|tag)\s+(?!-)(?!.*--(?:list|contains|merged|no-merged|points-at)\b)\S",
     "changes branches or tags"),
    (GIT + r"stash\b(?!\s+(?:list|show)\b)", "changes the stash"),
    (GIT + r"worktree\b(?!\s+list\b)", "changes worktrees"),
    (GIT + r"fetch\b[^;&|\n]*\S:\S", "changes local branches"),
    (GIT + r"config\b(?![^;&|\n]*\s(?:--get|--get-all|--get-regexp|--list|-l)\b)(?=(?:\s+--?\S+)*\s+\S+\s+\S)",
     "changes git settings"),
    (r"\b(?:pnpm|npm|yarn)\s+(?:install|i|ci|add|remove|rm|update|up|dlx|exec|format|db:\S+)\b|\bnpx\b",
     "changes dependencies, code or the database"),
    (r"\bnode\s+ace\s+(?:make:|migration:(?:run|rollback|reset|fresh)|db:(?:seed|wipe)|generate:)",
     "changes code or the database"),
]
GH_WRITE = re.compile(r"\bgh\s+(?!api\b)(?:pr|issue|release|repo|workflow|run|label|gist|secret|variable)\s+"
                      r"(?:create|edit|close|merge|delete|comment|review|rerun|cancel|enable|disable|ready|"
                      r"reopen|set|lock|unlock|transfer|pin|unpin|upload)\b"
                      r"|\bgh\s+api\b.*(?:-X\s*|--method[\s=]+)(?:POST|PUT|PATCH|DELETE)\b")
GH_FIELDS = re.compile(r"\bgh\s+api\s+(?!graphql\b).*\s-(?:f|F|-field|-raw-field|-input)\b")
GH_MUTATION = re.compile(r"\bgh\s+api\s+graphql\b.*\bmutation\b", re.S)
GH_GET = re.compile(r"(?:-X\s*|--method[\s=]+)GET\b")


def checkouts(cwd):
    """Every checkout of this repository: the main folder and all its worktrees, so a scope also holds when
    an agent writes into a sibling checkout. Falls back to CLAUDE_PROJECT_DIR outside git."""
    project = os.environ.get("CLAUDE_PROJECT_DIR") or ""
    roots = [project] if project else []
    for where in {cwd, project, os.path.dirname(os.path.abspath(__file__))}:
        if not where:
            continue
        try:
            out = subprocess.run(["git", "-C", where, "worktree", "list", "--porcelain"],
                                 capture_output=True, text=True, timeout=5).stdout
        except (OSError, subprocess.SubprocessError):
            continue
        roots += [line[9:] for line in out.splitlines() if line.startswith("worktree ")]
    roots = roots or [cwd]
    # Longest first, so a worktree inside the main folder wins over the main folder.
    return sorted({os.path.realpath(r) for r in roots}, key=len, reverse=True)


def refuse(message):
    print(f"agent-scope: {message}", file=sys.stderr)
    sys.exit(2)


def main():
    args = sys.argv[1:]
    read_only = "--read-only" in args
    prefixes = [a.strip("/") for a in args if a != "--read-only"]
    data = json.load(sys.stdin)
    tool = data.get("tool_name", "")
    tool_input = data.get("tool_input") or {}
    cwd = data.get("cwd") or os.getcwd()
    agent = data.get("agent_type") or "this agent"

    if tool in WRITE_TOOLS:
        path = tool_input.get("file_path") or tool_input.get("notebook_path") or ""
        if not path:
            return
        full = os.path.realpath(os.path.join(cwd, path))
        root = next((r for r in checkouts(cwd) if full == r or full.startswith(r + os.sep)), None)
        if root is None:
            return
        rel = os.path.relpath(full, root)
        if read_only:
            refuse(f"{agent} reads and runs checks only and does not write {rel}; report the finding instead.")
        if any(rel == p or rel.startswith(p + "/") for p in prefixes):
            return
        refuse(f"{rel} is outside the write scope of {agent} ({', '.join(prefixes)}); "
               "hand it to the role that owns it.")

    if tool == "Bash" and read_only:
        command = tool_input.get("command", "")
        text = re.sub(r"'[^']*'|\"(?:[^\"\\]|\\.)*\"", " ", command)
        text = re.sub(r"\d*>>?\s*/dev/null|\d*>&\d|&>\s*/dev/null", " ", text)
        for pattern, what in BASH_WRITES:
            if re.search(pattern, text):
                refuse(f"{agent} reads and runs checks only; this command {what}: {command[:200]}")
        if (GH_WRITE.search(command) or GH_MUTATION.search(command)
                or (GH_FIELDS.search(command) and not GH_GET.search(command))):
            refuse(f"{agent} reads and runs checks only; this command writes to GitHub: {command[:200]}")


if __name__ == "__main__":
    main()
