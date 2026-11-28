# R2-13 — Timetable read path

- **Phase:** R2 follow-up (before R3)
- **Status:** todo
- **Owner:** —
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

- [ ] Same props and behaviour; a test covers the cache clear on curriculum publish
- [ ] k6 re-measure recorded with before/after numbers from the same machine
- [ ] lint, both typechecks, prettier, `pnpm test`, `node ace build` pass

## Result

Filled in by the agent on finish.
