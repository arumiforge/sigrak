# School roles and the school power matrix (RS-92 part b, design)

- **Status:** draft for the developer (D-541); architect pass before the build
- **Task:** `docs/agent/tasks/RS-92-school-roles-accounts.md`, part b
- **Decisions:** D-610, D-682, D-522, D-182, D-558, D-559, D-560…D-562, D-578, D-579 (pattern), D-085, D-398, D-429
- **Defaults source:** `docs/drafts/attendance-design.md` §11.1, from the pack's matrix `docs/sources/spensada/docs/02-user-roles-and-permissions.md` §3–§6 (D-610)

## 1. Current state

**Membership roles.** `school_memberships` holds one row per (school, user, role): `role` varchar(20) with CHECK `school_memberships_role_check` ∈ {`principal`, `operator`, `teacher`}, `status` ∈ {`active`, `ended`} with `(status = 'ended') = (ended_on IS NOT NULL)`, unique (`school_id`, `user_id`, `role`), one active principal per school (partial unique index). RLS through `schoolRls('school_memberships', { userColumn: 'user_id' })`: a user sees the school's rows and their own rows in every school. Model `app/models/school_membership.ts` (`MembershipRole` union).

**Role switch.** A request runs under one membership: `resolveActiveMembership` (`app/tenancy/active_membership.ts`) takes the session's public id, else the earliest active row; `activeMembershipsOf` (`app/accounts/memberships.ts`) lists every active row for the switch (`accounts/switch_role.tsx`). Neither filters by role.

**School permission checks.** No school power concept exists. Checks are role literals on the active membership: `requireRole(ctx, role)` (`app/accounts/http.ts`; Guru page, Persetujuan, timetable, school year), inline `['operator','principal'].includes(membership.role)` in school settings, print, palette, `school_terms.ts`, and the change flow (`changes.ts`: the principal approves, the operator proposes, `changeBy.school: 'operator'`, `schoolApproval: 'principal'`). No policies or bouncer.

**Staff power matrix (RS-74, D-578).** Code catalogue `app/staff/abilities.ts` + defaults `POWERS` in `app/staff/powers.ts`; `role_powers` (PK role+ability, `granted` bool, `version`, `change_request_id`, `updated_by_staff_id`), seeded once, staff-only RLS, a statement trigger bumps the `powers` stamp in `config_stamps`; `app/staff/power_matrix.ts` reloads cells when the stamp moves. Edits are change items `subject_kind = 'role_power'`, key `<role>:<ability>` (`app/configuration/role_powers.ts`, `changes.ts`), so Ringkasan, Persetujuan, history, Pulihkan, schedule and audit come from the change flow. Boolean cells only, no scopes. D-578 already says school roles stay outside the staff matrix.

**Profil Jenjang.** `docs/data/profiles/{sd,mi,smp,mts}.json`, `versions[]` by school year, read from disk by `loadLevelProfiles` (`app/curriculum/policy/level_profiles.ts`, type `ProfileVersion`); only rule-set dates are copied to the database (`curriculum:import`). No role list exists. `sd.json` and `mi.json` are `active` (owner sign-off), `smp.json` and `mts.json` `draft`.

**Audit and notices.** Operator actions call `logSystemActivity` → `staff_activity_logs` (`staffUserId` null), which schools cannot read. The school-visible log (D-562, `school/setting_log.tsx`) reads change requests. The bell (`app/accounts/notification_summary.ts`) knows Kabar and help replies only; "other kinds join when a notifications table exists (R5)". The principal's Persetujuan count already reaches the header (`inertia_middleware.ts`).

**Homeroom.** `classes.homeroom_teacher_id` per school year; "Wali kelas" is an assignment, not a membership role. Attendance itself is not built yet.

## 2. Roles as memberships

**Choice: one membership row per role** (recommended), not a roles set on one membership.

- It is the existing shape: the unique key, `started_on`/`ended_on` history per role, `public_id`, RLS and FKs all apply unchanged. Giving is an insert (or reactivating the ended row, since the unique key covers ended rows); removing sets `status = 'ended'`, `ended_on = today`.
- A roles array would need a second history mechanism, array CHECKs and a rewrite of every reader.

**Two kinds of role.**

| Kind | Roles | Role switch | Given by |
|---|---|---|---|
| Base | `principal`, `operator`, `teacher` | yes, as today | console / invitations (part a) |
| Added (D-682) | `guru_piket`, `wakil_kepala`, `guru_bk` | no | operator, to an account with an active `teacher` row in the same school |
| Derived | `wali_kelas` | no | from `classes.homeroom_teacher_id` in the school's active school year; never stored |

