# R3-12 — Tenant hardening: app login as the default connection, isolation sweep

- **Phase:** R3
- **Status:** in-progress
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

- [ ] Default connection is the app login everywhere except migrate/curriculum/owner commands; `pg_stat_activity` during the smoke test shows only `sigrak_app_user` for web and workers
- [ ] Route sweep and static guard tests pass and fail on a planted violation (show it, do not commit it)
- [ ] lint, both typechecks, prettier, `pnpm test`, `node ace build` pass; compose config valid

## Result

Filled in by the agent on finish.
