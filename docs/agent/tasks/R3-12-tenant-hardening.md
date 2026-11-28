# R3-12 — Tenant hardening: app login as the default connection, isolation sweep

- **Phase:** R3
- **Status:** done
- **Owner:** r3/r3-12-tenant-hardening
- **Depends on:** R1-01, R2-12, R3-03
- **Can run in parallel with:** —

## Goal

Close the two gaps found when the owner asked about RLS with PgBouncer (2026-11-29): (1) production's default database connection is still the database owner (`DB_USER=sigrak` in `deploy/stack.env.example`), which bypasses row-level security, so a raw `db.from('<school table>')` on the default connection has only the app-side filter; (2) cross-school isolation over HTTP is tested per module, not for every route. RLS stays the second wall; the app-side `WHERE school_id = ?` (`withSchoolScope`, explicit filters in plain-row reads) is never loosened.

## Read first

- `CLAUDE.md`, `docs/agent/CONTEXT.md`, D-429 and D-476 in `docs/agent/DECISIONS.md`
- `docs/agent/tasks/R1-01-tenancy-rls.md`, `R1-11-load-remeasure.md` (RLS section), `R2-12-ai-tenant-transactions.md` (Result), `R3-03-compose.md` (Result)
- `app/tenancy/*`, `config/database.ts`, `start/env.ts`, `deploy/compose.yaml`, `deploy/stack.env.example`, `deploy/pgbouncer/*`, `deploy/postgres/init/*`, `tests/tenancy.ts`, `tests/functional/tenancy/*`

## Work

