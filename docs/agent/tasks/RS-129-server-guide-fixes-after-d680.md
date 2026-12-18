# RS-129 — Server guide fixes after D-680: GlitchTip ingest rule, zsh comments, script mode

- **Phase:** R (side task)
- **Status:** in-progress
- **Tier:** low (D-542): server guides, the zshrc template, one file mode and the Cloudflare checklist file; no app code, no compose change
- **Owner:** igi/festive-cerf-lyr5wy
- **Agents and skills:** `devops` (server guides, `deploy/`), `sigrak-server`, `bahasa-indonesia-plain`
- **Approver:** developer (DevOps; D-541); the owner merges
- **Approving PR:** — (set when the PR opens)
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

- [ ] Step 6 creates its own rate limiting rule (path only, Block) and nothing in section 6 refers to `Batas masuk per IP`
- [ ] The zshrc template sets `INTERACTIVE_COMMENTS`; the zsh guide tells an existing server how to add it; the `type ops` line in `pemantauan.md` works in zsh as written
- [ ] Every script a guide runs by its path is `100755` in git
- [ ] CI green

## Result

Filled in on finish.
