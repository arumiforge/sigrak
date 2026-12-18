# RS-111 — Code follow-up of RS-81: trial and calendar defaults

- **Phase:** R (side task)
- **Status:** in-progress
- **Tier:** medium
- **Owner:** igi/eloquent-edison-loayvb
- **Agents and skills:** `backend` (registry, calendar, the data the public pages need), `frontend` (public pages), `business-analyst` (data README line); review `qa`
- **Approver:** owner (developer role, D-541)
- **Approving PR:** the session PR on `igi/eloquent-edison-loayvb`
- **Depends on:** RS-77, RS-104 (both done)
- **Can run in parallel with:** RS-87, RS-117, RS-125, RS-127
- **Context budget:** small

## Goal

Bring the code in line with D-651, D-574 and D-654.

## Read first

- `docs/agent/decisions/product.md`: D-651, D-574, D-654, D-159
- `docs/drafts/marketing-site/README.md` lines about `[lama uji coba Game kelas]` (search the placeholder)

## Output

**backend** (`app/`, `tests/`, `resources/lang/` only if needed for the server side):
- `app/configuration/registry/business.ts`: `trial.default_days` default 7 → 30, comment cites D-651. Add `trial.game_kelas_teacher_days` (default 7, D-159, D-651) to the registry if it is not there, following the neighbouring trial keys.
- `app/configuration/registry/content_curriculum.ts`: `calendar.exam_on_national_holiday` default `error` → `warning` (D-574); check `app/calendar/conflict_checker.ts` and its tests still agree.
- Pass the Game kelas trial days to the public pages that need them (`/harga`, `/untuk-guru`, the terms page) from their controller or shared props; write in the task's *Result* the prop name the frontend reads.
- Tests for the changed defaults.

**frontend** (`inertia/pages/public/`, `resources/lang/id/` public keys), after backend:
- Where `/harga`, `/untuk-guru` and the terms page talk about the Game kelas trial, show the length from the prop (for example "7 hari"), never a written number; if the pages do not mention it yet, follow the marketing draft's wording for those sections.
- `inertia/pages/public/for_operators.tsx`: keep "Segera hadir" for Buku Induk; add a comment that it goes once P4-01 ships (D-654).

**business-analyst**: `docs/data/profiles/README.md` cites D-654 where it explains `data_of_record`.

## Done when

- [ ] Defaults changed with tests; conflict checker consistent
- [ ] Public pages fill the Game kelas trial length from the setting
- [ ] Lint, typecheck, touched tests pass

## Result

—
