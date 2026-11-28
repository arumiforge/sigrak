# R2-12 — AI generation on tenant transactions

- **Phase:** R2 follow-up (before R3)
- **Status:** done
- **Owner:** agent (branch `r2/r2-12-ai-tenant-trx`)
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

Branch `r2/r2-12-ai-tenant-trx` (from `r3/r3-00-plan`). 549 tests pass on `sigrak_test_r212` (`REDIS_QUEUE_DB=9`, `REDIS_AI_DB=10`, `REDIS_CACHE_DB=11`), 4 of them new; lint, both typechecks, format check and `node ace build` pass. No migration: the `generations` / `ai_usage_logs` policy of `1764300000004` already lets a row without a school through `school_id IS NULL AND user_id = app_user_id()`, and `generation_steps` follows its generation.

**What changed**

- `Generation`, `GenerationStep` and `AiUsageLog` are on the tenant connection with the `TenancyAdapter` (as `HelpRequest`), so outside a tenant transaction they see no row instead of reading as the owner.
- Web side (`generation_service.ts`): `start`, `cancel` and `retry` each change the database in one short `tenantTransaction()` (compare-and-set unchanged), then queue, publish the Redis cancel and broadcast outside it. The tenant is the request's SchoolContext. `start` now finds the client token, checks the active limit and inserts in the same transaction. New `findOwn` and `latest` replace the controller's own `Generation.query()` calls.
- Worker side (`generation_runner.ts`): step job data now carries `schoolId` and `userId`, copied from the generation row by `dispatchStep`. `runStep` names that tenant explicitly in every transaction (load + start, orphan log + claim, accept + pin, finish, fail, cancelled, release) and also runs inside `SchoolContext.run(scope)` so the snapshot and the gateway log see it. No transaction is open during the AI call. A job whose generation does not match its school and user, or a job without the tenant fields (queued before this change), is `stale`.
- `snapshot.ts` reads the generation, its steps and attempts in one tenant transaction of the current context. `ai_gateway.ts` writes each usage log row in its own tenant transaction for the call's school and user.
- AI demo controller: 404 (`E_GENERATION_NOT_FOUND`) through `generationService.findOwn`.
- Tests: `ai_generation.spec.ts` and `ai_gateway.spec.ts` read rows as the owner (`{ connection: 'pg' }`); the gateway group truncates instead of a global transaction, because its log rows are written on the tenant connection. New `tests/functional/ai_generation_tenancy.spec.ts`: the job carries the generation's tenant; a school cannot find, snapshot, cancel or retry another school's generation through the service, and a forged worker job for another tenant changes nothing; a teacher without a school runs all three steps, logs and snapshot through `app.user_id` and another teacher without a school cannot see it; a job without tenant fields is skipped.

Grep: `generations`, `generation_steps` and `ai_usage_logs` appear in `app/` only inside tenant transactions (generation service, runner, snapshot) and in the console's `staffReadTransaction` (`system_health/daily_activity.ts`). No `db.rawQuery` / `db.transaction` / `db.from` is left in `app/services/generation/`. The only owner-connection access left in the AI path is `ai_credentials` (`key_selector.ts`, `demo_keys.ts`, controller key list): it has no RLS and the app role has its grants, so it works on the app login unchanged.

**Smoke test (default connection on the app login).** Production build, `node bin/server.js` and `node ace queue:work ai` with `DB_USER=sigrak_app_user` (and its password), fake AI driver, on a fresh migrated and seeded `sigrak_smoke_r212`; `pg_stat_activity` showed only `sigrak_app_user` connections for the app. Driven over HTTP on `app.sigrak.test` (sign-in, `/coba-ai`, start, cancel, retry):

| Teacher | Run | Result |
|---|---|---|
| SD teacher (school 1) | smooth | succeeded, 3 steps, 3 logs |
| SD teacher | rate_limited | succeeded after failover, 4 logs |
| SD teacher | start, cancel while running, retry | cancelled (steps back to pending), then succeeded with runs=2 |
| SD teacher | fails_then_recovers, retry | failed (`transient`, content step failed), then succeeded with runs=2, 7 logs |
| Teacher without a school (`school_id` NULL) | smooth; cancel + retry; fail + retry | same outcomes as above, rows stored with `school_id` NULL |
| MI teacher (school 2) | cancel and retry on the SD teacher's generation | 404 and 404; the row stayed unchanged |

No error-level line in the web or worker log. Before this change R1-11 recorded that the same switch broke the AI demo on the `generations` policy.

**Files touched:** `app/models/generation.ts`, `app/models/generation_step.ts`, `app/models/ai_usage_log.ts`, `app/services/generation/{generation_service,generation_runner,plan,progress,snapshot}.ts`, `app/services/ai/ai_gateway.ts`, `app/controllers/school/ai_demo_controller.ts`, `tests/functional/ai_generation.spec.ts`, `tests/functional/ai_gateway.spec.ts`, new `tests/functional/ai_generation_tenancy.spec.ts`. No shared files outside the AI path.

**Proposed decisions (team)**

1. Generation step jobs carry `schoolId` and `userId` (ids only) and the worker names that tenant in each transaction; a job without them is dropped as stale. The same rule for every later worker job that touches school tables.
2. Models of tables with RLS and a nullable `school_id` (generations, usage logs, help requests) sit on the tenant connection with the `TenancyAdapter` but without the app-side school scope; callers filter by user.

**Open questions**

1. Team: the "at most N active generations per teacher" check now counts only what RLS shows in the current context (this school's and the teacher's school-less ones). A teacher active in two schools could run N in each. Accept, or count across schools with a narrow `SECURITY DEFINER` function (or a Redis counter) when the real content types arrive?
2. Team: step jobs queued before this change (no tenant fields) are skipped and their generation stays `queued`. Fine before production (only the demo exists); confirm nobody needs a drain step on deploy.
3. Team: `ai_credentials` still has no per-user RLS (R1-01 left it for the AI slice). It works on the app login through grants; should the AI slice add a user policy and move key selection onto tenant transactions too?
