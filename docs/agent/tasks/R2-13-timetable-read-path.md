# R2-13 — Timetable read path

- **Phase:** R2 follow-up (before R3)
- **Status:** done
- **Owner:** r2/r2-13-timetable-read
- **Depends on:** R1-09, R1-11
- **Can run in parallel with:** R2-12, R3-00

## Goal

R1-11 measured the Jadwal pages (`/jadwal`, `/kelas/:class/jadwal`, `/kelas-saya/jadwal`) at about 5× the cost of `/kalender` (28–34 ms median, CPU-bound in Node). Causes: the whole year's rows are hydrated into Lucid models, the rules run once per class, and 12 uncached curriculum queries run per request. Make the read path cheaper and re-measure.

## Read first

- `docs/agent/CONTEXT.md`, `docs/agent/tasks/R1-11-load-remeasure.md` (Result: regressions and proposed decisions 1–2), `docs/drafts/r0-gate.md` section "R1 re-measure"
- `app/timetable/controllers/*`, `app/timetable/slots.ts`, `app/timetable/rules.ts`, `app/timetable/presenters.ts`, the curriculum `SubjectsForGrade` lookup, the policy-profile cache (pattern to copy)
- `spikes/k6/README.md`, `spikes/k6/pages.js`, `spikes/k6/seed_r1_load.ts`

## Approach (adjust if measurement shows otherwise)

1. Read rows as plain objects (`trx.from(...).select(...)`) for the read pages; keep Lucid models for writes.
2. Run the rules once per year (or only for the classes shown), not once per class.
3. Cache `SubjectsForGrade` per process (10 min, like the policy profile); curriculum changes only on import or publish, so clear the cache on publish/rollback in the curriculum console.
4. If cheap: one tenant transaction per request for these pages (fold the membership lookup in), per R1-11 proposal 2.

Behaviour and page props stay the same; existing timetable tests must pass unchanged.

## Output

- `app/timetable/**`, the curriculum lookup with its cache, tests
- Re-measure numbers appended to `docs/drafts/r0-gate.md` ("R2-13 timetable re-measure"): R1-11 run A shape with `R1=1`, production build, before/after p50/p95 per page and saturation req/s on the R1 mix if time allows

## Done when

- [x] Same props and behaviour; a test covers the cache clear on curriculum publish
- [x] k6 re-measure recorded with before/after numbers from the same machine
- [x] lint, both typechecks, prettier, `pnpm test`, `node ace build` pass

## Result

Branch `r2/r2-13-timetable-read` (from `c603a2c`, the R2-12/R2-13/R3-00 claim commit). 547 tests pass on `sigrak_test_r213` (`REDIS_QUEUE_DB=12`, `REDIS_AI_DB=13`, `REDIS_CACHE_DB=14`), 2 of them new; the existing timetable tests pass unchanged. Lint, both typechecks, the format check and `node ace build` pass. Numbers: `docs/drafts/r0-gate.md`, section "R2-13 timetable re-measure".

**Changed**

