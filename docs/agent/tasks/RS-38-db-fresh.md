# RS-38 — `pnpm db:fresh` works again

- **Phase:** R (side task, RS-31 follow-up)
- **Status:** in-progress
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

- [ ] `pnpm db:fresh` runs twice in a row on a dev DB, then `node ace staging:seed --scale=tiny` works
- [ ] `pnpm lint`, `pnpm typecheck`, full `node ace test`, `node ace build` pass

## Result

(filled by the agent)
