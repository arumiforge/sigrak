# RS-120 — Rollout guide fixes found on `sigrak-1`

- **Phase:** R (side task)
- **Status:** done
- **Tier:** low (D-542)
- **Owner:** claude/rs-120-guide-fixes-1797529218561
- **Agents and skills:** `technical-writer`
- **Approver:** owner (D-541)
- **Approving PR:** this task's PR
- **Depends on:** RS-114
- **Can run in parallel with:** any task outside `docs/server/`
- **Context budget:** small (under 100K)

## Goal

Fix what the owner hit while applying RS-114 on `sigrak-1`.

## Fixes

- `docs/server/aplikasi-lain.md` "Menerapkan di `sigrak-1`":
  - step 1 pulls with `sudo` (`--ff-only`), since the checkout belongs to root;
  - step 4 finishes the cut sentence (deploy outside school hours) and says the tag must be a commit that has RS-114 (`deploy.sh` takes `deploy/` from the tag's commit, so redeploying an older tag changes nothing);
  - the CPU checks name a running web replica by filter, not `sigrak-production-web-1` (replicas get new numbers on each deploy).
- `docs/server/pemantauan.md` and `aplikasi-lain.md`: the `ops` alias goes in `~/.zshrc` (the admin shell is zsh, `terminal-zsh-neovim.md`).

## Done when

- [x] The fixes above are in the guides; commands checked against `deploy/server/deploy.sh` and `deploy/ops/compose.yaml`
- [x] CI green

## Result

- `aplikasi-lain.md`: step 1 pulls with `sudo … pull --ff-only`; step 4 says the tag must be a `main` commit with RS-114 (redeploying the running tag reuses the old release folder), shows how to read the 12-character tag, and deploys to staging first, then production outside school hours; the CPU checks pick a running `web` and `worker-exports` container by name; the `ops` alias goes in `~/.zshrc`.
- `pemantauan.md`: the `ops` alias goes in `~/.zshrc` (§1); the update line in §9 pulls with `sudo` too.
- Approving PR: arumiforge/sigrak#205 (owner merges, D-541).
