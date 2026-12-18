# RS-117 — sigrak-ops always loads the Backrest override

- **Phase:** R (side task)
- **Status:** done
- **Tier:** low
- **Owner:** igi/eloquent-edison-loayvb
- **Agents and skills:** `devops`; skill `sigrak-server`
- **Approver:** owner (developer role, D-541)
- **Approving PR:** [#216](https://github.com/arumiforge/sigrak/pull/216)
- **Depends on:** RS-114
- **Can run in parallel with:** RS-87, RS-111, RS-125, RS-127
- **Context budget:** small

## Goal

The `ops` alias and every sigrak-ops start command in the server guides load `deploy/backup/backrest/compose.backrest.yaml`, so a full `ops up -d` never recreates Backrest without its override; with `compose.apps.yaml` when that file exists.

## Read first

- `docs/agent/tasks/RS-114-other-apps-ops-separation.md` (*Result*)
- `deploy/backup/backrest/compose.backrest.yaml`, `docs/server/pemantauan.md`, `docs/server/backup-dan-pemulihan.md`

## Output

- `docs/server/pemantauan.md`, `docs/server/backup-dan-pemulihan.md`, and any other guide or script under `docs/server/` or `deploy/` that starts sigrak-ops (search `sigrak-ops`); Indonesian prose, commands in English (D-419).
- Not `docs/server/panduan-sigrak-1.md` beyond what RS-125 asks, and not `deploy/server/files/home/zshrc` beyond RS-127 (same agent does both).

## Done when

- [x] Every sigrak-ops start path loads the override; alias updated
- [x] Scripts that start sigrak-ops (if any) pass their tests (`deploy/server/test/`)

## Result

Done in [#216](https://github.com/arumiforge/sigrak/pull/216).

- `ops` is a function in `docs/server/pemantauan.md` ("Perintah `ops`"): it always loads `deploy/backup/backrest/compose.backrest.yaml`, adds `compose.apps.yaml` when it exists and `--profile backup` once `ops/backrest/config.json` exists. Guides and the comments in `deploy/ops/compose.yaml` and `compose.apps.example.yaml` start sigrak-ops through it.
- Backrest is production only: the staging mount left `compose.backrest.yaml`; `backup-backrest-config.sh` writes production repositories only and stops when production `stack.env` or the password is missing (new `deploy/server/test/backup-backrest-config.test.sh`). A server whose `config.json` still lists `staging-*` repositories re-runs it with `--force` (`backup-dan-pemulihan.md`).
