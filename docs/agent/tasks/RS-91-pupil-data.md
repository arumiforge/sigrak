# RS-91 — Pupil data for attendance

- **Phase:** R (Spensada series, after RS-90)
- **Status:** in-progress (part a done; parts b and c todo)
- **Tier:** high (D-542): personal data of children, RLS, migrations
- **Owner:** — (part a done in igi/charming-curie-d3yn6n; parts b and c open)
- **Agents and skills:** orchestrator; `database` (migrations, RLS, DB tests), `backend` (models, registry settings, enrolment service, tests); reviewers `qa` and `security` (D-542); skills `sigrak-session`, `sigrak-web` (personal data, NISN, phone), `sigrak-review` (D-540)
- **Approver:** developer (database, backend, security, D-541); the owner merges
- **Approving PR:** the part's PR (part a: arumiforge/sigrak#225)
- **Depends on:** RS-90 (`docs/drafts/attendance-design.md` §3, §9, §12), RS-73…RS-77 (settings registry, feature switches), RS-45 (Profil Jenjang)
- **Can run in parallel with:** RS-92 (owns `app/configuration/registry/schools_users.ts`), RS-46 part d, RS-130
- **Context budget:** large overall, split into parts a, b, c (D-556); part a medium (100–200K) with the build in sub-agents

## Goal

Pupil records with dated enrolments for the Kehadiran harian module (D-613, D-614, D-615): tables with RLS, Excel import that adds and updates, leaving through the D-304 draft, "Salah input", custom columns, parent WhatsApp number and photos behind a switch.

## Read first

- `docs/drafts/attendance-design.md` §1, §3, §9, §12.2–12.3 (rows naming RS-91)
- `docs/agent/tasks/RS-90-attendance-design.md` (Result)
- `docs/agent/decisions/product.md`: D-304, D-613, D-614, D-608, D-036; `stack.md`: D-615, D-684, D-398, D-429; `process.md`: D-542
- `docs/final/data-model.md` § School year, classes, students
- Patterns: `database/migrations/1764340000001_create_academic_years_table.ts`, `…0002_create_classes_table.ts`, `app/tenancy/rls.ts`

## Parts