- `app/timetable/year_state.ts`: `loadYearState` reads classes, timetable rows and teaching assignments as plain rows (`trx.from(...).select(...)`) on the open tenant transaction, each query with `school_id` of the context (the models' app scope) and RLS underneath; without an open tenant transaction it refuses to read. Rows come back as `SlotRow` (the rule row with times in minutes, plus `id`, `publicId`, `periodNo`, `isLocked`), classes as `ClassInfo`. The curriculum lists of all grades load in parallel with the row queries; subject and teacher names are one query each. `ruleRowOf` stays (a row already is a rule row) and `plainOf` gives the bare timetable data for draft input. Writes keep the Lucid models (`TimetableSlot` save, delete, lock, draft save); `lockSlots` still takes `FOR UPDATE`.
- `app/timetable/slots.ts`: `yearWarningCounts(state)` counts every class's warnings from one `checkRows` run over the year (a clash between two classes counts in both, as before); `classSummary` sums JP per subject in one pass. The Jadwal overview uses both and counts rows per class once.
- `app/timetable/presenters.ts`, `drafts.ts`, `controllers/my_timetable_controller.ts`, `controllers/timetable_controller.ts`: read the plain rows.
- `app/curriculum/subjects_for_grade.ts`: `forLevel` caches each grade's list in a `WeakMap` keyed by the resolved policy profile. The profile object is the resolver's cached one, so a list lives exactly as long as the resolver's entry: at most 10 minutes (imports or publishes in another process), and gone at once when this process imports, signs off, withdraws, publishes or rolls back (every one of these already calls `PolicyProfileResolver.clearCache()`). Cached lists are deep-frozen because callers share them; no caller mutated them (full suite).
- Tests: `tests/unit/timetable_warnings.spec.ts` (300 random years: the one-run counts equal the per-class check); `tests/functional/curriculum/console.spec.ts` "the subjects of a grade are cached until a publish or rollback" (same frozen list from the cache; a direct data change waits; publish and rollback in the console clear it).

**Measured** (production builds of `c603a2c` and this branch, R1-11 data, ABBA order; another agent's test suite shared the 4 CPUs throughout, load average 2.6–12.7):

| | Before | After |
|---|---|---|
| A, `/jadwal` p50 / p95 / p99 | 36.4 / 66.7 / 84.2 ms | 11.7 / 30.4 / 62.3 ms |
| A, `/kelas/:class/jadwal` | 33.0 / 58.1 / 71.4 ms | 11.3 / 30.3 / 41.5 ms |
| A, `/kelas-saya/jadwal` | 30.9 / 61.7 / 85.7 ms | 11.1 / 27.8 / 44.2 ms |
| A, `/kalender` (control, unchanged code) | 9.0 / 24.2 / 39.4 ms | 9.2 / 23.4 / 36.6 ms |
| D (R1 mix, no think time), req/s, two runs each | 95 · 98 | 169 · 136 |
| D, web CPU per request | 9.0 · 8.8 ms | 4.4 · 4.7 ms |

Same props: 105 timetable pages fetched from both builds have byte-identical Inertia props. 0 errors and every tenant check passed in all six runs. Event-loop delay and heap did not move measurably under the contention.

Step 4 of the approach (one tenant transaction per request) was not done: the membership lookup runs in the `school` middleware for every app route, before the page's work, so folding it in changes the middleware and every page, not the timetable read path. It stays R1-11 proposal 2.

**Files touched:** `app/curriculum/subjects_for_grade.ts`, `app/timetable/{year_state,slots,presenters,drafts}.ts`, `app/timetable/controllers/{timetable,my_timetable}_controller.ts`, `tests/unit/timetable_warnings.spec.ts` (new), `tests/functional/curriculum/console.spec.ts`, `docs/drafts/r0-gate.md`, this file.

**Proposed decisions (team)**

1. *Read pages read plain rows:* pages that show many school-owned rows read them with `trx.from(...)` on the tenant transaction, naming `school_id` of the context, and keep Lucid models for writes and single-row lookups. RLS stays the second wall.
2. *Curriculum caches follow the resolver:* any per-process cache of curriculum data keys on the resolved policy profile (or is cleared with `PolicyProfileResolver.clearCache()`), so imports and console actions clear it in one place and other processes see changes within 10 minutes. This settles R1-11 proposal 1.

**Open questions**

1. Team: other processes see a publish or rollback only after up to 10 minutes (as with the policy profile). Is that acceptable for R3, or should the console publish a Redis message that clears the caches of every web and worker process?
2. Team: one tenant transaction per request (R1-11 proposal 2) is now the next lever for every app page; take it as its own task before R3's load test?
3. Team: re-measure event-loop delay and capacity on a quiet machine or the VPS (R3 soak test); the contention here hid any change in loop delay and kept the web process under 100 % of a core in the capacity runs.
