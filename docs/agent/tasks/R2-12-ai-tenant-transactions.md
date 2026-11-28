# R2-12 — AI generation on tenant transactions

- **Phase:** R2 follow-up (before R3)
- **Status:** todo
- **Owner:** —
- **Depends on:** R1-01, R1-11
- **Can run in parallel with:** R2-13, R3-00

## Goal

The AI generation service (`app/services/generation/`, `app/jobs/generate_demo.ts`, the AI demo routes) still uses the owner database connection (`db.rawQuery`, `db.transaction`, `Generation` on the default connection). Move every read and write of `generations` (and any other tenant table it touches) onto `tenantTransaction()` with `SET LOCAL app.school_id` / `app.user_id`, so it works when production switches the default connection to the non-owner app login `sigrak_app_user` (R1-11 Result, D-476, D-429).

## Read first

- `docs/agent/CONTEXT.md`, `docs/agent/tasks/R1-01-tenancy-rls.md` (Result), `docs/agent/tasks/R1-11-load-remeasure.md` (Result: RLS and `SET LOCAL`)
- `app/tenancy/tenant_transaction.ts`, `app/tenancy/database_roles.ts`, `app/services/generation/*`, `app/jobs/generate_demo.ts`, the `generations` migration and its RLS policy

## Rules

- Web side: the SchoolContext gives school and user. Worker side (BullMQ jobs, `worker-ai`): pass `{ schoolId, userId }` explicitly from the job data; never rely on a session `SET`.
- One short transaction per state change (compare-and-set stays atomic). Never hold a transaction open across a Gemini call or a stream.
- A generation without a school (`school_id` null, teacher without a school) must still pass the policy through `app.user_id`; check the policy and adjust it in a new forward-only migration in block `17645900xxxxx` if it cannot.
- Transmit/SSE and Redis cancellation stay as they are.

## Output

- `app/services/generation/*`, `app/jobs/generate_demo.ts`, the AI demo controller, tests under `tests/`
- A migration only if the policy needs it

## Done when

- [ ] No `generations` access on the owner connection (grep shows none outside migrations and test setup)
- [ ] Smoke test: with the default connection on the app login (`DB_USER=sigrak_app_user` or the project's equivalent switch), the AI demo and the AI jobs (start, step, cancel, retry, fail) pass the `generations` RLS policy; recorded in Result
- [ ] A test proves one school cannot read or change another school's generation through the service
- [ ] lint, both typechecks, prettier, `pnpm test` pass

## Result

Filled in by the agent on finish.
