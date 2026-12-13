# RS-90 — Attendance design draft

- **Phase:** R (Spensada series, before RS-91…RS-100)
- **Status:** in-progress (part b)
- **Tier:** medium (D-542): a design draft and decisions, no code
- **Owner:** rs/rs-90-attendance-design
- **Agents and skills:** orchestrator (main session); `Explore` / `system-analyst` / `database` sub-agents for the pack and SIGRAK reading, returning conclusions only; `qa` for the review; skills `sigrak-session`, `sigrak-interview` (if an owner choice comes up), `sigrak-web` (personal data in the model)
- **Approver:** owner (product, scope, release, D-541)
- **Approving PR:** this task's PR (one PR per part)
- **Depends on:** RS-78 (D-600…D-614, `docs/drafts/spensada-mapping.md`)
- **Can run in parallel with:** RS-73…RS-77 (that series has its own decision IDs; this task takes new IDs above the highest in `decisions/*.md` and *Removed IDs* when it records one)
- **Context budget:** large as a whole (D-556), so split into two parts of about 150K each; the pack and decision reading goes to sub-agents that return conclusions, files are read by excerpt

## Goal

Turn the Spensada pack and the RS-78 decisions into one design draft for the Kehadiran harian module, so the build tasks RS-91…RS-99 can start without reopening design questions.

## Read first

- `docs/agent/CONTEXT.md`
- `docs/agent/decisions/product.md`: D-600…D-614, D-520…D-523, D-557, D-304, D-303
- `docs/drafts/spensada-mapping.md` (by excerpt: the CONFLICT and NEW rows)
- `docs/agent/tasks/RS-78-spensada-attendance.md` (interview table, Result)
- `docs/sources/spensada/docs/05-business-rules.md`, `06-database-design.md`, `02-user-roles-and-permissions.md`, `09-page-and-route-specification.md` (by sub-agents); `reference/` is evidence only and is never copied into code
- `docs/final/data-model.md` (existing pupil, class and school-year tables)

## Parts

- **Part a (this session):** data model in `docs/drafts/attendance-design.md` — pupils, dated enrolments, scans partitioned with a unique key per pupil, date and kind (D-520), daily statuses as a rebuildable copy, recount queue, leave, corrections, devices and cards, change log; the open items RS-78 passed on that belong to the design: dated enrolments, the scan key with partitioning, grades 7–9 through RS-45. Owner interview first if a choice is theirs.
- **Part b (next session):** screens per role (Guru piket, Wali kelas, Wakil kepala, Kepala sekolah, Operator, gate station) with states, and the settings list for D-557 with the pack's defaults (key, type, default, level, who, build task), matched against `docs/drafts/settings-inventory.md`.

## Output

- `docs/drafts/attendance-design.md`
- New decisions (if any) in `docs/agent/decisions/<area>.md`, counts in `DECISIONS.md`

## Done when

- [x] Part a: data model section complete; dated enrolments, scan key and partitioning, grades 7–9 settled
- [ ] Part b: screens per role and the settings list complete
- [ ] `qa` review in each PR body, CI green

## Interview answers

| Round | Question | Answer | Decision |
|---|---|---|---|
| R1 | A correction waiting for the principal's approval | No effect until approved, like waiting leave | D-604 |
| R1 | Statuses in the wali kelas record | The same six as the gate | D-601 |
| R1 | Pupil not marked by the wali kelas at closing time | Counts as Hadir (owner chose this over a "Belum diisi" state) | D-601 |
| R1 | Status source changed mid-year | Applies from a date the school picks; earlier dates keep their source | D-601 |
| R2 | Special schedule scope | Whole school or one grade | D-602 |
| R2 | "Tanpa pelajaran" calendar days | Attendance days, like exam and event days | D-602 |
| R2 | Blocked card scanned on an offline device | Counts if made before the block; later scans not used and marked "Perlu diperiksa" | D-606 |
| Part b R1 | May a school turn `attendance.default_all_present` off after D-601? | Yes; when off, an unmarked day stays "Belum diisi" until the wali kelas fills it | D-601 |
| Part b R1 | Screen state of an unmarked wali kelas day between check-in close and check-out close | "Belum diisi" with "Dihitung Hadir pukul …" (the check-out close); today's recap leaves it out | D-601 |
| Part b R1 | Reminder to the wali kelas before the closing time | Yes, one in-app reminder, 60 minutes before, school setting | D-601 |
| Part b R2 | Retention of raw gate scans | Two school years, school setting | D-616 |
| Part b R2 | "Belum diisi" days when the school turned the default off | Left out of the percentage, shown as their own recap column | D-601 |

Developer's choices for the data model: D-615 (dated enrolments, monthly scan partitions with the two unique keys, rebuildable `attendance_days`, recount outbox, grade as a number).

## Next session

Part b: screens per role and the D-557 settings list, appended to `docs/drafts/attendance-design.md` as sections 11 and 12. Read the part a sections 4–9 for the entities the screens show; the pack's `docs/02-user-roles-and-permissions.md`, `docs/09-page-and-route-specification.md`, `docs/08-ui-ux-design-system.md` and the default values in `docs/05-business-rules.md` through a sub-agent; match keys against `docs/drafts/settings-inventory.md` (note the `feature.` vs `features.` prefix split between it and `configuration-model.md`) and `docs/drafts/admin-panel.md` for "Pengaturan sekolah". Open point for the owner at the start of part b: after D-601 (unmarked pupils count as Hadir in the wali kelas record), may a school still turn `attendance.default_all_present` off, or is it fixed? Also cover in the screen states what an unmarked wali kelas day shows between check-in close and check-out close (qa note). Also left for the build tasks: `docs/final/data-model.md` still shows the old `enrollments` and `attendance_records` rows; RS-91 and RS-94 update them when they write the migrations.

## Result

Filled in by the agent on finish.
