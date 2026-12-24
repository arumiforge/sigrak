# School roles and the school power matrix (RS-92 part b, design)

- **Status:** draft for the developer (D-541); owner answers of 2026-12-19 included; build in parts b1 and b2
- **Task:** `docs/agent/tasks/RS-92-school-roles-accounts.md`, part b
- **Decisions:** D-690, D-691 (to be recorded), D-610, D-682, D-522, D-182, D-558, D-559, D-560…D-562, D-576, D-578 (pattern), D-688, D-085, D-398, D-429
- **Defaults source:** `docs/drafts/attendance-design.md` §11.1, from the pack's matrix `docs/sources/spensada/docs/02-user-roles-and-permissions.md` §3–§6 (D-610)

## 1. Current state

**Membership roles.** `school_memberships` holds one row per (school, user, role): `role` varchar(20) with CHECK `school_memberships_role_check` ∈ {`principal`, `operator`, `teacher`}, `status` ∈ {`active`, `ended`} with `(status = 'ended') = (ended_on IS NOT NULL)`, unique (`school_id`, `user_id`, `role`), one active principal per school (partial unique index). RLS through `schoolRls('school_memberships', { userColumn: 'user_id' })`. Model `app/models/school_membership.ts` (`MembershipRole` union).

**Role switch.** A request runs under one membership: `resolveActiveMembership` (`app/tenancy/active_membership.ts`) takes the session's public id, else the earliest active row; `activeMembershipsOf` (`app/accounts/memberships.ts`) lists every active row for the switch. Neither filters by role.

**School permission checks.** No school power concept. Checks are role literals on the active membership: `requireRole(ctx, role)` (`app/accounts/http.ts`), inline `['operator','principal'].includes(membership.role)` in school settings, print, palette, `school_terms.ts`, and the change flow (`changeBy.school: 'operator'`, `schoolApproval: 'principal'`). No policies or bouncer.

**Staff power matrix (RS-74, D-578).** Code defaults `POWERS` (`app/staff/powers.ts`); `role_powers` boolean cells, seeded once, staff-only RLS, a trigger bumps the `powers` stamp in `config_stamps`; `app/staff/power_matrix.ts` reloads on a moved stamp. Edits are change items `subject_kind = 'role_power'` (`app/configuration/role_powers.ts`, `changes.ts`). D-578 keeps school roles outside this matrix.

**Feature switches.** `FEATURE_ENTRIES` (`app/configuration/features/entries.ts`, a boolean code default, allowed targets `global`, `plan`, `level`, `region`, `school`, `rollout`), evaluated in `features/evaluate.ts` (D-576: several levels give off when any level is explicitly off).

**Profil Jenjang.** `docs/data/profiles/{sd,mi,smp,mts}.json`, `versions[]` by school year, read from disk by `loadLevelProfiles` (`app/curriculum/policy/level_profiles.ts`, type `ProfileVersion`). No role list yet.

**Audit and notices.** Operator actions call `logSystemActivity` → `staff_activity_logs`, which schools cannot read. The bell knows Kabar and help replies only (a notifications table comes in R5). The principal's Persetujuan count already reaches the header (`inertia_middleware.ts`). Operator resets (part a) mail a notice to a confirmed email (D-688).

**Homeroom.** `classes.homeroom_teacher_id` per school year; Wali kelas is an assignment. Attendance is not built yet.

## 2. Roles as memberships (D-690)

**One membership row per role**, not a roles set on one membership: it is the existing shape (unique key, `started_on`/`ended_on` history per role, `public_id`, RLS, FKs). Giving inserts a row or reactivates the ended one (the unique key covers ended rows); removing sets `status = 'ended'`, `ended_on = today`.

| Kind | Roles | Role switch | Given by |
|---|---|---|---|
| Base | `principal`, `operator`, `teacher` | yes, unchanged | console and invitations (part a) |
| Added (D-682) | `guru_piket`, `wakil_kepala`, `guru_bk` | no | the operator, to another account with an active `teacher` row in the same school; Tim SIGRAK from the console |
| Derived | `wali_kelas` | no | from `classes.homeroom_teacher_id` in the active school year; never stored |

Effective roles of a request = the active base membership's role ∪ the user's active added roles in **that school** whose availability switch is on (§3.5) ∪ `wali_kelas` when they hold a homeroom there. The role switch between base roles stays as today (owner); rights are never merged across schools (D-398).

