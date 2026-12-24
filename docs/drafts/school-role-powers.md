# School roles and the school power matrix (RS-92 part b, design)

- **Status:** draft for the developer (D-541); the owner's answers are included. Part b1 is built (#231), part b2 is in progress; what comes later is in §7
- **Task:** `docs/agent/tasks/RS-92-school-roles-accounts.md`, part b
- **Decisions:** D-690, D-691, D-693, D-610, D-682, D-522, D-182, D-558, D-559, D-560…D-562, D-576, D-578 (pattern), D-688, D-085, D-398, D-429
- **Defaults source:** `docs/drafts/attendance-design.md` §11.1, from the pack's matrix `docs/sources/spensada/docs/02-user-roles-and-permissions.md` §3–§6 (D-610)

## 1. What it builds on

- **Memberships:** `school_memberships` holds one row per (school, user, role) with an active or ended state; columns in [`data-model.md`](../final/data-model.md). A request runs under one base membership, picked with the role switch (`app/tenancy/active_membership.ts`, `app/accounts/memberships.ts`).
- **Role checks:** `requireRole(ctx, role)` (`app/accounts/http.ts`) and role literals guard the operator's and principal's own actions; they stay.
- **Staff power matrix (RS-74, D-578):** the pattern for this one, kept separate: code defaults in `app/staff/powers.ts`, `role_powers` cells, the `powers` stamp, change items `role_power`. School roles are not in it.
- **Feature switches (D-576):** `app/configuration/features/`; targets national, plan, level, region, school and rollout.
- **Profil Jenjang:** `docs/data/profiles/{sd,mi,smp,mts}.json`, read by `loadLevelProfiles` (`app/curriculum/policy/level_profiles.ts`).
- **Logs and notices:** `staff_activity_logs` cannot be read by schools, and the bell knows only Kabar and help replies (a notifications table comes in R5), so role changes and resets have their own table (§4).
- **Homeroom:** `classes.homeroom_teacher_id` per school year. Attendance is not built yet.

## 2. Roles as memberships (D-690)

**One membership row per role**, not a roles set on one membership: it is the existing shape (unique key, `started_on`/`ended_on` history per role, `public_id`, RLS, FKs). Giving inserts a row or reactivates the ended one (the unique key covers ended rows); removing sets `status = 'ended'`, `ended_on = today`.

| Kind | Roles | Role switch | Given by |
|---|---|---|---|
| Base | `principal`, `operator`, `teacher` | yes, unchanged | console and invitations (part a) |
| Added (D-682) | `guru_piket`, `wakil_kepala`, `guru_bk` | no | the operator, to another account with an active `teacher` row in the same school; Tim SIGRAK from the console |
| Derived | `wali_kelas` | no | from `classes.homeroom_teacher_id` in the active school year; never stored |

Effective roles of a request = the active base membership's role; only while that is `teacher`, also ∪ the user's active added roles in **that school** whose availability switch is on (§3.5) ∪ `wali_kelas` when they hold a homeroom there. The role switch between base roles stays as today (owner); rights are never merged across schools (D-398).

**Migration (database, forward-only, D-085).** Recreate `school_memberships_role_check` with the six values; a deferrable constraint trigger refusing an active added-role row without an active `teacher` row for the same school and user, and ending added rows when that `teacher` row ends (second wall, D-398); the `school_role_events` table (§4) with RLS by school. RLS of `school_memberships` is unchanged.

**Readers to adjust (backend).** `resolveActiveMembership` and `activeMembershipsOf` filter base roles; the console school list counts `count(DISTINCT user_id)` (`schools_controller.ts` l.96); the support-session member list; reset eligibility in `school_accounts.ts` (added rows never block an operator reset). `MembershipRole` splits into `BaseRole | AddedRole`; `ActiveMembership.role` stays `BaseRole`; `ctx.schoolRoles` (a set) is added.

## 3. The school power matrix (D-690)

### 3.1 Catalogue and defaults (code)

`app/school_roles/powers.ts`, one entry per power: `key`, `feature` (the feature switch the power belongs to; null: always on), `group`, `scopes` (allowed cell values), `defaults` per role, and optionally `undated` and `locked` (the whole row, §3.2).