| Part | Scope | Status |
|---|---|---|
| a | Migrations with RLS (`students`, `enrollments`, `student_custom_fields`, `student_custom_values`, `student_photos`, `student_data_logs`), models, enrolment invariants, registry settings in `app/configuration/registry/students.ts`, `data-model.md` rows for students and enrollments, tests | done (#225) |
| b | Excel import that adds and updates pupils (D-150, D-614): template with Indonesian headings, validation report, NISN and phone rules, `student_data_logs` with `group_id`; routes `start/routes/students.ts`, lang `resources/lang/id/students.json`; pupil list and detail pages | todo |
| c | Leaving and entering through the D-304 draft with effective date and recount from it, "Salah input", custom column editor (cap per school, sensitive-word check), parent WhatsApp number masked (D-608), photos behind `features.student_photos` (private disk, metadata stripped, deleted on leaving, D-613) | todo |

Parts b and c each need their own session; c may split again (draft flow vs custom columns and photos).

### Carried into parts b and c (from the part a reviews)

- Routes resolve `public_id` and check the right and class scope (design §11.1, the D-614 wali kelas history setting) before calling `app/students/enrollments.ts`, which checks tenancy only.
- Explicit presenters for pupils; never `serialize()` or a raw preload: parent number masked in lists (D-608), religion only for class teachers, operator and principal and never for supervisors or support (D-036), address never outside the school (D-684).
- Part c: deleting a pupil writes a log row without personal data before the cascade and deletes the photo file (D-684); `movement_id` gets a composite FK `(movement_id, school_id)` to the draft table; adding a custom field takes a per-school lock so two adds cannot pass the cap together.
- Part c: retention of left pupils' records and of `student_data_logs` (UU PDP, web baseline §3) is an owner choice: `sigrak-interview` and a D- entry before part c closes.
- `features.student_photos` is switched by staff only (feature switches have no school-side changer yet); the principal switching it at school level (design §12.3) needs a feature-switch change, a follow-up task when part c starts.
- Part b may need NIS as an import matching key (no unique index yet).
- Lang keys in `resources/lang/id/students.json` for every `students.errors.*` reason of `app/students/errors.ts` (part b creates the file); `deleteClass` in `app/school_year/classes.ts` still passes the raw 23001 error up: map it with `class_has_enrollments` when the pupil screens land.
- Part c calls `withCustomFieldRoom()` around the field insert or un-archive (it holds the per-school lock).
- Part b: `app/students/errors.ts` passes unmapped database errors up unchanged; a clash on `students_school_nisn_unique` carries the NISN in the PostgreSQL `detail`. Map it (with a lang key) or strip `detail` before logging or answering.
- Parts b and c: `actor_user_id`, `cancelled_by` and `student_photos.uploaded_by` point at `users` without a school check; set them only from the request context, never from input.
- Part c: a promotion recorded ahead of time blocks a mid-year leave (`already_ended`); today only "Salah input" undoes it, which cancels the whole history. The D-304 draft must handle reopening such an ending.
- Presenters and support views name columns: read-only staff get a permission error on `enrollments.end_note`, `student_custom_values.value` and `student_data_logs.changes` (D-684).

## Output (part a)

- `database/migrations/<ts>_create_students_table.ts`, `…_create_enrollments_table.ts`, `…_create_student_custom_fields_tables.ts`, `…_create_student_photos_table.ts`, `…_create_student_data_logs_table.ts`
- `app/models/student.ts`, `enrollment.ts`, `student_custom_field.ts`, `student_custom_value.ts`, `student_photo.ts`, `student_data_log.ts`
- `app/students/` (enrolment rules service)
- `app/configuration/registry/students.ts` and its one-line import in `app/configuration/registry.ts`; `resources/lang/id/setting_labels/students.json`
- Feature switches `features.student_photos`, `features.student_custom_columns` in `app/configuration/features/entries.ts` and `resources/lang/id/features.json` (count in `tests/functional/configuration/feature_console.spec.ts` now reads the entries)
- `database/schema.ts` (regenerated), `database/schema_rules.ts`, `tests/rls_tables.ts`
- `docs/final/data-model.md`: only the `students` and `enrollments` rows (plus new rows for the RS-91 tables under them)
- Japa tests under `tests/`

## Done when (part a)

- [x] D-684 recorded before code
- [x] Six tables with `school_id`, composite FKs and `schoolRls()`; the RLS coverage test lists them
- [x] Enrolment exclusion (no overlap per pupil while uncancelled) and dates inside the class's school year enforced in the database
- [x] `student_data_logs` append-only for the app role
- [x] Models and enrolment service with tests (on the roll on a date, moving class, cancel for "Salah input", backdating)
- [x] Registry entries `students.custom_columns.max`, `features.student_photos`, `features.student_custom_columns` (§12)
- [x] `pnpm test`, lint and typecheck pass; `qa` and `security` reports in the PR

## Next session

Part a is done (arumiforge/sigrak#225). Next is part b in its own session and branch: read *Carried into parts b and c* above, D-684, and design §3, §9, §12; claim with an early PR.

## Result

**Part a** (arumiforge/sigrak#225, high tier, approver developer; the owner's merge approves it):
- Five migrations with `schoolRls()` and composite FKs for `students`, `enrollments`, `student_custom_fields`, `student_custom_values`, `student_photos`, `student_data_logs`; no-overlap exclusion and school-year triggers; append-only log with a masked-number CHECK; read-only staff column grants without religion, parent number, address, birth date, `end_note`, custom `value` and log `changes`.
- Six models (`serializeAs: null` on the four sensitive pupil columns), `app/students/` (enrol, move, end, "Salah input", pupil row lock `FOR NO KEY UPDATE`, custom-field room, change log, errors), registry `students.custom_columns.max`, switches `features.student_photos` and `features.student_custom_columns`.
- D-684; `data-model.md` rows. Reviews: qa and security, pass with notes at the final head (PR body); open notes carried above.