**Migration (database, forward-only, D-085).** Recreate `school_memberships_role_check` with the six values; a deferrable constraint trigger refusing an active added-role row without an active `teacher` row for the same school and user, and ending added rows when that `teacher` row ends (second wall, D-398); the `school_role_events` table (§4) with RLS by school. RLS of `school_memberships` is unchanged.

**Readers to adjust (backend).** `resolveActiveMembership` and `activeMembershipsOf` filter base roles; the console school list counts `count(DISTINCT user_id)` (`schools_controller.ts` l.96); the support-session member list; reset eligibility in `school_accounts.ts` (added rows never block an operator reset). `MembershipRole` splits into `BaseRole | AddedRole`; `ActiveMembership.role` stays `BaseRole`; `ctx.schoolRoles` (a set) is added.

## 3. The school power matrix (D-690)

### 3.1 Catalogue and defaults (code)

`app/school_roles/powers.ts`, one entry per power: `key`, `feature` (the feature switch the power belongs to; null: always on), `group`, `scopes` (allowed cell values), `defaults` per role, and optionally `undated` and `locked` (the whole row, §3.2).

- **Cells hold a scope** (pack §5): `none`, `numbers` (counts only), `today`, `own_class` (wali kelas, within the backdating limit), `handled_pupils` (only pupils this person is the one responsible for, any date; refused unless the check's target says so; the Guru BK's counselling records, D-522), `all` (within the backdating limit), `all_any_date` (no limit), `yes` (no pupil data). A role missing from `defaults` is `none`.
- **Dates fail closed:** `today`, `own_class` and `all` refuse a check without a date. Only the catalogue lifts this, never the caller: `undated: true` marks the powers that are not about one date and have no backdating limit in §11.1 (`attendance.recap`, `attendance.leave_attachments`, `attendance.log`). A date that is given is still checked.
- **Editable columns:** `teacher` (the pack's "Staf"), `wali_kelas`, `guru_piket`, `wakil_kepala`, `guru_bk`.
- **Defaults** are the §11.1 table; a row whose rights differ in kind is split into several powers (leave: enter, view, verify). Today's board with names (`attendance.board_names`) is `today`, and `own_class` for wali kelas. Wakil kepala holds exactly its §11.1 column (owner).
- **Powers ship before their screens:** the attendance powers are declared now; the attendance build calls them. A power whose feature is not shipped shows in the matrix with "Belum tersedia".
- **Labels** in the new `resources/lang/id/school_roles.json` (`powers.<key>`, `scopes.<scope>`); role names in `accounts.roles.*` and the D-563 term keys `terms.role.<role>`.

### 3.2 Locked in code (owner)

Not cells, no school edit changes them:
- the `operator` and `principal` columns (as the Pemilik column, D-578);
- BK content (D-522): only the responsible Guru BK and the principal read counselling records; pengawas and SIGRAK staff never;
- giving and removing roles, account creation and resets (operator, D-182); editing the matrix (operator proposes, principal approves).

A national default matrix that Tim SIGRAK edits comes later as its own task; until then the code default is the national value.

### 3.3 Storage of school changes (b2)

`school_role_powers` (sparse, no seed): `school_id` FK CASCADE, `role` (CHECK: the editable columns), `power` varchar(80) (format CHECK as `role_powers`), `scope` varchar(20), `version` ≥ 1, `change_request_id` FK SET NULL, `updated_by_user_id` / `updated_by_staff_id` FK SET NULL, timestamps; PK (`school_id`, `role`, `power`). RLS by `school_id` plus the staff policy; a statement trigger bumps `powers:school:<id>` in `config_stamps`.

- **Resolution per cell:** school row, else code default. Untouched cells follow later code defaults, which matters because most powers ship before their screens.
- **Rejected:** one registry setting for the whole matrix (nearest level wins replaces the whole value and loses per-cell history).

### 3.4 Editing (b2, change flow)

A new change subject `school_role_power`, key `<role>:<power>`, school level, value the scope or "clear" (back to the default). Ringkasan, Persetujuan, Riwayat versi, Pulihkan, Jadwalkan, audit and the school's settings log come from the change flow (D-560, D-562).
- **Who:** the operator proposes, the principal approves (owner); the principal's own change applies after Ringkasan. Tim SIGRAK proposes for a school within scope with `access.manage`, waiting for Pemilik (D-561).
- **Checks on propose and apply:** known role and power; scope in the power's list; editable column; not a locked rule (§3.2). The operator never changes a column of an added role they hold.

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

`app/school_roles/access.ts` reads the effective roles once per request and uses the code defaults in b1; b2 adds the school's cells (stamp-checked cache per school). As the screens ship, menus and the palette hide what `schoolCan` refuses (as D-577). Existing `requireRole` checks stay for the locked operator/principal actions; new code uses `requirePower(ctx, power, target)`.

## 4. Giving and removing roles (D-691)

- **Endpoints:** app (operator group, `start/routes/auth.ts`): `POST /guru/:membership/peran` (body `role`), `POST /guru/:membership/peran/:peran/cabut`, `:peran` ∈ `guru-piket`, `wakil-kepala`, `guru-bk`. Console (`start/routes/console.ts`): `POST /sekolah/:school/anggota/:membership/peran` and `…/peran/:peran/cabut`, under the power that guards console invitations today.
- **Rules (`app/school_roles/grants.ts`, one transaction: tenant in the app, staff in the console):** the target is an active `teacher` row of this school; giving needs the role's switch on for the school, removing does not; giving an active role is a no-op, removing an absent one is refused neutrally; the operator never gives or removes a role on their own account (Tim SIGRAK does, from the console); rate limited per account (D-479). The operator needs no power of the role it gives (D-682 lets it give Guru BK, whose content it cannot read); the safeguards are the log and the principal's notice.
- **Log:** a `school_role_events` row (`school_id`, `user_id`, `role`, `action` ∈ {`grant`, `remove`, `ended_with_teacher`, `bk_password_reset`}, `by_user_id` / `by_staff_id`, `created_at`, `principal_seen_at` nullable; RLS by school) plus `logSystemActivity('school_role.grant' | 'school_role.remove', …)` (`logStaffActivity` in the console). Operator and principal read the events on Log pengaturan (`/log-pengaturan`, prop `roleChanges`: newest first, at most 100; D-562).
- **Principal's notice:** Persetujuan only, no email (owner): a list "Perubahan peran" (at most 100 rows, unread first, plus the total unread count) with "Tandai sudah dibaca"; unread rows count in the principal's existing header badge until `principal_seen_at` is set. Marking (`POST /persetujuan/perubahan-peran/tandai-dibaca`) sends the ids of the unread rows listed (`ids`, 1 to 100), so rows the page never showed stay unread. The R5 notifications table may later feed the bell from the same rows.
- **Guru BK reset (owner):** the operator's reset of an account with a `guru_bk` row in the school, active or ended, stays allowed (removing the role first does not hide the reset); it writes a `bk_password_reset` event (the principal sees it on Persetujuan) and the Guru BK's confirmed email gets the existing reset notice (D-688).
- **Ending a teacher's membership** ends their added roles with an `ended_with_teacher` event.

## 5. `docs/final/data-model.md` rows (RS-92's rows)

- `school_memberships`: `role` ∈ six values; added roles need an active `teacher` row (trigger); role switch lists base roles only; rights are the union within one school, added roles only while their switch is on; `wali_kelas` derived, never stored (b1).
- New `school_role_events` (b1); new `school_role_powers` (b2).
- `setting_change_items.subject_kind` gains `school_role_power`; `config_stamps` gains `powers:school:<id>` (b2).
- Flag for a separate docs pass (not RS-92's rows): the general rule at l.36 lets the homeroom teacher see BK notes, against D-522.

## 6. Build split

Part b is split: the change-flow subject in `changes.ts` (about 5,000 lines) does not fit with the rest in one session of about 150K.

### b1: roles, availability, grants, notice, catalogue, checks (about 120K)

- **database:** `database/migrations/<ts>_add_school_added_roles.ts` (role CHECK, constraint trigger, `school_role_events` with RLS and grants); `database/schema.ts` (regenerated).
- **backend:**
  - new `app/school_roles/roles.ts` (base, added, derived codes; switch key per added role), `app/school_roles/powers.ts` (catalogue, §11.1 defaults, locked rules), `app/school_roles/access.ts` (effective roles, `schoolCan`), `app/school_roles/grants.ts`, `app/school_roles/events.ts` (log, Persetujuan list, mark seen, badge count);
  - new `app/controllers/school/teacher_roles_controller.ts`, `app/validators/school_roles.ts`;
  - changed `app/models/school_membership.ts`, `app/tenancy/active_membership.ts`, `app/accounts/memberships.ts`, `app/accounts/http.ts` (`requirePower`), `app/accounts/school_accounts.ts`, `app/controllers/school/teachers_controller.ts` (roles in the list, BK reset event), `app/controllers/school/approvals_controller.ts` (Perubahan peran list, mark seen), `app/middleware/inertia_middleware.ts` (badge count), `app/controllers/staff/schools_controller.ts` (distinct count, console give/remove), `app/configuration/features/entries.ts` and `app/configuration/features/evaluate.ts` (three switches, profile default), `app/curriculum/policy/level_profiles.ts` (type only);
  - `start/routes/auth.ts`, `start/routes/console.ts` (two lines each);
  - `docs/data/profiles/{sd,mi,smp,mts}.json`;
  - tests: new `tests/functional/school_roles/grants.spec.ts`, `tests/functional/school_roles/notice.spec.ts`, `tests/unit/school_roles/powers.spec.ts`, `tests/unit/school_roles/availability.spec.ts`.
- **frontend:** `inertia/pages/accounts/teachers.tsx` (role chips, "Atur peran" dialog, "Nonaktif" chip), `inertia/pages/school/approvals.tsx` (Perubahan peran), new `inertia/pages/school/school_roles.tsx` (read-only matrix with defaults and "Belum tersedia"), the console school page's member list (give/remove); `resources/lang/id/accounts.json`, new `resources/lang/id/school_roles.json`, `nav.json` (one line).
- **docs:** `docs/final/data-model.md` membership and events rows.

### b2: editable matrix (about 130K, after b1 merges)

- **database:** `database/migrations/<ts>_create_school_role_powers_table.ts` (table, RLS, stamp trigger, `setting_change_items.subject_kind` CHECK); `database/schema.ts`.
- **backend:** new `app/configuration/school_role_powers.ts` (input, checks, apply); changed `app/configuration/changes.ts` (subject wiring), `app/school_roles/access.ts` (stored cells and stamp cache); new `app/controllers/school/school_roles_controller.ts`; `start/routes/auth.ts`; tests `tests/functional/school_roles/matrix_changes.spec.ts`, `tests/unit/school_roles/resolution.spec.ts`.
- **frontend:** `inertia/pages/school/school_roles.tsx` (editable cells, Kembalikan ke bawaan), the subject's rows in `inertia/pages/school/setting_change_summary.tsx`, `approvals.tsx` and `setting_log.tsx`; `resources/lang/id/school_roles.json`.
- **docs:** `docs/final/data-model.md` rows for `school_role_powers`, change items and stamps.

b2 extends `access.ts`, `school_roles.tsx`, `approvals.tsx` and `school_roles.json` from b1, so it starts after b1 merges.

## 7. Open questions

None blocking. Later tasks: the national default matrix for school roles (Tim SIGRAK, Pemilik approves); a daily duty schedule for Guru piket (D-682).

## 8. Proposed decision text (IDs given by the orchestrator)

- **D-690 — School roles as memberships, the school power matrix and availability per level.** Guru piket, Wakil kepala and Guru BK are rows in `school_memberships` (one per role), given only to an account with an active Guru row in the same school and ended with it; they are not choices in the role switch, which stays for the base roles. Wali kelas comes from the homeroom assignment. A request's rights are the active base role's plus the added and derived roles in that school. Every Profil Jenjang lists the three added roles with a default availability (SMP and MTs all on; SD and MI only Guru piket on); each added role has a feature switch (D-559) whose default comes from the profile, so Tim SIGRAK can turn a role on for a level or single schools. A role whose switch is off cannot be given, and existing holders keep the row without its rights until it is on again. Powers are a code catalogue whose cells hold a scope (none, counts, today, own class, all within the backdating limit, all dates); defaults follow attendance-design §11.1, Wakil kepala included. A school's change is a sparse `school_role_powers` row through the change flow: the operator proposes, the principal approves. A check needs the power's feature on and one effective role whose scope covers the target. The operator and principal columns and BK content access (D-522) are locked in code. A national default matrix comes later.
  Reason: reuses the membership history, RLS and change flow; per-cell resolution keeps untouched cells on the code default while most powers ship before their screens; switches let SD and MI schools take roles one by one.
- **D-691 — Giving roles: log, notice, no self-grant, Guru BK resets.** Giving or removing an added role writes a school-visible `school_role_events` row and the staff audit; the principal sees unread changes in "Perubahan peran" on Persetujuan, counted in the header badge, without an email. The operator never gives or removes a role on their own account; Tim SIGRAK does it from the console. An operator reset of a Guru BK account stays allowed; it is listed for the principal on Persetujuan and the Guru BK's confirmed email gets the reset notice (D-688).
  Reason: D-682 asks for a log and a notice; no notifications table exists before R5; BK content needs a visible trail when someone else can sign in as the Guru BK.
