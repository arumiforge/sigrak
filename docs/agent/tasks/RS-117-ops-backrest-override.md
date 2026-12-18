# RS-117 — sigrak-ops always loads the Backrest override

- **Phase:** R (side task)
- **Status:** in-progress
- **Tier:** low
- **Owner:** igi/eloquent-edison-loayvb
- **Agents and skills:** `devops`; skill `sigrak-server`
- **Approver:** owner (developer role, D-541)
- **Approving PR:** the session PR on `igi/eloquent-edison-loayvb`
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

- [ ] Every sigrak-ops start path loads the override; alias updated
- [ ] Scripts that start sigrak-ops (if any) pass their tests (`deploy/server/test/`)

## Result

—
