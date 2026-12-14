#!/usr/bin/env python3
"""Sample commands for push-guard.py (D-624, RS-59, RS-109). Run: python3 .claude/hooks/test_push_guard.py

Each case feeds the hook a Bash tool call, as Claude Code does, and checks the outcome: allow (exit 0, no output),
ask (exit 0, permissionDecision "ask") or refuse (exit 2). Bare pushes run in a throwaway repository on a task branch
and on main.
"""
import json
import os
import subprocess
import sys
import tempfile
import unittest

HOOK = os.path.join(os.path.dirname(os.path.abspath(__file__)), "push-guard.py")
REPO = "repos/arumiforge/sigrak"


def outcome(command, cwd):
    payload = json.dumps({"tool_name": "Bash", "tool_input": {"command": command}, "cwd": cwd})
    run = subprocess.run([sys.executable, HOOK], input=payload, capture_output=True, text=True, timeout=10)
    if run.returncode == 2:
        return "refuse"
    if run.returncode == 0 and not run.stdout.strip():
        return "allow"
    if run.returncode == 0:
        decision = json.loads(run.stdout)["hookSpecificOutput"]["permissionDecision"]
        return decision
    return f"exit {run.returncode}: {run.stderr.strip()}"


CASES = {
    "allow": [
        "git push -u origin igi/nice-cannon-q9nb6t",
        "git push origin HEAD:rs/rs-108-task",
        "git status && git log --oneline -5",
        f"gh api '{REPO}/pulls?state=open' --jq '.[].number'",
        f"gh api {REPO}/pulls --input body.json",
        f"gh api -X PATCH {REPO}/pulls/172 -f body=done",
        # read-only calls with the PR number in a variable stay open
        f"for n in 166 167; do gh api {REPO}/pulls/$n --jq .merged; done",
        f"gh api {REPO}/pulls/$n/merge",
        f"gh api {REPO}/pulls/${{n}}/files",
        f"gh api -X GET {REPO}/pulls/$n/merge",
        f"gh api -X DELETE {REPO}/pulls/$n/ccr/auto_merge",
        f"gh api {REPO}/pulls/172/ccr/review_threads",
        "echo 'gh pr merge 5' > notes.txt",
        "cat <<'EOF' > notes.md\ngh api -X PUT repos/a/b/pulls/1/merge\nEOF",
    ],
    "ask": [
        "gh pr merge 172 --squash",
        "gh pr -R arumiforge/sigrak merge 172",
        f"gh api -X PUT {REPO}/pulls/163/merge -f merge_method=squash",
        f"gh api --method=PUT {REPO}/pulls/163/merge",
        f"gh api -XPUT https://api.github.com/{REPO}/pulls/163/merge",
        f"gh api -X PUT {REPO}/pulls/172/ccr/auto_merge -f merge_method=squash",
        # the PR number as a shell variable or substitution (RS-109)
        f"for n in 166 167 168 171; do gh api -X PUT {REPO}/pulls/$n/merge -f merge_method=squash; done",
        f"for n in 166 167; do\n  gh api -X PUT {REPO}/pulls/${{n}}/merge\ndone",
        f'gh api -X PUT "{REPO}/pulls/$n/merge"',
        f'gh api -X PUT "{REPO}/pulls/${{PR}}/ccr/auto_merge"',
        f"gh api -X PUT {REPO}/pulls/$(cat pr.txt)/merge",
        f"gh api -X PUT {REPO}/pulls/`cat pr.txt`/merge",
        f"gh api -X PUT {REPO}/pulls/$((n + 1))/merge",
        f"gh api -X PUT {REPO}/pulls/{{n}}/merge",
        f"N=171; gh api -X PUT {REPO}/pulls/$N/merge",
        f"while read n; do gh api -X PUT {REPO}/pulls/$n/merge; done < prs.txt",
        f"bash -c 'gh api -X PUT {REPO}/pulls/$n/merge'",
        f"eval gh api -X PUT {REPO}/pulls/$n/merge",
        "gh api graphql -f query='mutation { mergePullRequest(input: {pullRequestId: \"x\"}) { clientMutationId } }'",
        "rm docs/sources/old.pdf",
    ],
    "refuse": [
        "git push origin main",
        "git push origin HEAD:main",
        "git push origin igi/x:refs/heads/main",
        "git push origin 'refs/heads/*:refs/heads/*'",
        "git push --force origin igi/x",
        "git push -f origin igi/x",
        "git push --force-with-lease origin igi/x",
        "git push origin +igi/x",
        "git push --mirror origin",
        "git push origin --delete main",
        "echo igi/x | xargs git push origin",
        "gh api graphql -f query='mutation { updateRef(input: {}) { clientMutationId } }'",
        f"gh api -X PATCH {REPO}/git/refs/heads/main -f sha=abc",
        f"gh api {REPO}/merges -f base=main -f head=igi/x",
        f"gh api -X PUT {REPO}/contents/README.md -f message=x -f content=eA==",
        # a refusal anywhere wins over a merge question
        f"gh api -X PUT {REPO}/pulls/$n/merge; git push origin main",
    ],
}


class PushGuard(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp = tempfile.TemporaryDirectory()
        cls.task = os.path.join(cls.tmp.name, "task")
        cls.main = os.path.join(cls.tmp.name, "main")
        for path, branch in ((cls.task, "igi/task"), (cls.main, "main")):
            subprocess.run(["git", "init", "-q", "-b", branch, path], check=True)

    @classmethod
    def tearDownClass(cls):
        cls.tmp.cleanup()

    def test_cases(self):
        for expected, commands in CASES.items():
            for command in commands:
                with self.subTest(command=command):
                    self.assertEqual(outcome(command, self.task), expected)

    def test_bare_push(self):
        self.assertEqual(outcome("git push", self.task), "allow")
        self.assertEqual(outcome("git push origin HEAD", self.task), "allow")
        self.assertEqual(outcome("git push", self.main), "refuse")
        self.assertEqual(outcome("git push origin HEAD", self.main), "refuse")
        self.assertEqual(outcome(f"git -C {self.main} push", self.task), "refuse")


if __name__ == "__main__":
    unittest.main(verbosity=1)
