# RS-130 — Document templates spec reads the storage path from config

- **Phase:** R (side task)
- **Status:** in-progress
- **Tier:** low (D-542): test-only change, CI is the check
- **Owner:** igi/intelligent-ptolemy-13o4x7
- **Agents and skills:** orchestrator, `backend`; `sigrak-session` (D-540)
- **Approver:** developer (D-541)
- **Approving PR:** this task's PR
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

- [ ] No hard-coded `tmp/test-storage` path left in the spec; paths come from `storagePaths.private`
- [ ] The spec file and the configuration suite pass once against `sigrak_test`, also with a custom `STORAGE_PRIVATE_PATH`
- [ ] No letterhead files left in `tmp/test-storage/private` after a run with a custom path

## Result

Filled in on finish.
