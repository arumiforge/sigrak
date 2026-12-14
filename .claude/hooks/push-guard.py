#!/usr/bin/env python3
"""Push guard for every session (D-543, D-624, RS-59).

PreToolUse hook on Bash, set in .claude/settings.json. Permission rules match only the command text, so this hook
reads each git and gh command (also inside if/for/{ }, bash -c, eval, $( ), backticks and here-documents fed to a
shell) and does what D-624 says:
  refuses  a push to main (named, HEAD:main, refs/heads/main, a wildcard refspec, or a bare push from main), a force
           push (--force, -f, --force-with-lease, --force-if-includes, +refspec, --mirror, --all), deleting main,
           a push through xargs, and writes that bypass a PR (GraphQL ref writes, writes to refs/heads/main, the
           merges API, the contents API on main);
  asks     before a PR merge (gh pr merge; gh api pull merge or auto-merge, the PR number written out or as a
           variable or substitution; GraphQL mergePullRequest, enablePullRequestAutoMerge), so the owner allows each
           merge they asked for (D-541), and before a command that changes files under docs/sources/.
A refusal anywhere in the command wins over a question.
The normal flow stays open: pushing a task branch, `git push -u origin <branch>`, opening and editing PRs with gh api.
Here-document bodies not fed to a shell and single-quoted text are data. It is a guardrail, not a wall: commands hidden
in script files, variables (other than the PR number) or aliases are not read. Exit code 2 refuses and shows the reason.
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


ASKS = []  # questions found while reading; asked once at the end unless something is refused first
MERGE_ASK = ("This command merges a pull request into main. Merging approves the PR's head commit (D-541): allow it "
             "only if you asked for this merge in the conversation (D-624).")


def refuse(reason):
    print(f"push-guard (D-624): {reason}. Push the task branch and open a PR into main; the owner merges it, or allows "
          f"a merge they asked for (D-541).", file=sys.stderr)
    sys.exit(2)


def ask(reason):
    print(json.dumps({"hookSpecificOutput": {"hookEventName": "PreToolUse", "permissionDecision": "ask",
                                             "permissionDecisionReason": reason}}))
    sys.exit(0)


def segments(command):
    """Split a shell line into simple commands (on ; && || | & newlines and $( ), keeping quotes."""
    lexer = shlex.shlex(command, posix=True, punctuation_chars=";&|()\n")
    lexer.whitespace = " \t\r"  # a newline ends a command, so it is punctuation here, not whitespace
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


KEYWORDS = ("if", "then", "else", "elif", "do", "while", "until", "{", "}", "!", "env", "sudo", "command", "exec",
            "nohup", "nice", "time", "stdbuf")


SHELL = r"(?:^|(?<=[\s|;&(]))(?:\S*/)?(?:bash|sh|zsh|dash)"  # a shell in command position, not `s.sh`
OPTS_WITH_VALUE = {"sudo": {"-u", "-g", "-C", "-D", "-h", "-p", "-U", "-r", "-t"}, "nice": {"-n"},
                   "stdbuf": {"-i", "-o", "-e"}, "env": {"-u", "-C", "-S"}}
HEREDOC = re.compile(r"<<-?\s*(['\"]?)(\w+)\1([^\n]*)\n(.*?)\n[ \t]*\2[ \t]*(?=\n|$)", re.S)


def strip_heredocs(line):
    """A here-document body is data (a file, a script for python3), so it is dropped; a body fed to a shell is
    kept as commands."""
    def keep_or_drop(m):
        before = line[:m.start()].rsplit("\n", 1)[-1]
        if re.search(SHELL + r"\s*(?:-\w+\s*)*$", before) or re.search(r"\|\s*" + SHELL + r"(?:\s|$)", m.group(3)):
            return m.group(3) + "\n" + m.group(4) + "\n"
        return m.group(3) + "\n"
    return HEREDOC.sub(keep_or_drop, line)


def strip_prefix(words):
    """Drop env assignments, shell keywords and wrappers; returns (words, via_xargs). bash -c and eval are read apart."""
    i, via_xargs, wrapper = 0, False, None
    while i < len(words):
        w = words[i]
        if w in OPTS_WITH_VALUE:
            wrapper = w
            i += 1
            while i < len(words) and words[i].startswith("-"):
                i += 2 if words[i] in OPTS_WITH_VALUE[wrapper] else 1
        elif re.match(r"^\w+=", w) or w in KEYWORDS:
            i += 1
        elif w == "xargs":
            via_xargs = True
            i += 1
            while i < len(words) and words[i].startswith("-"):
                i += 1
        elif w == "timeout" and i + 1 < len(words):
            i += 2
        else:
            break
    return words[i:], via_xargs


def current_branch(directory):
    try:
        return subprocess.run(["git", "-C", directory, "symbolic-ref", "--quiet", "--short", "HEAD"],
                              capture_output=True, text=True, timeout=5).stdout.strip()
    except Exception:
        return ""


def ref_is_main(ref):
    ref = ref.lstrip("+")
    return ref in (PROTECTED, f"refs/heads/{PROTECTED}", f"heads/{PROTECTED}")


def check_git(words, cwd, via_xargs=False):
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
    if via_xargs:
        refuse("a push through xargs takes its arguments from input that cannot be read")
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
        if "*" in spec:
            refuse(f"`{spec}` is a wildcard refspec that can reach main")
        src, colon, dst = spec.partition(":")
        if ref_is_main(dst) or (not colon and ref_is_main(src)):
            refuse("pushing to main")
        if not colon and src in ("HEAD", "@") and current_branch(directory) == PROTECTED:
            refuse("pushing to main (HEAD is main)")
    if not refspecs and "--tags" not in args and current_branch(directory) == PROTECTED:
        refuse("a bare push from main pushes to main")


def check_gh(words):
    if "pr" in words[1:]:
        # The first word after `pr` that is not an option (or the value of -R/--repo) is the subcommand.
        rest, k = words[words.index("pr", 1) + 1:], 0
        while k < len(rest) and rest[k].startswith("-"):
            k += 2 if rest[k] in ("-R", "--repo") else 1
        if k < len(rest) and rest[k] == "merge":
            ASKS.append(MERGE_ASK)
    if len(words) < 2 or words[1] != "api":
        return
    text = " ".join(words[2:])
    put = re.search(r"(?:-X|--method)[\s=]*PUT\b", text, re.I)
    # The PR segment is any path segment, so `$n`, `${n}`, `"$n"` and substitutions (read as SUBST) count too.
    if (put and re.search(r"pulls/[^/\s]+/(?:merge|ccr/auto_merge)\b", text)) or re.search(
            r"\b(?:mergePullRequest|enablePullRequestAutoMerge)\b", text):
        ASKS.append(MERGE_ASK)
    if re.search(r"\b(?:mergeBranch|createCommitOnBranch|updateRefs?|deleteRef)\b", text):
        refuse("writing a branch through GraphQL bypasses the pull request")
    if re.search(r"git/refs/heads/" + PROTECTED + r"\b", text) and re.search(
            r"(?:-X|--method)[\s=]*(?:PATCH|DELETE|POST|PUT)\b", text, re.I):
        refuse("writing the main ref through the API")
    if re.search(r"repos/[^/\s]+/[^/\s]+/merges\b", text):
        refuse("merging into a branch through the API")
    if re.search(r"/contents/", text) and re.search(r"(?:-X|--method)[\s=]*(?:PUT|DELETE)\b", text, re.I):
        branch = re.search(r"\bbranch=(\S+)", text)
        if not branch or ref_is_main(branch.group(1)):
            refuse("the contents API commits to main unless branch= names a task branch")


def main():
    try:
        data = json.load(sys.stdin)
    except ValueError:
        return
    if data.get("tool_name") != "Bash":
        return
    command = (data.get("tool_input") or {}).get("command") or ""
    cwd = data.get("cwd") or os.getcwd()
    pending, seen = [command], set()
    while pending:
        line = pending.pop()
        if line in seen:
            continue
        seen.add(line)
        line = strip_heredocs(line)
        # Command substitutions run even inside double quotes (not inside single quotes): read them as commands.
        unquoted = re.sub(r"'[^']*'", "''", line)
        pending += re.findall(r"\$\(([^()]*)\)", unquoted) + re.findall(r"`([^`]*)`", unquoted)
        # Outside single quotes, a substitution stands for one unknown word, so `$(…):main` still names main.
        parts = re.split(r"('[^']*')", line)
        line = "".join(p if p.startswith("'") else re.sub(r"\$\(\([^()]*\)\)|\$\([^()]*\)|`[^`]*`", "SUBST", p)
                       for p in parts)
        here = cwd
        for words in segments(line):
            words, via_xargs = strip_prefix(words)
            if not words:
                continue
            name = os.path.basename(words[0])
            shell_c = [k for k, w in enumerate(words[1:], 1) if re.match(r"^-\w*c\w*$", w)]
            if name in ("bash", "sh", "zsh", "dash") and shell_c:
                k = shell_c[0]
                if k + 1 < len(words):
                    pending.append(words[k + 1])
            elif name == "eval":
                pending.append(" ".join(words[1:]))
            elif name == "cd" and len(words) > 1:
                here = os.path.join(here, os.path.expanduser(words[1]))
            elif name == "git":
                check_git(words, here, via_xargs)
            elif name == "gh":
                check_gh(words)
    if SOURCES in command and FILE_WRITE.search(command):
        ASKS.append("This command may change files under docs/sources/, the owner's material kept as received "
                    "(D-360, D-543).")
    if ASKS:
        ask(" ".join(dict.fromkeys(ASKS)))


if __name__ == "__main__":
    main()
