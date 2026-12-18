# RS-111 — Code follow-up of RS-81: trial and calendar defaults

- **Phase:** R (side task)
- **Status:** done
- **Tier:** medium
- **Owner:** igi/eloquent-edison-loayvb
- **Agents and skills:** `backend` (registry, calendar, the data the public pages need), `frontend` (public pages), `business-analyst` (data README line); review `qa`
- **Approver:** owner (developer role, D-541)
- **Approving PR:** [#216](https://github.com/arumiforge/sigrak/pull/216)
- **Depends on:** RS-77, RS-104 (both done)
- **Can run in parallel with:** RS-87, RS-117, RS-125, RS-127
- **Context budget:** small

## Goal

Bring the code in line with D-651, D-574 and D-654.

## Read first

- `docs/agent/decisions/product.md`: D-651, D-574, D-654, D-159, D-679
- `docs/drafts/marketing-site/README.md` lines about `[lama uji coba Game kelas]` (search the placeholder)

## Output

**backend** (`app/`, `tests/`, `resources/lang/` only if needed for the server side):
- `app/configuration/registry/business.ts`: `trial.default_days` default 7 → 30, comment cites D-651. Add `trial.game_kelas_teacher_days` (default 7, D-159, D-651) to the registry if it is not there, following the neighbouring trial keys.
- `app/configuration/registry/content_curriculum.ts`: `calendar.exam_on_national_holiday` default `error` → `warning` (D-574); check `app/calendar/conflict_checker.ts` and its tests still agree.
- Pass the Game kelas trial days to the public pages that need them (`/harga`, `/untuk-guru`; the terms page is written by staff, D-679) from their controller or shared props; write in the task's *Result* the prop name the frontend reads.
- Tests for the changed defaults.

**frontend** (`inertia/pages/public/`, `resources/lang/id/` public keys), after backend:
- Where `/harga` and `/untuk-guru` talk about the Game kelas trial, show the length from the prop (for example "7 hari"), never a written number; if the pages do not mention it yet, follow the marketing draft's wording for those sections.
- `inertia/pages/public/for_operators.tsx`: keep "Segera hadir" for Buku Induk; add a comment that it goes once P4-01 ships (D-654).

**business-analyst**: `docs/data/profiles/README.md` cites D-654 where it explains `data_of_record`.

## Done when

- [x] Defaults changed with tests; conflict checker consistent
- [x] Public pages fill the Game kelas trial length from the setting
- [x] Lint, typecheck, touched tests pass

## Result

Done in [#216](https://github.com/arumiforge/sigrak/pull/216); qa reviewed it.

- `trial.default_days` default 30 (D-651); new `trial.game_kelas_teacher_days` (default 7, global only) with its label and help, which asks staff to publish a new terms version when it changes (D-679).
- Running trials: only `users.trial_started_at` is stored and the end is computed from the setting on each read (`app/accounts/trial.ts`), so the new default of 30 also lengthens trials already running on the default and reopens default trials that ended within 30 days. The owner accepted this (interview 2026-12-18, recorded in D-651).
- `calendar.exam_on_national_holiday` was already `warning` (D-574); nothing changed there.
- Prop: `siteProps()` in `app/publishing/site.ts` adds `site.trials.gameKelasDays`; the pages read it through `useTrialParams()` in `inertia/components/marketing/site.ts`. `/harga`, `/harga/hitung` and `/untuk-guru` show it through `{game_kelas_days}` in `marketing.json` and `marketing_tools.json`. The terms page does not: staff write the length into each published version (D-679, owner interview).
- `for_operators.tsx`: comment that "Segera hadir" for Buku Induk goes once P4-01 ships (D-654). `docs/data/profiles/README.md` cites D-654; the marketing draft README follows D-679.
- Follow-up RS-130 (backlog): `document_templates.spec.ts` hard-codes the test storage path.
