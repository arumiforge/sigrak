# RS-90 — Attendance design draft

- **Phase:** R (Spensada series, before RS-91…RS-100)
- **Status:** in-progress (part a)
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

- [ ] Part a: data model section complete; dated enrolments, scan key and partitioning, grades 7–9 settled
- [ ] Part b: screens per role and the settings list complete
- [ ] `qa` review in each PR body, CI green

## Next session

Filled in at hand-off.

## Result

Filled in by the agent on finish.
