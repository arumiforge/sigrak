# RS-146 — The backup test's point-in-time check is off by one row

- **Phase:** R3 (operations)
- **Status:** done
- **Tier:** medium (D-542: a fix to a test script; no production script or data changes)
- **Owner:** pw/peaceful-goodall-2mtdxy
- **Agents and skills:** `devops` (test script), `qa` (review); `sigrak-server`
- **Approver:** owner
- **Approving PR:** #240
- **Depends on:** —
- **Can run in parallel with:** RS-91, RS-143 follow-up (#239, does not touch this file)
- **Context budget:** small (under 100K)

## Goal

`deploy/backup/test/local-test.sh` passes its point-in-time step because the target time and the expected row count describe the same moment, after proving that the missing row is a fault of the test and not a loss in the restore.

## Facts

- On 2026-12-25 the test failed in five of five runs with "PITR mismatch": the restored `generations` table has exactly one row fewer than expected, also on code without other changes.
- **Cause, confirmed.** The target (`clock_timestamp()`) and the row count come from two `psql` calls about 0.1 s apart, while the writer commits a row about every 0.23 s. A row committed between the two is counted but lies after the target. It is a race, so the old test also passes at times. Here it missed in about a quarter of the tries; why it hit five of five in the earlier runs was not measured (a longer gap between the two calls on a busier machine would do it).
- **Measured** on 2026-12-25 with a temporary copy of the test (`track_commit_timestamp = on`; one server, 18 targets, each restored from S3 and compared row by row with the live table):

| How target and count were taken | Targets | Count one too high | Rows lost or extra in the restore |
|---|---|---|---|
| Old, two calls | 9 | 2 | 0 |
| Old, a slow transaction open at the target | 1 | 0 | 0 |
| Under `LOCK TABLE … IN SHARE MODE` | 8 | 0 | 0 |
| Under the lock, a slow transaction open when it is asked for | 1 | 0 | 0 |

- In each mismatch the extra row was created and committed after the target (for example target 03:30:53.411, row created and committed 03:30:53.511). "Lost" means committed at or before the target but not restored: none in any restore, and no content differed. The restore is right; the expectation was wrong.
- PostgreSQL's recovery stops on commit time, not on `created_at`: a row created at 03:31:05.18 and committed at 03:31:09.19 was rightly absent for target 03:31:06.27.

## Approach

Take both values in one transaction that holds `LOCK TABLE generations IN SHARE MODE`. The lock waits for open transactions that wrote to the table and holds back new writes until the count is done, so every counted row committed before the target and every other row commits after it. The writer waits a moment and goes on by itself, so rows still follow right after the target. Pass the statements with `-c`: the script's `psql` helper does not hand over stdin. The check at the restore stays as it is.

## Read first

- `deploy/backup/test/local-test.sh`: the sections "Continuous writes", "Point-in-time target" and "point-in-time restore"
- `docs/agent/decisions/process.md`: D-541, D-542

## Output

- `deploy/backup/test/local-test.sh`: target and count taken so that they belong together. A row whose `created_at` is before the target but which commits after it must not break the check. The check stays exact.

## Done when

- [x] The cause is confirmed with the missing row's `created_at` and commit time against the target; a real loss in the restore is ruled out
- [x] The check is still exact (row count, no row after the target, no `after-target` school)
- [x] The full test passes several times in a row, including the status file and heartbeat steps after the check
- [x] `qa` report in the PR

## Result

Done in #240. `local-test.sh` reads the target time and the row count in one statement under `LOCK TABLE generations IN SHARE MODE`; the check at the restore is unchanged and exact.

- **Full test, four runs in a row** on `a9533583` (2026-12-25), all exit 0: restored and expected rows 201,240 · 201,252 · 201,235 · 201,245. Each run went on through the status files (`backup`, `restore-drill`) and the heartbeats (db 3, wal, files, copy and drill 1 each).
- **Stress run** with the committed target block: 20 targets on one server, two of them asked for while a slow transaction was open, each restored from S3 and compared with the live rows' commit times: 20 exact, no row lost, extra or different.
- `shellcheck -x` and `bash -n` report nothing. `qa` passed the change; its report is in the PR.
- Not explained: why the old test failed five of five earlier, when it missed in about a quarter of the tries here.
- Follow-ups: none.
