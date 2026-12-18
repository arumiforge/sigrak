# RS-126 — Short commands on the server

- **Phase:** R (side task)
- **Status:** done
- **Tier:** low (D-542): server guides only; no code, script or compose change
- **Owner:** claude/rs-126-server-shortcuts
- **Agents and skills:** `devops` (server guides), `sigrak-server`, `bahasa-indonesia-plain`
- **Approver:** developer (DevOps; D-541); the owner merges
- **Approving PR:** #215
- **Depends on:** —
- **Can run in parallel with:** RS-125 (it edits only the `clear` line in the reset subsection of `panduan-sigrak-1.md`; this task adds a short note around the code blocks)
- **Context budget:** small (under 100K)

## Goal

The owner asked (conversation 2026-12-18) for short commands on `sigrak-1` instead of the long `deploy.sh` and `docker compose … run --rm web node ace …` lines: deploy, the latest image tag, a staff password reset and a staff 2FA reset; plus how to change a short command and how to list them all. Add them to the server guides.

## Read first

- `docs/server/terminal-zsh-neovim.md`: the `~/.zshrc` block with `# short commands` (`dps`, `dlogs`, `check`)
- `docs/server/panduan-sigrak-1.md`: Tahap 7, "Pemilik lupa kata sandi atau kehilangan authenticator"
- `docs/server/compose-and-processes.md`: the deploy section; `docs/server/aplikasi-lain.md` step 4 (how the tag is found)
- `deploy/server/deploy.sh` (usage, where the production and staging folders are); `docs/server/pemantauan.md` (the `ops` alias style)
- D-419 (guides in Indonesian, commands and output in English)

## Output

- `docs/server/terminal-zsh-neovim.md`: new short commands in the `~/.zshrc` block, and a short section on listing, changing and removing them (`alias`, edit `~/.zshrc`, `source ~/.zshrc`, `unalias`)
- `docs/server/panduan-sigrak-1.md`: the short form beside the two reset commands
- `docs/server/compose-and-processes.md`: the short form for deploy, rollback and the latest tag

Short commands (English names, D-419):

| Command | Does |
|---|---|
| `deploy <production\|staging> <tag>\|--rollback` | `sudo /opt/apps/sigrak/src/deploy/server/deploy.sh …` |
| `latest-tag` | fetches `main` in `/opt/apps/sigrak/src` and prints its 12-character tag |
| `reset-password <email>` | `staff:reset-password --email <email>` on production |
| `reset-2fa <email>` | `staff:reset-2fa --email <email>` on production |

## Done when

- [x] Each short command runs exactly what the long form in the guides runs (same project, compose file, env file and working directory), checked against `deploy.sh` and the compose layout
- [x] The guides show both forms where the long form is documented, and say the image of a tag must be built (Actions *Image* green) before deploying it
- [x] Listing, changing and removing short commands is explained in Indonesian (D-419, EYD V)
- [x] `prettier --check` on the changed guides passes; CI green

## Result

- `docs/server/terminal-zsh-neovim.md`: the `~/.zshrc` block gains `deploy` (alias for `deploy.sh`), `latest-tag` (pulls `/opt/apps/sigrak/src` and prints the 12-character image tag with the commit title), `reset-password <email>` and `reset-2fa <email>` (production only; the email goes in as a positional argument, never pasted into the command text), ending with an `# end of short commands` marker. New section "Perintah singkat": short and long forms, deploy a tag only once its *Image* run is green, how to list (`alias`, `type`, one `sed` for the block), add, change and remove them (`nvim ~/.zshrc`, `source ~/.zshrc`, `unalias`, `unfunction`). The stale R3 deploy example and the "Otomatis di R3" section are corrected.
- `docs/server/panduan-sigrak-1.md`: short forms beside the two reset commands, `latest-tag` and the green-*Image* rule in "Memasang versi baru", short deploy and rollback, a link under "Perintah cepat".
- `docs/server/compose-and-processes.md`: one paragraph with the short deploy, rollback and `latest-tag`.
- Checked against `deploy.sh`, `sigrak-setup.sh` (production folder is root-only, hence `sudo bash -c`) and `image.yml` (tag = first 12 characters of the commit); the block was run in zsh with stand-in `sudo`, `docker` and git, not on a server.
- After the owner's first try on `sigrak-1` (pasting into nvim over Bitvise commented out the reset functions), the guide adds short commands with `cat >> ~/.zshrc <<'EOF'` at the zsh prompt, lists them with `grep -E '^(alias |[a-z0-9-]+\(\))' ~/.zshrc`, and says how to repair a damaged paste.
- Low tier: CI only.
- Follow-up RS-127 (backlog): the same short commands in `deploy/server/files/home/zshrc`, so new servers get them from `sigrak-setup.sh`.