Effective roles of a request = the active base membership's role ∪ the user's active added roles in **that school** ∪ `wali_kelas` when they hold a homeroom there. This is the union of D-682 and pack §4.1, without changing how the role switch works between base roles (an account that is principal and teacher still switches; open question Q1).

**Migration (database, forward-only, D-085).** One migration:
- drop and recreate `school_memberships_role_check` with the six values (`wakil_kepala` fits varchar(20));
- a constraint trigger (deferrable, initially deferred) refusing an active added-role row without an active `teacher` row for the same school and user, and ending added rows when that `teacher` row ends: the database holds the rule even if a service forgets it (second wall, D-398). Alternative if the trigger is judged too heavy: the service rule plus a test only;
- `school_role_events` (below). RLS is unchanged for `school_memberships`; the app login keeps its current grants.

**Readers to adjust (backend).** `resolveActiveMembership` and `activeMembershipsOf` filter `role IN base roles`; the console school list counts `count(DISTINCT user_id)` (`schools_controller.ts` l.96); support-session member list and `school_accounts.ts` reset eligibility (added rows must not block an operator reset). Readers already filtering `role = 'teacher'` (school year teachers, palette) need nothing. `MembershipRole` splits into `BaseRole | AddedRole`; `ActiveMembership.role` stays `BaseRole`; `ctx.schoolRoles` (a set) is added.

## 3. The school power matrix

### 3.1 Catalogue and defaults (code)

`app/school_roles/powers.ts`: one entry per power:

```ts
{ key: 'attendance.manual_entry', feature: 'attendance', group: 'kehadiran',
  scopes: ['none', 'today', 'own_class', 'all', 'all_any_date'],
  defaults: { operator: 'all_any_date', guru_piket: 'today', wali_kelas: 'own_class', guru_bk: 'all' },
  grantableTo?: [...], fixed?: [...] }
```

- **Cells hold a scope, not a boolean** (pack §5): `none`, `numbers` (counts only), `today`, `own_class` (wali kelas, within the backdating limit), `all` (within the backdating limit), `all_any_date` (no limit), `yes` (no pupil data). Each power lists the scopes it allows. Missing role in `defaults` = `none`.
- **Defaults** are the §11.1 table, one power per row (board, class list, recap/history/export, homeroom record, manual entry, correction, leave enter/verify, leave read, attachments, schedule change, emergency mode, emergency ticking, scans to review, attendance log, stations, cards, attendance settings). The `teacher` column is the pack's "Staf" (today's board as `numbers`).
- **Powers ship before their screens**: the attendance powers are declared now so the roles exist with their defaults (Done when), and the attendance build calls them. A power whose feature is not shipped shows in the matrix under its group with "Belum tersedia".
- **Labels** in `resources/lang/id/school_roles.json` (new file, RS-92), keys `powers.<key>`, `scopes.<scope>`; role names in `accounts.roles.*` and the D-563 term keys `terms.role.<role>`.

### 3.2 Storage of school changes

`school_role_powers` (sparse, no seed): `school_id` FK CASCADE, `role` (CHECK: editable columns), `power` varchar(80) (format CHECK as `role_powers`), `scope` varchar(20), `version` ≥ 1, `change_request_id` FK SET NULL, `updated_by_user_id` / `updated_by_staff_id` FK SET NULL, timestamps; PK (`school_id`, `role`, `power`). RLS by `school_id` (tenant policy) plus the staff policy; a statement trigger bumps `powers:school:<id>` in `config_stamps` (as `texts:school:<id>`).

