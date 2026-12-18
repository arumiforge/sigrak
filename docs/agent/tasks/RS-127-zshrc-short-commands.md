# RS-127 — Short commands in the server zshrc template

- **Phase:** R (side task)
- **Status:** in-progress
- **Tier:** low
- **Owner:** igi/eloquent-edison-loayvb
- **Agents and skills:** `devops`; skill `sigrak-server`
- **Approver:** owner (developer role, D-541)
- **Approving PR:** the session PR on `igi/eloquent-edison-loayvb`
- **Depends on:** RS-126
- **Can run in parallel with:** RS-87, RS-111, RS-125, RS-117
- **Context budget:** small

## Goal

The short commands from RS-126 (`deploy`, `latest-tag`, `reset-password`, `reset-2fa`, the `# end of short commands` marker) also in `deploy/server/files/home/zshrc`, the template `sigrak-setup.sh` writes to new servers; the reset functions only where the production stack runs.

## Read first

- `docs/agent/tasks/RS-126-server-shortcuts.md`
- `docs/server/terminal-zsh-neovim.md` ("Perintah singkat")

## Output

- `deploy/server/files/home/zshrc`; `deploy/server/sigrak-setup.sh` only if it must pick the production-only part; the guide section if it should now say new servers get the block.
- If the `ops` alias belongs in the template too, coordinate with RS-117 (same agent).

## Done when

- [ ] Template holds the block, same text as the guide; reset functions guarded to the production stack
- [ ] `deploy/server/test/` tests that cover the template pass; `zsh -n` on the template

## Result

—
