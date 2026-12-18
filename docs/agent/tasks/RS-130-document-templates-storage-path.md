# RS-130 — Document templates spec reads the storage path from config

- **Phase:** R (side task)
- **Status:** done
- **Tier:** low (D-542): test-only change, CI is the check
- **Owner:** igi/intelligent-ptolemy-13o4x7
- **Agents and skills:** orchestrator, `backend`; `sigrak-session` (D-540)
- **Approver:** developer (D-541)
- **Approving PR:** #223
- **Depends on:** —
- **Can run in parallel with:** RS-91, RS-92, RS-46 part d (no shared files)
- **Context budget:** small (under 60K); read files by excerpt (D-556)

## Goal

`tests/functional/configuration/document_templates.spec.ts` hard-codes `tmp/test-storage/private` (lines 261, 641, 735, 755, 1116). Read the private disk path from config (`storagePaths.private` in `config/drive.ts`) so runs with their own `STORAGE_PRIVATE_PATH` (parallel agents, D-442) pass and leave no letterheads behind. Found in RS-111.

## Read first

- `config/drive.ts` (`storagePaths`)
- `tests/functional/configuration/document_templates.spec.ts` (the lines above)

## Output

- `tests/functional/configuration/document_templates.spec.ts` only (no shared storage-path test helper exists)

## Done when

- [x] No hard-coded `tmp/test-storage` path left in the spec; paths come from `storagePaths.private`
- [x] The spec file and the configuration suite pass once against `sigrak_test`, also with a custom `STORAGE_PRIVATE_PATH`
- [x] No letterhead files left in `tmp/test-storage/private` after a run with a custom path

## Result

The spec now builds every private storage path with `join(storagePaths.private, …)` from `#config/drive` (letterhead cleanup in setup, three removed-file cases, the stored-key read); the unused `app` import is gone. Only the spec changed; no shared helper was needed.

Checks against `sigrak_test`, one run at a time: eslint on the file clean, `tsc --noEmit` clean; the spec 24/24 with the default path and 24/24 with `STORAGE_PRIVATE_PATH=tmp/rs130-private` (the custom folder was used and left empty, `tmp/test-storage/private` stayed empty); `tests/functional/configuration/` 409/409, no files left behind. Low tier: CI is the review. Approving PR: #223. No follow-ups.
