# RS-45 — Level-neutral schema and code

- **Phase:** RS (before R5)
- **Status:** done
- **Tier:** high (migrations of existing data, curriculum and academic rules; D-542)
- **Owner:** rs/rs-45-level-neutral
- **Agents and skills:** orchestrator session; `Explore` for the inventory; `database`, `backend`, `frontend` for the parts; `qa` and `security` reviewers (D-540, D-542); skills `sigrak-web`, `sigrak-data`
- **Approver:** owner as developer of the area (D-541)
- **Approving PR:** #141
- **Depends on:** D-521, RS-58 (done)
- **Can run in parallel with:** RS-73 part b (#138) — no shared files expected; checked before each commit
- **Context budget:** large, split into parts (D-556): **a** inventory, decision and plan; **b** `school_levels` reference and migrations; **c** server types, validators and logic; **d** browser type and UI; **e** tests, review and finish. Heavy reading goes to sub-agents.

## Goal

The schema and code stop assuming SD/MI (D-521): a `school_levels` reference with `sd`, `mi`, `smp`, `mts` read with the Profil Jenjang, `both` replaced by a list of levels, grade range, promotion, graduation and phases taken from the profile, and one `SchoolLevel` type for server and browser. No SMP/MTs feature.

## Read first

- `docs/agent/decisions/stack.md`: D-521, D-615 (attendance reads the grade range from the profile)
- `docs/agent/decisions/process.md`: D-542
- The inventory below (part a)

## Output

- Migrations (forward-only), `app/`, `inertia/`, shared type, seeders, tests

## Done when

- [x] No `IN ('sd','mi')`, two-letter `level` check or `both` left in schema or code
- [x] Grade range, promotion, graduation and phases read from the Profil Jenjang
- [x] One shared `SchoolLevel` type
- [x] Tests, lint, typecheck and build pass; `qa` and `security` reports in the PR

## Inventory (part a)

About 150 sites; the profiles held no grade, phase or graduation fields, so D-618 adds `docs/data/profiles/levels.json`.

- **Database (12 migrations):** `level IN ('sd','mi')` on `schools`, `school_directory_entries`, `problems`, `good_practices`, `early_access_applications`, `teacher_home_schools`; `subjects.school_level` with `both`; `layer_packages.level_scope` (`both`, from `app/layers/types.ts`); `levels <@ ARRAY['sd','mi']` on `staff_role_assignments` and `announcements.target_levels`; `grade BETWEEN 1 AND 6` on `classes`, `topics`, `subject_allocations`; `phase IN ('A','B','C')` on `subject_allocations`, `learning_outcomes`, `topics`; `level_scope: 'both'` data in `1764360000002_move_calendars_to_layer_packages.ts`.
- **Server:** two `SchoolLevel` types (`app/models/school.ts:6`, `app/services/i18n/level_terms.ts:14`); constants `subjectSchoolLevels`, `phases`, `phaseGrades` (`app/curriculum/types.ts`), `LEVEL_SCOPES`, `SCOPE_LEVELS`, `TARGET_LEVELS`, `PROBLEM_LEVELS`; eight vine enums incl. `range([1, 6])` for grades; `'both'` queries in `package_choices.ts`, `layer_resolver.ts`, `subjects_for_grade.ts`; `level ?? 'sd'` defaults; `grade < 6` graduation in `copy_classes.ts`; `GRADES = [1..6]` in `classes_controller.ts`; `PHASE_ORDER` in `curriculum/console/compare.ts`; sd/mi counts in `school_directory_controller.ts`; `UnknownLevelError` for `smp` in the policy resolver (stays until RS-46).
- **Browser:** inline `'sd' | 'mi'` types in five console and admin pages; fixed options in `school_fields.tsx`, `scope_editor.tsx`, `area_proposals.tsx`; `gradeOptions` 1–6 in `school_year/fields.tsx`; `PHASE_GRADES` in `console/curriculum/compare.tsx`.
- **Seeds and tests:** demo and staging seeders, `tests/helpers.ts` and fixtures, about 40 spec files; meaning changes in `copy_classes.spec.ts` (graduation) and the layer `both` specs.
- **Translations:** ten level-keyed maps need `smp` and `mts`; "SD dan MI" scope strings in `layers.json`, `problems.json`, `staff.json`, `regions.json` become "semua jenjang"; `classes.json:56` "Kelas 6" and `curriculum.json:185` phase grades read the level. Marketing and legal "SD dan MI" copy stays (RS-48, RS-52).

## Plan

- **b + c (database, backend agent):** `levels.json` and its README row; shared `app/levels/school_levels.ts` (no imports); level service reading `levels.json`; migration for `school_levels`, `curriculum_phases`, columns, foreign keys, triggers and the `both` conversion; server constants, validators, queries, promotion and graduation; seeders; server tests.
- **d (frontend agent):** browser types from the shared file, options from offered levels, grades and phases from props, translations.
- **e:** full test, lint, typecheck and build; `qa` and `security` reviews; Result.

## Result

Done in PR #141 under D-618 (how the reference is built), within D-521.

- **Reference:** `docs/data/profiles/levels.json` (grades, phases A–D, `offered` true for `sd` and `mi` only) → tables `school_levels` and `curriculum_phases` in migration `1765300000001_create_school_levels_tables.ts`, checked equal to the file by a test that runs the migration's own statements. The app role only reads them.
- **Schema:** `level` columns are `text` with a foreign key; `phase` columns point to `curriculum_phases`; grades 1–12 with triggers that check a class's grade against its school's level and refuse a school level change that would leave classes outside it; level arrays checked by trigger. `both` became `levels text[]` on `subjects` and `layer_packages` (a school's own package gets all four levels) and in open `create_package` proposals.
- **Code:** `app/levels/school_levels.ts` (one shared type, re-exported for the browser in `inertia/lib/school_levels.ts`) and `app/levels/level_service.ts`; validators accept the stored four levels, forms and early access only offered ones (`LevelNotOfferedError`, `requireLevel()` instead of `level ?? 'sd'`); grades, copy grades and phases come from props.
- **Checks:** typecheck, lint, full test suite and build pass; `qa` and `security` reports in the PR body.
- **Follow-ups:**
  - Before RS-46 offers SMP/MTs: an empty staff level scope means every level (`app/staff/access.ts`), so check existing staff assignments (security note).
  - Check whether the app role needs `UPDATE` on `schools` (older than this task; the level-change trigger keeps class grades out of its error).
  - Optional: narrow browser `levels: string[]` props to `SchoolLevel[]`; a test that `DELETE` and `TRUNCATE` on the reference tables are refused; level wording in `docs/final/data-model.md` and the handbook when RS-46 lands.
