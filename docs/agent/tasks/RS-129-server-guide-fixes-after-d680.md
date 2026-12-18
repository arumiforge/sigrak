# RS-129 — Server guide fixes after D-680: GlitchTip ingest rule, zsh comments, script mode

- **Phase:** R (side task)
- **Status:** done
- **Tier:** low (D-542): server guides, the zshrc template, one file mode and the Cloudflare checklist file; no app code, no compose change
- **Owner:** igi/festive-cerf-lyr5wy
- **Agents and skills:** `devops` (server guides, `deploy/`), `sigrak-server`, `bahasa-indonesia-plain`
- **Approver:** developer (DevOps; D-541); the owner merges
- **Approving PR:** #218 (the owner's merge approves it)
- **Depends on:** RS-128 (D-680), PR #216 (merged)
- **Can run in parallel with:** any task outside `docs/server/` and `deploy/server/`
- **Context budget:** small (under 100K)

## Goal

Three small faults the owner met on `sigrak-1` on 2026-12-18, fixed in one PR:

1. `docs/server/aplikasi-lain.md` section 6 step 6 still extends the rate limiting rule `Batas masuk per IP`, which no longer exists (D-680). On the Free plan the one rate limiting slot is free for this, but a rule can only Block (10 s) and match only Path (and Verified Bot), with IP as the only characteristic. Rewrite step 6 as a new path-only rule on the two ingest paths, Block, and the closing paragraph and step 8 to match.
2. Guide commands carry trailing `# …` comments (for example `type ops      # expect: … /home/<you>/.zshrc` in `docs/server/pemantauan.md`). The admin shell is zsh without `INTERACTIVE_COMMENTS`, so the comment becomes arguments, and `<you>` became a redirect: `zsh: no such file or directory: you`. Turn the option on in the zshrc template, tell existing servers how to add it, and move that one expectation out of the code block.
3. `deploy/server/backup-backrest-config.sh` is stored as `100644`, so `sudo /opt/apps/sigrak/src/deploy/server/backup-backrest-config.sh` gives `Permission denied`. Make it executable, and any other script the guides call by path.

## Read first

- `docs/agent/decisions/operations.md`: D-671, D-680
- `docs/server/aplikasi-lain.md` section 6
- `docs/server/pemantauan.md` "Perintah `ops`"
- `deploy/server/files/home/zshrc`, `docs/server/terminal-zsh-neovim.md`
- `deploy/cloudflare/security-rules.yaml`

## Output

- `docs/server/aplikasi-lain.md`, `docs/server/pemantauan.md`, `docs/server/terminal-zsh-neovim.md`
- `deploy/server/files/home/zshrc`
- `deploy/cloudflare/security-rules.yaml` (the ingest rule as a comment template under `rate_limiting_rules`)
- file mode of `deploy/server/backup-backrest-config.sh` (and others found)

## Done when

- [x] Step 6 creates its own rate limiting rule (path only, Block) and nothing in section 6 refers to `Batas masuk per IP`
- [x] The zshrc template sets `INTERACTIVE_COMMENTS`; the zsh guide tells an existing server how to add it; the `type ops` line in `pemantauan.md` works in zsh as written
- [x] Every script a guide runs by its path is `100755` in git
- [x] CI green

## Result

- `aplikasi-lain.md` section 6: step 6 creates a new rate limiting rule `Batas kirim error` on the two ingest paths of the app's GlitchTip project (path only, IP, 100 per 10 s, Block 10 s), with why path-only is safe; a later remote app adds its paths with `or`, and the rule goes when the last one stops. Step 8 and the closing paragraph match. `security-rules.yaml` holds the rule as a comment template under `rate_limiting_rules: []`; `cloudflare-access.md` section 5 and the checklist name the slot.
- zsh: the template sets `INTERACTIVE_COMMENTS`; `terminal-zsh-neovim.md` explains it and gives an idempotent add command for existing servers. Expectations that sat in code blocks (`type ops`, `type reset-password`) moved into the prose, and comments that broke or confused a paste (`backup-dan-pemulihan.md`, `compose-and-processes.md`, `sekolah-satu-ip.md`, `server-setup-flow.md`, `runbook-insiden.md`, `terminal-safety.md`) moved out of the blocks. Plain trailing comments stay; they work once the option is on.
- `backup-backrest-config.sh` is `100755`; every other script the guides call by path already was.
- Checks: `deploy/server/test/zshrc.test.sh` 33/0 (new: template option, guide block equals template, add command idempotent, a pasted line with a comment under `zsh -i` with and without the option), backup-backrest-config 17/0, check-app 53/0, setup-ssh-close 23/0; shellcheck, prettier and `git diff --check` clean. Not run here (no Docker): other-apps and sigrak-setup tests. Cloudflare's acceptance of the path expression was not tried live; the rule is made only when a remote app exists.
- **Owner on `sigrak-1`:** add `INTERACTIVE_COMMENTS` with the command in `terminal-zsh-neovim.md` and `source ~/.zshrc`.
