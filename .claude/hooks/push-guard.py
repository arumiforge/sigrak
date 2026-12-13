#!/usr/bin/env python3
"""Push guard for every session (D-543, D-621, RS-59).

PreToolUse hook on Bash, set in .claude/settings.json. Permission rules match only the command text, so this hook
reads each git and gh command and:
  refuses  a push to main (named, HEAD:main, refs/heads/main, or a bare push from main), a force push (--force, -f,
           --force-with-lease, --force-if-includes, +refspec, --mirror), deleting main (--delete main, :main),
           --all, and merges through gh api (pull merge, auto-merge, writes to refs/heads/main);
  asks     before a command that changes files under docs/sources/.
The normal flow stays open: pushing a task branch, `git push -u origin <branch>`, opening and editing PRs with gh api.
It is a guardrail, not a wall: a command hidden in a script file is not read. Exit code 2 refuses and shows the reason.
"""
import json
import os
import re
import shlex
import subprocess
import sys

PROTECTED = "main"
SOURCES = "docs/sources/"
GIT_OPTS_WITH_VALUE = {"-C", "-c", "--git-dir", "--work-tree", "--namespace", "--exec-path", "--config-env"}
PUSH_OPTS_WITH_VALUE = {"--repo", "--receive-pack", "--exec", "-o", "--push-option", "--signed"}
FORCE = {"--force", "-f", "--mirror", "--all", "--branches"}
FILE_WRITE = re.compile(
    r"(?<![<>-])>{1,2}(?!=)|\b(?:rm|rmdir|mv|cp|mkdir|touch|chmod|chown|ln|truncate|dd|install|tee|patch|unzip|tar|"
    r"unlink|shred|rsync)\b|\b(?:sed|perl|ruby)\b[^;&|\n]*\s(?:-\w*i\w*\b|--in-place)|\bgit\s+(?:rm|mv|checkout|restore|"
    r"apply|clean)\b|\s--(?:fix|write)\b")


def refuse(reason):
    print(f"push-guard (D-621): {reason}. Push the task branch and open a PR into main; only the owner merges (D-541).",
          file=sys.stderr)
    sys.exit(2)


def ask(reason):
    print(json.dumps({"hookSpecificOutput": {"hookEventName": "PreToolUse", "permissionDecision": "ask",
                                             "permissionDecisionReason": reason}}))
    sys.exit(0)


def segments(command):
    """Split a shell line into simple commands (on ; && || | & newlines and $( ), keeping quotes."""
    lexer = shlex.shlex(command.replace("$(", " ; ").replace("`", " ; "), posix=True, punctuation_chars=";&|()\n")
    lexer.whitespace_split = True
    lexer.commenters = ""
    words, out = [], []
    try:
        for token in lexer:
            if token and set(token) <= set(";&|()\n"):
                if words:
                    out.append(words)
                words = []
            else:
                words.append(token)
    except ValueError:  # unbalanced quotes: fall back to a plain split
        return [command.split()]
    if words:
        out.append(words)
    return out


def strip_prefix(words):
    """Drop env assignments and wrappers (env, sudo, command, exec, nohup, timeout N, bash -c is read separately)."""
    i = 0
    while i < len(words):
        w = words[i]
        if re.match(r"^\w+=", w) or w in ("env", "sudo", "command", "exec", "nohup", "nice", "time", "stdbuf"):
            i += 1
        elif w == "timeout" and i + 1 < len(words):
            i += 2
        elif w.startswith("-") and i > 0 and words[i - 1] in ("env", "sudo", "nice", "stdbuf"):
            i += 1
        else:
            break
    return words[i:]


def current_branch(directory):
    try:
        return subprocess.run(["git", "-C", directory, "symbolic-ref", "--quiet", "--short", "HEAD"],
                              capture_output=True, text=True, timeout=5).stdout.strip()
    except Exception:
        return ""


def ref_is_main(ref):
    ref = ref.lstrip("+")
    return ref in (PROTECTED, f"refs/heads/{PROTECTED}", f"heads/{PROTECTED}")


def check_git(words, cwd):
    i, directory = 1, cwd
    while i < len(words) and words[i].startswith("-"):
        opt = words[i]
        if opt in GIT_OPTS_WITH_VALUE:
            if opt == "-C" and i + 1 < len(words):
                directory = os.path.join(directory, words[i + 1])
            i += 2
        else:
            i += 1
    if i >= len(words) or words[i] != "push":
        return
    args, positional, j = words[i + 1:], [], 0
    while j < len(args):
        a = args[j]
        if a in FORCE or a.startswith("--force") or (re.match(r"^-[A-Za-z]+$", a) and "f" in a[1:]):
            refuse(f"`{a}` rewrites or replaces remote history")
        if a in ("--delete", "-d"):
            if any(ref_is_main(r) for r in args[j + 1:] if not r.startswith("-")):
                refuse("deleting main")
        elif a in PUSH_OPTS_WITH_VALUE:
            j += 1
        elif not a.startswith("-"):
            positional.append(a)
        j += 1
    refspecs = positional[1:]
    for spec in refspecs:
        if spec.startswith("+"):
            refuse(f"`{spec}` is a force push")
        src, colon, dst = spec.partition(":")
        if ref_is_main(dst) or (not colon and ref_is_main(src)):
            refuse("pushing to main")
        if not colon and src == "HEAD" and current_branch(directory) == PROTECTED:
            refuse("pushing to main (HEAD is main)")
    if not refspecs and current_branch(directory) == PROTECTED:
        refuse("a bare push from main pushes to main")


def check_gh(words):
    if len(words) < 2 or words[1] != "api":
        return
    text = " ".join(words[2:])
    put = re.search(r"(?:-X|--method)[\s=]*PUT\b", text, re.I)
    if (put and re.search(r"pulls/\d+/(?:merge|ccr/auto_merge)\b", text)) or re.search(
            r"\bmergePullRequest\b|\benablePullRequestAutoMerge\b", text):
        refuse("merging is the owner's step")
    if re.search(r"git/refs/heads/" + PROTECTED + r"\b", text) and re.search(
            r"(?:-X|--method)[\s=]*(?:PATCH|DELETE|POST|PUT)\b", text, re.I):
        refuse("writing the main ref through the API")
    if re.search(r"repos/[^/\s]+/[^/\s]+/merges\b", text):
        refuse("merging into a branch through the API")


def main():
    try:
        data = json.load(sys.stdin)
    except ValueError:
        return
    if data.get("tool_name") != "Bash":
        return
    command = (data.get("tool_input") or {}).get("command") or ""
    cwd = data.get("cwd") or os.getcwd()
    pending = [command]
    while pending:
        line = pending.pop()
        for words in segments(line):
            words = strip_prefix(words)
            if not words:
                continue
            name = os.path.basename(words[0])
            if name in ("bash", "sh", "zsh", "dash") and "-c" in words[1:]:
                k = words.index("-c")
                if k + 1 < len(words):
                    pending.append(words[k + 1])
            elif name == "git":
                check_git(words, cwd)
            elif name == "gh":
                check_gh(words)
    if SOURCES in command and FILE_WRITE.search(command):
        ask("This command may change files under docs/sources/, the owner's material kept as received (D-360, D-543).")


if __name__ == "__main__":
    main()