- **Resolution per cell:** school row → code default. No seed, so a code default changed later reaches every school that did not touch the cell (unlike D-579's seeded staff matrix; here that is wanted because most powers ship before their screens).
- **National level** (Tim SIGRAK changes the default for all schools, D-557) is left out of part b: changing a code default is a release today. Proposed follow-up, Q6.
- **Rejected:** one registry setting holding the whole matrix: nearest-level-wins replaces the whole value, so untouched cells would stop following code defaults, and per-cell history would be lost.

### 3.3 Editing (change flow)

A new change subject `school_role_power`, key `<role>:<power>`, at school level, value the scope (or "clear" = back to default). It reuses Ringkasan, Persetujuan, Riwayat versi, Pulihkan, Jadwalkan, audit and the school's settings log (D-560, D-562).
- **Who:** the operator proposes and the principal approves (important change, `schoolApproval = principal`, D-558); the principal's own change applies after Ringkasan. Tim SIGRAK may propose for a school within scope with `access.manage`, waiting for Pemilik (D-561). Q2.
- **Checks on propose and apply:** known role and power; scope in the power's list; the column is editable; `grantableTo` respected; the power's feature exists. A proposer never changes a column of a role they hold, except the principal (mirror of D-578).
- **Fixed in code (not cells, not editable):**
  - the `operator` and `principal` columns: no school edit can lock the school out of managing accounts, roles, settings and approvals (as the Pemilik column, D-578). Q3;
  - BK content (D-522): `bk.records.read` holds only for the responsible Guru BK and the principal; it is a code check with no cell, so no edit can give it to `wakil_kepala`, `wali_kelas` or anyone else; pengawas and SIGRAK staff never get it;
  - giving and removing roles, account creation and resets stay operator-only (D-182), editing the matrix stays operator/principal;
  - face data (D-523) and the attendance settings that are Pemilik-only.

### 3.4 Evaluating a check

```
schoolCan(ctx, power, target?) =
  features.enabled(power.feature, school, user)               // D-559 first: off means no
  ∧ ∃ role ∈ effectiveRoles(ctx): covers(scopeOf(school, role, power), target)
covers: all_any_date → any pupil, any date; all → date ≥ today − backdating limit;
        own_class → target class ∈ the user's homeroom classes ∧ date window; today → date = today (Asia/Jakarta);
        numbers → aggregate only; yes → no target
```

- `app/school_roles/access.ts` loads the school's cells once per request (memo) and the stamp-checked cache per school; jobs call it with an explicit school and user.
- Menus and the palette hide what `schoolCan` refuses (as D-577). Existing `requireRole` checks stay for the fixed operator/principal actions; new code uses `requirePower(ctx, power, target)`.
- Within a school, union across roles (D-682); across schools, never (tenancy, D-398).

### 3.5 Profil Jenjang role lists

Each profile version gets `school_roles: string[]`, the added roles the level offers (`["guru_piket","wakil_kepala","guru_bk"]`). `ProfileVersion` gets the typed key; a unit test checks the codes against `ADDED_ROLES`. A role is offered to a school when the profile version of any of its levels for the active school year lists it **and** the role's feature is on (`guru_bk` → BK switch, `guru_piket` → attendance switch; `wakil_kepala` none). Existing grants of a role no longer offered stay, inert for powers whose feature is off. SD/MI: Q4.

## 4. Operator flow: giving and removing

- **Endpoints** (`start/routes/auth.ts`, operator group): `POST /guru/:membership/peran` (body `role`), `POST /guru/:membership/peran/:peran/cabut`; `:peran` ∈ `guru-piket`, `wakil-kepala`, `guru-bk`. Guru page rows show the account's added roles as chips; "Atur peran" opens a dialog with the offered roles.
- **Rules (service `app/school_roles/grants.ts`, inside one tenant transaction):** `requireRole(ctx, 'operator')`; the target membership is an active `teacher` row of this school; the role is offered (§3.5); giving an active role is a no-op, removing an absent one is refused neutrally; not to oneself (Q5); rate limit per account (D-479).
- **Does the operator need the powers they give?** No: roles are fixed bundles and D-682 lets the operator give Guru BK, whose BK content the operator itself cannot read. The safeguards are the principal's notice, the school-visible log and Q5/Q7.
- **Log:** a `school_role_events` row (`school_id`, `user_id`, `role`, `action` ∈ {`grant`,`remove`,`ended_with_teacher`}, `by_user_id` / `by_staff_id`, `created_at`, `principal_seen_at` nullable; RLS by school, no personal data beyond ids) plus `logSystemActivity('school_role.grant'|'school_role.remove', …)` for the staff audit. Operator and principal read the events in the school's log page (D-562).
- **Principal notified (D-182):** no notifications table exists yet. Proposal: (1) a "Perubahan peran" list on Persetujuan with "Tandai sudah dibaca", counted in the principal's existing header badge until `principal_seen_at` is set; (2) a mail to the principal's confirmed email when there is one (template through D-564 message templates). When the R5 notifications table arrives the event feeds the bell. Q8.
- **Ending a teacher's membership** ends their added roles (trigger or service, §2) with an `ended_with_teacher` event.

## 5. `docs/final/data-model.md` rows to change (RS-92 owns these rows)

- `school_memberships`: `role` ∈ six values; added roles need an active `teacher` row (trigger); role switch lists base roles only; effective rights are the union within one school; `wali_kelas` derived from `classes.homeroom_teacher_id`, never stored.
- New `school_role_powers` row (b2) and new `school_role_events` row (b1).
- `setting_change_items.subject_kind` gains `school_role_power`; `config_stamps` gains `powers:school:<id>` (b2).
- Flag (not RS-92's rows): the general rule at l.36 says BK notes are visible to "the author, the homeroom teacher, and the principal", which contradicts D-522 (the homeroom teacher sees only a shared summary). Also `attendance_records` "recorded by the homeroom teacher" will follow §11.1. Separate docs pass.

## 6. Build split

Part b does not fit one orchestrator session of about 150K with the change-flow subject: `changes.ts` is about 5,000 lines and its role-power path is spread over a dozen places. Split:

**b1: roles, grants, catalogue, checks (about 120K).**
- `database`: `database/migrations/<ts>_add_school_added_roles.ts` (role CHECK, constraint trigger, `school_role_events` with RLS); `database/schema.ts` regenerated.
- `backend`: `app/school_roles/{roles,powers,access,grants,notices}.ts`; `app/models/school_membership.ts`; `app/tenancy/active_membership.ts`; `app/accounts/memberships.ts`; `app/accounts/http.ts` (`requirePower`); `app/accounts/school_accounts.ts`; `app/controllers/school/teacher_roles_controller.ts`; `app/validators/school_roles.ts`; `app/mails/school_role_notice_mail.ts`; `app/controllers/staff/schools_controller.ts` (distinct count); `app/curriculum/policy/level_profiles.ts` (type only); `start/routes/auth.ts`; `docs/data/profiles/*.json`; tests `tests/functional/school_roles/*.spec.ts`, `tests/unit/school_role_powers.spec.ts`.
- `frontend`: `inertia/pages/accounts/teachers.tsx` (chips, dialog), `inertia/pages/school/approvals.tsx` (Perubahan peran list), `inertia/pages/school/school_roles.tsx` (read-only matrix: defaults, "Belum tersedia"), `resources/lang/id/accounts.json`, new `resources/lang/id/school_roles.json`, `nav.json` one line.
- `docs/final/data-model.md` membership and events rows.

**b2: editable matrix (about 130K).** `database`: `<ts>_create_school_role_powers_table.ts` (table, RLS, stamp trigger, `subject_kind` CHECK). `backend`: `app/configuration/school_role_powers.ts` (input, checks, apply), `app/configuration/changes.ts` (subject wiring), `app/school_roles/access.ts` (stored cells), controller for the matrix edit. `frontend`: `inertia/pages/school/school_roles.tsx` editable, Ringkasan and history views for the subject. Data-model rows for the table and change items.

The two parts touch disjoint files except `access.ts` and `school_roles.tsx`, which b2 extends after b1 merges.

## 7. Open questions for the owner

- **Q1.** Union across base roles too? A principal who is also a teacher keeps the role switch (today), or gets one merged view?
- **Q2.** School matrix edits: the operator proposes and the principal approves (default), or the principal alone?
- **Q3.** Are the operator and principal columns fixed (default), or editable by the school?
- **Q4.** Which added roles do the SD and MI profiles list (D-522 opens BK and attendance to every level)? Default: all three, gated by the feature switches. `sd.json` and `mi.json` are owner-signed `active` files; does adding the key need a data review (D-547)?
- **Q5.** May the operator give an added role to themselves (small schools where the operator is the BK teacher)? Default: refused; Tim SIGRAK gives it from the console.
- **Q6.** A national level for school-role defaults editable by Tim SIGRAK (Pemilik approves), now or later? Default: later.
- **Q7.** An operator reset of a Guru BK account (part a) lets the operator sign in as that teacher and read BK content. Refer such resets to Tim SIGRAK, or allow and notify the principal? Default: notify the principal and the Guru BK's confirmed email.
- **Q8.** The principal's notice: on Persetujuan with the badge, plus email when confirmed (default)? Or wait for the R5 notifications table?
- **Q9.** Does Wakil kepala get more than §11.1 (for example read access to the principal's recaps outside attendance)? Default: §11.1 only.

## 8. Proposed decisions

- **Proposed D-689 — School roles as membership rows and the school power matrix.** Guru piket, Wakil kepala and Guru BK are rows in `school_memberships` (one per role), given only to an account with an active Guru row in the same school and ended with it; they are not choices in the role switch. Wali kelas is derived from the homeroom assignment. A request's rights are the active base role's plus the added and derived roles in that school. Powers are a code catalogue whose cells hold a scope (none, counts, today, own class, all within the backdating limit, all dates); defaults are attendance-design §11.1; a school's change is a sparse `school_role_powers` row through the change flow (the operator proposes, the principal approves), resolved per cell over the code default. A check needs the power's feature switch on (D-559) and one role whose scope covers the target. The operator and principal columns and BK content access (D-522) are code rules no matrix edit changes. The Profil Jenjang lists the added roles a level offers.
  Reason: reuses the existing membership history, RLS and change flow; per-cell resolution keeps untouched cells on the code default while most powers ship before their screens.
- **Proposed D-690 — Giving roles: log and principal notice.** Giving or removing an added role writes a school-visible `school_role_events` row and the staff audit; the principal sees unread changes on Persetujuan, counted in the header badge, and gets a mail at a confirmed email; the operator cannot give a role to themselves.
  Reason: D-682 asks for a log and a notice; no notifications table exists before R5.
