#!/usr/bin/env python3
"""Write scope for a role agent (D-540, RS-58).

Called from the `hooks` block of `.claude/agents/<role>.md` as a PreToolUse hook:
  agent-scope.py <path>...     Write/Edit/NotebookEdit only inside these repository paths
  agent-scope.py --read-only   no file writes, and Bash commands that change files or the repository are refused

Paths outside the repository (scratch files) are not limited. Bash is checked only for --read-only agents,
by pattern, so it is a guardrail rather than a wall. Claude Code runs agent hooks only in a trusted folder
(see docs/agent/tasks/RS-58-role-agents-process-skills.md, Result). Exit code 2 refuses the call and shows
the reason to the agent.
"""
import json
import os
import re
import sys

WRITE_TOOLS = ("Write", "Edit", "MultiEdit", "NotebookEdit")

START = r"(?:^|[;&|(`]\s*|\$\(\s*|\bsudo\s+|\bxargs\s+(?:-\S+\s+)*)"
BASH_WRITES = [
    (r"(?<![<>-])>{1,2}(?!=)", "writes a file with a redirection"),
    (START + r"(?:rm|rmdir|mv|cp|mkdir|touch|chmod|chown|ln|truncate|dd|install|tee|patch|unzip|tar)\b",
     "changes files"),
    (r"\b(?:sed|perl)\s+(?:-\w+\s+)*-i", "edits files in place"),
    (r"\bgit\s+(?:-C\s+\S+\s+)?(?:commit|push|add|rm|mv|checkout|switch|reset|restore|merge|rebase|"
     r"cherry-pick|revert|stash|tag|branch|clean|apply|am|pull|worktree|config|update-ref|gc|prune)\b",
     "changes the repository"),
    (r"\b(?:pnpm|npm|yarn)\s+(?:install|i|add|remove|rm|update|up|dlx|exec|format|db:\S+)\b|\bnpx\b",
     "changes dependencies, code or the database"),
    (r"\bnode\s+ace\s+(?:make:|migration:(?:run|rollback|reset|fresh)|db:(?:seed|wipe)|generate:)",
     "changes code or the database"),
]
GH_WRITE = re.compile(r"\bgh\s+(?!api\b)(?:pr|issue|release|repo|workflow|run|label)\s+"
                      r"(?:create|edit|close|merge|delete|comment|review|rerun|cancel|enable|disable)\b"
                      r"|\bgh\s+api\b.*(?:-X\s*|--method[\s=]+)(?:POST|PUT|PATCH|DELETE)\b")
GH_FIELDS = re.compile(r"\bgh\s+api\b.*\s-(?:f|F|-field|-raw-field|-input)\b")
GH_GET = re.compile(r"(?:-X\s*|--method[\s=]+)GET\b")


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
    root = os.path.realpath(os.environ.get("CLAUDE_PROJECT_DIR") or cwd)
    agent = data.get("agent_type") or "this agent"

    if tool in WRITE_TOOLS:
        path = tool_input.get("file_path") or tool_input.get("notebook_path") or ""
        if not path:
            return
        full = os.path.realpath(os.path.join(cwd, path))
        if full != root and not full.startswith(root + os.sep):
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
        if GH_WRITE.search(command) or (GH_FIELDS.search(command) and not GH_GET.search(command)):
            refuse(f"{agent} reads and runs checks only; this command writes to GitHub: {command[:200]}")


if __name__ == "__main__":
    main()