1. **App login as the default connection.** Web, exam, workers and scheduler connect as `sigrak_app_user` (member of `sigrak_app`, no BYPASSRLS) by default; only `migrate`, `curriculum` (import and publish) and owner-only commands (`staff:create-owner`, etc., check each) use the owner login. Prefer one clear switch (for example a `migrate`/`owner` connection named in the commands that need it, with the default `pg` connection on the app login), wired through `config/database.ts`, `start/env.ts`, `.env.example`, `.env.test`, `deploy/compose.yaml` and `stack.env.example`. Tables that are not school-owned (curriculum, regions, settings, staff, `ai_credentials`, sessions, …) must keep working through the app role's grants; fix grants in a forward-only migration in block `17647120xxxxx` where missing, and keep migration bookkeeping out of reach.
2. **Audit** every `db.from`, `db.query`, `db.rawQuery`, `db.table`, `db.insertQuery`, `db.modelQuery` and model on the default connection that touches a table with RLS (list from `rls_coverage.spec.ts`): each must run inside `tenantTransaction` / `staffTransaction` / `staffReadTransaction`, or be moved there. List what changed in Result.
3. **Tests run as the app login.** The Japa suite's default connection is the app login too, so any path that silently needed owner rights fails in CI. Test setup that truncates or seeds as the owner names the owner connection explicitly.
4. **Route sweep test.** A test that walks every registered GET route on `app.` with a route parameter that identifies a school-owned record (class, document, calendar event, help request, timetable, …), calls it as a member of school A with an id from school B, and expects 404 or 403 (never 200 with B's data). New routes are covered automatically: the test fails on a parameterised `app.` route that it cannot classify, with a short allowlist for routes that are not school-owned (each with a reason).
5. **Static guard test.** A unit test that scans `app/**/*.ts` and fails on `db.from(` / `db.query(` / `db.rawQuery(` / `db.table(` against an RLS table name outside `app/tenancy/` unless the call is on a transaction client (`trx.`) or carries an explicit, commented connection override. Keep it simple and documented; false positives get a one-line allowlist with a reason.
6. **Smoke test** like R2-12: production build with the new defaults, sign-in, a teacher's pages (`/kalender`, `/jadwal`, `/kelas-saya/jadwal`), the AI demo, a worker job, the console as staff; record in Result. Update `docs/server/compose-and-processes.md` (Indonesian) where it names the logins.

## Done when

- [x] Default connection is the app login everywhere except migrate/curriculum/owner commands; `pg_stat_activity` during the smoke test shows only `sigrak_app_user` for web and workers
- [x] Route sweep and static guard tests pass and fail on a planted violation (show it, do not commit it)
- [x] lint, both typechecks, prettier, `pnpm test`, `node ace build` pass; compose config valid

## Result

Done 2026-11-29 on `r3/r3-12-tenant-hardening`. 591 tests pass on `sigrak_test_r312` (585 before, 6 new), all as the app login; lint, both typechecks, prettier, `node ace build`, `docker compose config` (production and staging with a filled example env), `shellcheck` and `check-app.test.sh` (29/29) pass.

### What changed

**One switch: two Lucid connections** (`config/database.ts`).

- `pg` (default) logs in as `DB_APP_USER` (member of `sigrak_app`, no BYPASSRLS). `TENANT_CONNECTION` is now `'pg'`; the separate `tenant` connection is gone (one pool instead of two for the same login).
- `owner` logs in as `DB_USER` and carries the migrations, seeders and schema-generation config. It is used only when named: `migration:run --connection=owner` (`bin/role migrate`, `pnpm db:migrate`), `db:seed --connection=owner`, `migration:status --connection=owner` (`check-app`), and `withOwnerConnection()` (new, `app/tenancy/owner_connection.ts`). That helper swaps the default connection for the duration of one command and puts it back after.
- Commands checked one by one. **Owner:** `calendar:import`, `layers:import-catalog` (national packages, layer registry), `school-directory:import` (directory is read-only for the app), `curriculum:import`, `curriculum:publish-imported` (the `curriculum` role), and the three seeders. **App login:** `regions:apply-changes` (already a staff transaction), `staff:create-owner` and `staff:reset-2fa` (staff tables have no RLS and the app role has their grants, so they need no owner rights), `ip-allowlist:export`, `storage:*`, `cache:clear`, `queue:work`, `scheduler:run`.
- New `node ace db:app-login`: creates or updates the app login as the owner, for development and CI. `pnpm db:migrate` and `pnpm db:fresh` run it. On servers `10-sigrak-roles.sh` still does this.
- Migration `1764712000001_harden_app_login_access`:
  - `exam_card_sessions(username)` and `exam_participant_school_id(id)`: narrow SECURITY DEFINER lookups, the same pattern as `invitation_school_id`. They return no card data. The exam site needs them because it signs a pupil in before any school is known.
  - Revokes `adonis_schema_id_seq` from the app role.
  - Grants were checked table by table: every non-RLS table already has the app's grants. `regions`, `school_directory_entries`, `layer_domains`, `layer_stamps` and `layer_group_rules` stay read-only for the app on purpose.
- Wiring: `start/env.ts`, `.env.example`, `.env.test`, `deploy/compose.yaml` and `stack.env.example` comments; `bin/role` (`migrate` passes `--connection=owner`); `deploy/server/check-app`; `deploy/test/rehearsal.sh` (seed as owner); the k6 seeding scripts; README; `docs/server/compose-and-processes.md` (Indonesian: which login does what, plus a `pg_stat_activity` check).

**Audit** (each item ran as the owner before this change and would have shown no school rows on the app login):

| Where | Was | Now |
|---|---|---|
| `ExamParticipant.verifyCard`, the `exam` guard's `findById`, `exam_sign_in_limits.openSessionOf` (raw `db.from('exam_participants')`) | owner reads of `exam_participants` / `exam_sessions` | the lookups above, then a `tenantTransaction` for that school. New `ExamUserProvider` (`config/auth.ts`) loads the card with its session. The models moved to the tenant connection |
| `SchoolMembership` model | default connection (every caller already passed `{ client: trx }`) | tenant connection + `TenancyAdapter`, like `HelpRequest` |
| `publishing/announcement_feed.ts` `visibleInApp` / `unreadCount` + `AppAnnouncementsController` | raw SQL over `school_memberships` / `supervisor_assignments` | runs in `asReader(userId)` = `tenantTransaction({ schoolId: null, userId })`. The policies show the user's own rows in every school. **This was a real bug on the app login:** every member read as "no school", so region, school and level targets missed them. The suite caught it |
| `staff/access.ts` `withinScopeForUser` (`school_memberships`) | `db.from` | `staffReadTransaction` |
| `problems_controller` `#mergeTargets` (`problems`) | `db.from` | `staffReadTransaction` |
| `activity_log_controller` subject names (`problems`, `good_practices`, `forum_meetings`, `support_sessions`) | `db.from` | one `staffReadTransaction` for all subject lookups |
| AI path (`generations`, `generation_steps`, `ai_usage_logs`) | already moved by R2-12 | unchanged |

After this, no `db.*` call in `app/` touches an RLS table (static guard), and every RLS model is on the tenant connection.

**Tests as the app login.**

- The runner migrates with `testUtils.db('owner')`. Every `truncate()` names `owner`.
- Fixture writes and ground-truth reads that used to run implicitly as the owner now name it: `db.connection('owner').…`, `{ connection: 'owner' }` on membership and exam fixtures, and `seedRegionList(db.connection('owner'))`. `tests/regions.ts` gets `importSchoolDirectory`, which runs as the owner the way the command does.
- Groups that mixed an owner command or owner fixture with a `pg` global transaction switched to truncate: region tree, directory import, curriculum console sign-off, owner decision. A global transaction on one login is invisible to the other, and those groups deadlocked on it.
- No test was skipped or weakened.

**New tests.**

- `tests/functional/tenancy/route_sweep.spec.ts`:
  - Classification test: every parameterised `app.` GET route must be classified. Today there are 4 parameters (`academicYear`, `class`, `draft`, `helpRequest`) and an allowlist of 5 routes with reasons: Kabar slug, three mailed-token routes, public files. A stale allowlist entry also fails.
  - Sweep test: an operator of school A calls every route with school B's record and must get 403 or 404 (all five give 404). As a control, the same route with A's own record must answer 200.
- `tests/unit/tenancy_static_guard.spec.ts` scans `app/**/*.ts` outside `app/tenancy/` and fails on:
  - any `db.from|query|rawQuery|table|insertQuery|modelQuery|knexQuery|knexRawQuery|transaction(` whose call plus chain names an RLS table in a string literal (so joins count). `db.connection(…)` passes only with a `//` comment on the line above;
  - a model of an RLS table that is not on the tenant connection;
  - `withOwnerConnection` or `OWNER_CONNECTION` in `app/`.

  It also has a self-test with known bad and good snippets. The allowlist is empty.
- `tests/rls_tables.ts` lists the 32 RLS tables. `rls_coverage.spec.ts` now fails when that list differs from the database. It also checks that the default connection is the app login (not superuser, no BYPASSRLS, no inherited staff role), that `owner` is `DB_USER`, and that the app gets "permission denied" on `adonis_schema`.

### Planted-violation evidence (reverted, not committed)

Three plants: `findYear` (academic years controller) read with `AcademicYear.withoutSchoolScope({ connection: 'owner' })`; `export const plantedLeak = () => db.from('timetable_slots')…` in `app/timetable/year_state.ts`; `router.get('/rahasia/:secret', …).as('app.planted').domain(hosts.app)`.

```
❯ Tenancy | static guard / app code reads RLS tables only inside tenant or staff transactions
+   "app/timetable/year_state.ts:279 db.from() touches timetable_slots outside a tenant transaction",
❯ Tenancy | route sweep over app. / every parameterised GET route is classified
+   "app.planted /rahasia/:secret",
❯ Tenancy | route sweep over app. / school A gets 403 or 404 for every school-owned record of school B
ℹ AssertionError: app.academic_years.edit /tahun-ajaran/01a2239c-…/ubah: school B's record answered 200: expected [ 403, 404 ] to include 200
```

A first plant on `findClass` gave a 500 for school B's class; the sweep failed on that too.

### Smoke test (production build, PgBouncer)

- **Setup:**
  - Docker containers `r3-12-postgres` (`pgvector/pgvector:0.8.7-pg19-bookworm`, with `deploy/postgres/init/10-sigrak-roles.sh`, so the owner is not a superuser) and `r3-12-pgbouncer` (the compose image, `pgbouncer.ini` and `start.sh`), all removed afterwards.
  - Migrated with `node ace.js migration:run --force --connection=owner`, straight to PostgreSQL as the `migrate` service does. Without `--connection` the app login gets `permission denied for schema public`.
  - Seeded with `db:seed --connection=owner` (development), then `layers:import-catalog --activate` and `curriculum:publish-imported` (owner).
  - Then `build/bin/server.js` (`web`, plus a second process as `exam`), `queue:work ai`, `queue:work default` and `scheduler:run` with `NODE_ENV=production`, the fake AI driver, and both logins through PgBouncer as in compose.
- **Driven over HTTP with Host headers:**

| Who | What | Result |
|---|---|---|
| SD teacher | sign-in, `/kalender` (props), `/kelas-saya/jadwal`, `/kabar`, `/ekstrakurikuler` | 200; `/jadwal` 403 (operator page, as designed) |
| SD teacher | `/coba-ai`, start | generation `succeeded`, 3 steps (worker-ai) |
| SD operator | `/jadwal`, `/tahun-ajaran`, `/kelas`, `/jadwal/susun-draf`, add class 4A, Susun draf | 200; draft `ready` (worker-default job) |
| MI teacher | `/kalender`; SD class page and class Jadwal | 200; 403 and 403 |
| Console Support | `/`, `/sekolah`, `/pengguna`, `/bantuan`, `/bank-masalah`, `/kabar` | 200 |
| Exam card `peserta01` | sign-in on `ujian.`, home | 302 → `/`, 200 with the session title |

- **Connections during the run** (after a PgBouncer restart, so no pooled connection from the setup was left):
  - `pg_stat_activity` showed only `sigrak_app_user` (2 server connections, both from PgBouncer).
  - PgBouncer `SHOW CLIENTS` showed 6 `sigrak_app_user` clients from the app processes, plus the admin console.
  - No error-level line and no permission/RLS error in any process log.

### Proposals (team, for `DECISIONS.md`)

1. **The default Lucid connection is the app login.** The owner is a named connection (`owner`) used only by migrations, seeders and the reference-data commands. Request and job code never names it, and the static guard enforces that in `app/`.
2. A new RLS table is added to `tests/rls_tables.ts` in the same change as its migration. A new parameterised `app.` route is classified in the route sweep. Both tests fail until that is done.
3. Pre-auth lookups across schools (exam cards, invitations) go through narrow SECURITY DEFINER functions that return ids only, never through the owner login.

### Open questions

1. **Owner credentials in long-running containers.** `DB_USER` / `DB_PASSWORD` are still in every app container's env:
   - `check-app` runs `migration:status --connection=owner` inside `web`;
   - `dc exec web node ace <owner command>` keeps working.

   Should they move to `migrate` only, with `check-app` using `dc run --rm migrate node ace migration:status --connection=owner`? That would make an RCE in `web` unable to reach the owner login at all.
2. **Idle owner connections in PgBouncer.** With `min_pool_size = 2`, PgBouncer keeps 2 idle server connections for `sigrak` after any owner use through it (seen in the smoke test after `check-app`-style `migration:status`). The fix would be a `[users]` entry for `DB_USER` with `min_pool_size = 0`, or sending owner checks straight to PostgreSQL. Which one?
3. **Query-string ids in the route sweep.** The sweep covers route parameters only. Ids in query strings (`/jadwal?tahun=`, `/kelas?tahun=`, `/kalender?…`) are covered by the module tests (for example `timetable/slots.spec.ts`). Should the sweep also classify known query parameters?
4. **Static guard blind spot.** The guard reads string literals in the `db.*` call chain, so SQL built in a separate variable or function is invisible to it. The Kabar `placesSql` was such a case, and the app-login test suite caught it instead. Accept the suite as the backstop, or move such SQL into `trx`-only helpers by convention?