- **Cells hold a scope** (pack §5): `none`, `numbers` (counts only), `today`, `own_class` (wali kelas, within the backdating limit), `handled_pupils` (only pupils this person is the one responsible for, any date; refused unless the check's target says so; the Guru BK's counselling records, D-522), `all` (within the backdating limit), `all_any_date` (no limit), `yes` (no pupil data). A role missing from `defaults` is `none`.
- **Dates fail closed:** `today`, `own_class` and `all` refuse a check without a date. Only the catalogue lifts this, never the caller: `undated: true` marks the powers that are not about one date and have no backdating limit in §11.1 (`attendance.recap`, `attendance.leave_attachments`, `attendance.log`). A date that is given is still checked.
- **Editable columns** (a school changes them on Peran sekolah, §3.4): `teacher` (the pack's "Staf"), `wali_kelas`, `guru_piket`, `wakil_kepala`, `guru_bk`.
- **Defaults** are the §11.1 table; a row whose rights differ in kind is split into several powers (leave: enter, view, verify). Today's board with names (`attendance.board_names`) is `today`, and `own_class` for wali kelas; it does not offer `all_any_date`, because another date is the class list or the recap. Wakil kepala holds exactly its §11.1 column (owner).
- **Powers ship before their screens:** the attendance powers are declared now; the attendance build calls them. A power whose feature is not shipped shows in the matrix with "Belum tersedia"; the school can already set it, and it counts once the feature is on.
- **Labels** in the new `resources/lang/id/school_roles.json` (`powers.<key>`, `scopes.<scope>`); role names in `accounts.roles.*` and the D-563 term keys `terms.role.<role>`.

### 3.2 Locked in code (owner)

Not cells, no school edit changes them:
- the `operator` and `principal` columns (as the Pemilik column, D-578);
- BK content (D-522): only the responsible Guru BK and the principal read counselling records; pengawas and SIGRAK staff never;
- giving and removing roles, account creation and resets (operator, D-182); editing the matrix (operator proposes, principal approves).

**Second wall:** the database refuses a stored cell or a change item for `principal` or `operator`, or for a power that starts with `accounts.` or `counselling.`. A new locked power outside those two groups needs that check extended.

A national default matrix that Tim SIGRAK edits comes later as its own task; until then the code default is the national value.

### 3.3 Storage of school changes

`school_role_powers` holds only changed cells, no seed; columns, checks and RLS in [`data-model.md`](../final/data-model.md). Every write bumps the school's stamp `powers:school:<id>`.

- **Resolution per cell** (`scopeOf`): the school's stored scope, else the code default. A stored scope counts only in an editable cell and while the catalogue still allows it. Untouched cells follow later code defaults, which matters because most powers ship before their screens.
- **Removing a scope from a power** later needs a data migration in the same change that decides its stored rows: falling back to a wider default would widen a right nobody approved, and the page cannot clear such a cell.
- **Rejected:** one registry setting for the whole matrix (nearest level wins replaces the whole value and loses per-cell history).

### 3.4 Editing (change flow)

The change subject `school_role_power` has the key `<role>:<power>`, the school level, and as value the scope or `clears` (back to the default). Ringkasan, Persetujuan, Riwayat versi, Pulihkan, Jadwalkan, audit and the school's settings log come from the change flow (D-560, D-562).

- **Page:** on Peran sekolah (`/peran-sekolah`) the picks stay a draft until "Tinjau perubahan" opens the Ringkasan, at most 150 cells at a time (more than the matrix has). Picking the default scope is the same as "Kembalikan ke bawaan", so no row repeats a default. Waiting and scheduled changes show on their cell.
- **Who:** the operator proposes, the principal approves (owner); the principal's own change applies after Ringkasan. Tim SIGRAK proposes for a school within scope with `access.manage`, waiting for Pemilik (D-561); the console page for it is still to come (§7).
- **Who reads the console's Riwayat versi of these cells:** staff whose `settings.view` reaches the school, like the school's other settings; restoring also needs `access.manage`.
- **Checks on propose and apply:** known role and power; scope in the power's list; editable column; not a locked rule (§3.2). The operator never changes a column of an added role they hold; a change is not applied when its proposer holds that role by then.

### 3.5 Availability per level: Profil Jenjang and switches

- **Profiles:** every profile version (SD, MI, SMP, MTs) lists all three added roles with a default availability: `"school_roles": [{"role": "guru_piket", "available": true}, {"role": "wakil_kepala", "available": true}, {"role": "guru_bk", "available": true}]` for SMP and MTs; SD and MI the same list with only `guru_piket` true. `ProfileVersion` gets the typed key; a unit test checks the codes against `ADDED_ROLES`. The `sd.json` and `mi.json` edit is recorded by D-690, with no data re-review.
- **Switches:** each added role has a feature switch, `features.role_guru_piket`, `features.role_wakil_kepala`, `features.role_guru_bk` (targets: global, level, region, school; D-559), so Tim SIGRAK can turn Guru BK or Wakil kepala on for single SD/MI schools or several. The entry gets a profile default: for a school, the code default is the profile's `available` for its levels in the active school year (several levels: on when any is on, D-576). A level, region or school target overrides it; a locked national-level off still wins. Changes follow D-561 like every switch.
- **When off:** the role is not offered and cannot be given. Existing holders keep their rows (shown with "Nonaktif"), but the role adds no rights while the switch is off; the operator may still remove it. Once on, the role works fully.
- Powers also need their own feature on: `schoolCan` checks both (§3.6).

### 3.6 Evaluating a check

```
schoolCan(ctx, power, target?) =
  (power.feature is null ∨ (it is a registered switch ∧ features.enabled(power.feature, school, user)))
  ∧ ∃ role ∈ effectiveRoles(ctx): covers(scopeOf(school, role, power), target)
effectiveRoles: the active base role; for `teacher` also ∪ added roles whose availability switch is on ∪ wali_kelas
covers: all_any_date → any pupil, any date; all → date ≥ today − backdating limit (limit unknown: today only);
        own_class → target class ∈ the user's homeroom classes ∧ date window;
        handled_pupils → the target says the user is the one responsible, any date;
        today → date = today (Asia/Jakarta); numbers → aggregate only; yes → no target;
        today, own_class, all without a date → refused, unless the power is `undated`;
        a date after today → refused (every scope but numbers and yes)
```

`app/school_roles/access.ts` reads the effective roles and the school's cells once per request. The cells come from a cache per school (`app/school_roles/school_cells.ts`) that compares the stamp first, so a change counts on the next request; when the cells cannot be read, the request fails instead of using the defaults. As the screens ship, menus and the palette hide what `schoolCan` refuses (as D-577). Existing `requireRole` checks stay for the locked operator/principal actions; new code uses `requirePower(ctx, power, target)`.

## 4. Giving and removing roles, and password resets (D-691, D-693)

- **Endpoints:** app (operator group, `start/routes/auth.ts`): `POST /guru/:membership/peran` (body `role`), `POST /guru/:membership/peran/:peran/cabut`, `:peran` ∈ `guru-piket`, `wakil-kepala`, `guru-bk`. Console (`start/routes/console.ts`): `POST /sekolah/:school/anggota/:membership/peran` and `…/peran/:peran/cabut`, under the power that guards console invitations today.
- **Rules (`app/school_roles/grants.ts`, one transaction: tenant in the app, staff in the console):** the target is an active `teacher` row of this school; giving needs the role's switch on for the school, removing does not; giving an active role is a no-op, removing an absent one is refused neutrally; the operator never gives or removes a role on their own account (Tim SIGRAK does, from the console); rate limited per account (D-479). The operator needs no power of the role it gives (D-682 lets it give Guru BK, whose content it cannot read); the safeguards are the log and the principal's notice.
- **Log:** a `school_role_events` row for every role given, removed (`grant`, `remove`) or ended with the teacher's membership (`ended_with_teacher`), plus `logSystemActivity('school_role.grant' | 'school_role.remove', …)` (`logStaffActivity` in the console). Columns, grants and RLS in [`data-model.md`](../final/data-model.md).
- **Password resets (owner, D-693):** every reset the operator does, for any account and with either result, writes one row in the transaction that resets the password: `bk_password_reset` when the account has a `guru_bk` row in the school, active or ended (removing the role first does not hide it), else `password_reset`, without a role. A console reset writes a `bk_password_reset` row in each school where the account has such a row, shown as "Tim SIGRAK"; other console resets write none. A row never holds the password, the link or the WhatsApp number. The account's confirmed email gets the usual reset notice (D-688).
- **Log pengaturan:** operator and principal read the rows on `/log-pengaturan` (prop `roleChanges`: newest first, at most 100; D-562). They leave out whether the principal has read them (no `seen`); only Persetujuan shows it.
- **Principal's notice:** Persetujuan only, no email (owner): a list "Perubahan peran dan kata sandi" (at most 100 rows, unread first, plus the total unread count) with "Tandai sudah dibaca"; unread rows count in the principal's existing header badge until `principal_seen_at` is set. Marking (`POST /persetujuan/perubahan-peran/tandai-dibaca`) sends the ids of the unread rows listed (`ids`, 1 to 100), so rows the page never showed stay unread. The R5 notifications table may later feed the bell from the same rows.
- **Kept 30 days (owner, D-693):** the daily job `school-role-events-prune` deletes a row 30 days after it was written, read or unread, through `prune_school_role_events()`. The app and staff roles cannot delete rows, and the function takes no arguments, so nobody can empty the log early.

## 5. Data model

[`data-model.md`](../final/data-model.md) is the source for `school_memberships`, `school_role_events`, `school_role_powers`, the `school_role_power` change items and versions, and the `powers:school:<id>` stamps.

Flag for a separate docs pass (not RS-92's rows): its general rule on student data lets the homeroom teacher see BK notes, against D-522.

## 6. Build split

- **b1 (#231):** roles, availability, giving and removing, the principal's list, the catalogue and `schoolCan`, and the matrix page without editing.
- **b2:** password resets and the 30-day retention (§4), then the editable matrix: the table, the change subject, stored cells in `schoolCan`, and the pickers on Peran sekolah (§3.3, §3.4, §3.6).

File lists are in the PRs.

## 7. Still to come

- **Indonesian PDFs and the handbook:** a separate docs PR (D-156).
- **`attendance.leave_view`:** before attendance ships, decide whether Guru piket and Guru BK see leave of any date (the default now) or only within the backdating limit; §11.1 of the attendance design names the limit only for entering and changing leave.
- **Console page** where Tim SIGRAK proposes a matrix change for a school (§3.4).
- **National default matrix** for school roles (Tim SIGRAK proposes, Pemilik approves), its own task (§3.2).
- **Daily duty schedule** for Guru piket (D-682).

## 8. Decisions

Recorded as D-690, D-691 and D-693 in `docs/agent/decisions/product.md`; those entries are the source.
