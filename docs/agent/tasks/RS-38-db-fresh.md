# RS-38 — `pnpm db:fresh` works again

- **Phase:** R (side task, RS-31 follow-up)
- **Status:** done (PR #65)
- **Owner:** rs/rs-38-db-fresh
- **Depends on:** —
- **Can run in parallel with:** every other running task

## Goal

`pnpm db:fresh` (`migration:fresh --connection=owner && db:app-login && db:seed`) fails because `migration:fresh` cannot drop the functions (and other objects) the first migration creates. Make it work on a development database without weakening the forward-only rule (D-085) or the app-login/RLS setup, and refuse it in production.

## Read first

- `docs/agent/tasks/RS-31-staging-data.md`, `package.json` scripts, the first migrations in `database/migrations/`, `docs/server/data-contoh-staging.md`

## Output

- A fix (for example a `db:fresh` ace command that drops and recreates the schema, or a schema-reset step before `migration:fresh`), test(s), the guide updated if it now can use `db:fresh`.

## Done when

- [x] `pnpm db:fresh` runs twice in a row on a dev DB, then `node ace staging:seed --scale=tiny` works
- [x] `pnpm lint`, `pnpm typecheck`, full `node ace test`, `node ace build` pass

## Result

- **Cause:** `migration:fresh` drops tables only; the functions (`app_school_id()`, `app_user_id()`, the SECURITY DEFINER lookups), triggers and the `btree_gist` extension stay, so the first migration fails on `CREATE FUNCTION`.
- **Fix:** new `node ace db:reset` (`commands/db_reset.ts`, logic in `database/schema_reset.ts`) drops the `public` schema with everything in it and creates it again as a new PostgreSQL 15+ database has it (same owner, normally `pg_database_owner`; USAGE for PUBLIC; same comment), in one transaction, as the owner connection. The cluster-wide roles (`sigrak_app`, `sigrak_staff`, `sigrak_staff_readonly`, the app login) stay; the migrations grant them again. Nothing is rolled back, so D-085 is untouched. Refused unless NODE_ENV (and APP_ENV when set) is `development` or `test`, and on a production domain; so it never runs in production or staging containers.
- **Scripts:** `pnpm db:reset` = `db:reset` + `migration:run --connection=owner` + `db:app-login`; `pnpm db:fresh` = `pnpm db:reset` + `db:seed --connection=owner`. `staging:seed` refuses after `db:fresh` (the demo seeder makes 2 schools), so its guide and its refusal message now say `pnpm db:reset`.
- **Tests:** `tests/unit/schema_reset_guard.spec.ts` (guard), `tests/functional/schema_reset.spec.ts` (a probe schema with a table, enum type, view, trigger function and trigger is reset twice: all gone, owner, comment and PUBLIC usage kept, no CREATE for `sigrak_app`; a missing schema is created).
- **Checked by hand** on `sigrak_rs38_dev`: `pnpm db:fresh` twice in a row (exit 0 both), schema ACL after reset `{pg_database_owner=UC/pg_database_owner,=U/pg_database_owner,sigrak_app=U/…,sigrak_staff_readonly=U/…}`; `staging:seed --scale=tiny` refused after `db:fresh` as designed, then `pnpm db:reset` + `staging:seed --scale=tiny` passed (6 schools, 5.0 s); `NODE_ENV=production pnpm db:fresh` and `APP_ENV=staging node ace db:reset` refused (exit 1, nothing dropped).
- **Docs:** README command table, `docs/server/data-contoh-staging.md` (laptop section uses `pnpm db:reset`; servers keep dropping the database).
- **Checks:** lint, typecheck, format:check, `node ace test` (842 passed), `node ace build` pass.
