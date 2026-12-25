# RS-146 — The backup test's point-in-time check is off by one row

- **Phase:** R3 (operations)
- **Status:** in-progress
- **Tier:** medium (D-542: a fix to a test script; no production script or data changes)
- **Owner:** pw/peaceful-goodall-2mtdxy
- **Agents and skills:** `devops` (test script), `qa` (review); `sigrak-server`
- **Approver:** owner
- **Approving PR:** —
- **Depends on:** —
- **Can run in parallel with:** RS-91, RS-143 follow-up (#239, does not touch this file)
- **Context budget:** small (under 100K)

## Goal

`deploy/backup/test/local-test.sh` passes its point-in-time step because the target time and the expected row count describe the same moment, after proving that the missing row is a fault of the test and not a loss in the restore.

## Facts

- On 2026-12-25 the test failed in five of five runs with "PITR mismatch": the restored `generations` table has exactly one row fewer than expected, also on code without other changes.
- The target (`clock_timestamp()`) and the row count come from two `psql` calls, while a background writer adds a row about every 0.2 s. Likely cause, to be confirmed: the count includes a row committed after the target.

## Read first

- `deploy/backup/test/local-test.sh`: the writer (line 198), the target (line 256 on), the restore check (line 321 on)
- `docs/agent/decisions/process.md`: D-541, D-542

## Output

- `deploy/backup/test/local-test.sh`: target and count taken so that they belong together. A row whose `created_at` is before the target but which commits after it must not break the check. The check stays exact.

## Done when

- [ ] The cause is confirmed with the missing row's `created_at` and commit time against the target; a real loss in the restore is ruled out
- [ ] The check is still exact (row count, no row after the target, no `after-target` school)
- [ ] The full test passes several times in a row, including the status file and heartbeat steps after the check
- [ ] `qa` report in the PR

## Result

—
