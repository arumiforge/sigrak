# RS-91 — Pupil data for attendance

- **Phase:** R (Spensada series, after RS-90)
- **Status:** in-progress (parts a and b1 done; b2 in progress; c todo)
- **Tier:** high (D-542): personal data of children, RLS, migrations
- **Owner:** pw/quirky-planck-wsnyqc for b2 (part a done in igi/charming-curie-d3yn6n, b1 in igi/nice-noether-7in2b6)
- **Agents and skills:** orchestrator; `database` (migrations, RLS, DB tests), `backend` (models, registry settings, enrolment service, import, routes, tests), `frontend` (import page, later the pupil pages); reviewers `qa` and `security` (D-542); skills `sigrak-session`, `sigrak-interview`, `sigrak-web` (personal data, uploads, NISN, phone), `sigrak-ui`, `sigrak-feedback`, `bahasa-indonesia-plain`, `sigrak-review` (D-540)
- **Approver:** developer (database, backend, security, D-541); the owner merges
- **Approving PR:** the part's PR (part a: arumiforge/sigrak#225; part b1: arumiforge/sigrak#230; part b2: this branch's PR)
- **Depends on:** RS-90 (`docs/drafts/attendance-design.md` §3, §9, §12), RS-73…RS-77 (settings registry, feature switches), RS-45 (Profil Jenjang)
- **Can run in parallel with:** RS-92 (owns `app/configuration/registry/schools_users.ts`), RS-46 part d, RS-130
- **Context budget:** large overall, split into parts a, b, c (D-556); part a medium (100–200K) with the build in sub-agents. Part b estimated large (about 300K: a new import path with a library, validation and logs, plus list and detail pages with field rules), so it is split: **b1** import (medium, about 150K, build in sub-agents) and **b2** pupil list and detail pages (medium, 100–150K)

## Goal

Pupil records with dated enrolments for the Kehadiran harian module (D-613, D-614, D-615): tables with RLS, Excel import that adds and updates, leaving through the D-304 draft, "Salah input", custom columns, parent WhatsApp number and photos behind a switch.

## Read first

- `docs/drafts/attendance-design.md` §1, §3, §9, §12.2–12.3 (rows naming RS-91)
- `docs/agent/tasks/RS-90-attendance-design.md` (Result)
- `docs/agent/decisions/product.md`: D-304, D-613, D-614, D-608, D-036; `stack.md`: D-615, D-685, D-398, D-429; `process.md`: D-542
- `docs/final/data-model.md` § School year, classes, students
- Patterns: `database/migrations/1764340000001_create_academic_years_table.ts`, `…0002_create_classes_table.ts`, `app/tenancy/rls.ts`

## Parts

| Part | Scope | Status |
|---|---|---|
| a | Migrations with RLS (`students`, `enrollments`, `student_custom_fields`, `student_custom_values`, `student_photos`, `student_data_logs`), models, enrolment invariants, registry settings in `app/configuration/registry/students.ts`, `data-model.md` rows for students and enrollments, tests | done (#225) |
| b1 | Excel import that adds and updates pupils (D-150, D-614, D-686, D-687): template with Indonesian headings, preview with a validation report, *Simpan*, NISN and phone rules, NIS unique index, `student_data_logs` with `group_id`, class placement; routes `start/routes/students.ts`, lang `resources/lang/id/students.json` (every `students.errors.*` reason), the import page; NISN clash and `deleteClass` 23001 mapped | done |
| b2 | Pupil list and detail pages with explicit presenters (field rules D-036, D-608, D-685), class scope for wali kelas (design §11.1, D-614), nav item, link to the import, export of the pupil list in the import layout (D-150), correcting NISN and NIS on the pupil page | in-progress |
| c | Leaving and entering through the D-304 draft with effective date and recount from it, "Salah input", custom column editor (cap per school, sensitive-word check), parent WhatsApp number masked (D-608), photos behind `features.student_photos` (private disk, metadata stripped, deleted on leaving, D-613) | todo |

Parts b1, b2 and c each need their own session; c may split again (draft flow vs custom columns and photos). Custom-column values in the import come with part c (its column editor).

### Carried into parts b and c (from the part a reviews)

- Routes resolve `public_id` and check the right and class scope (design §11.1, the D-614 wali kelas history setting) before calling `app/students/enrollments.ts`, which checks tenancy only.
- Explicit presenters for pupils; never `serialize()` or a raw preload: parent number masked in lists (D-608), religion only for class teachers, operator and principal and never for supervisors or support (D-036), address never outside the school (D-685).
- Part c: deleting a pupil writes a log row without personal data before the cascade and deletes the photo file (D-685); `movement_id` gets a composite FK `(movement_id, school_id)` to the draft table; adding a custom field takes a per-school lock so two adds cannot pass the cap together.
- Part c: retention of left pupils' records and of `student_data_logs` (UU PDP, web baseline §3) is an owner choice: `sigrak-interview` and a D- entry before part c closes. The import's `created` log snapshot holds religion and address (D-685 allows it), so the retention choice covers it.
- Part b2: the import refuses a NISN or NIS that differs from the stored one (`nisn_differs`, `nis_differs`) and names no screen; the pupil page is where they get corrected, and the import messages may point to it once it exists. Re-entering a pupil who left goes through the D-304 draft (part c), and the `left_school` message may point there then.
- Part b2: new upload or import routes copy b1's pattern: `processManually` in `config/bodyparser.ts`, the role check before the body is read, `app/imports/xlsx_guard.ts` before any parser, nothing written to disk.
- `features.student_photos` is switched by staff only (feature switches have no school-side changer yet); the principal switching it at school level (design §12.3) needs a feature-switch change, a follow-up task when part c starts.
- Part c calls `withCustomFieldRoom()` around the field insert or un-archive (it holds the per-school lock).
- Parts b and c: `actor_user_id`, `cancelled_by` and `student_photos.uploaded_by` point at `users` without a school check; set them only from the request context, never from input.
- Part c: a promotion recorded ahead of time blocks a mid-year leave (`already_ended`); today only "Salah input" undoes it, which cancels the whole history. The D-304 draft must handle reopening such an ending.
- Presenters and support views name columns: read-only staff get a permission error on `enrollments.end_note`, `student_custom_values.value` and `student_data_logs.changes` (D-685).

## Interview answers (part b, 2026-12-19)

| Round | Question | Answer | Decision |
|---|---|---|---|
| 1 | How does the import recognise an existing pupil? | NISN, then NIS, then name + birth date | D-686 |
| 1 | Does the import place pupils in a class? | Yes, only pupils without a class in the current year | D-686 |
| 1 | What happens with wrong rows? | Preview, then save the correct rows | D-686 |
| 1 | What does an empty cell mean on update? | Leave the stored value | D-686 |

## Part b1 plan (D-686, D-687)

- **Database:** forward-only migration: partial unique index on `students (school_id, lower(btrim(nis)))` where `nis` is not null; regenerate `database/schema.ts`; DB test for the clash.
- **Backend:** `app/imports/` (shared D-150 reader: heading matching with aliases, "Ya"/"Tidak", enum labels, `dd/mm/yyyy` and date cells, XLSX signature and size checks); `app/students/import.ts` (columns, row validation with NISN, NIS, name, gender, birth date, religion, parent name, WhatsApp via `app/accounts/phone.ts`, address, class; matching per D-686; within-file duplicates; preview counts; apply in one tenant transaction with one `group_id`, enrolments through `enrol()`); template download; registry `students.import.max_rows`; map `students_school_nisn_unique` and the new NIS index to field reasons; map `deleteClass` 23001 to `class_has_enrollments`; routes `start/routes/students.ts` (operator only) and its line in `start/routes.ts`; `resources/lang/id/students.json` with every `students.errors.*` reason and the import messages; Japa tests (unit for the reader, functional for preview, apply, matching, logs, tenancy, operator-only, no file left on disk).
- **Frontend:** `inertia/pages/students/import.tsx`: download template, choose file, preview report (counts, wrong rows with row number, column and reason), *Simpan*, result; every screen state; 360 and 1280 px screenshots. Adds its UI keys to `students.json` after the backend is done.

## Done when (part b1)

- [x] D-686 (owner) and D-687 recorded before code; D-689 (licence) from the dependency check
- [x] NIS unique per school among filled values, DB test
- [x] Template with Indonesian headings; preview saves nothing; *Simpan* saves passing rows in one transaction with one `group_id`; matching, empty cells and class placement per D-686
- [x] NISN, NIS, name, gender, date and WhatsApp rules; NISN and NIS clashes mapped without the database detail; `deleteClass` 23001 mapped
- [x] Upload checks (signature, 2 MB, zip limits, row cap) and no upload file kept, also on refused requests
- [x] Operator only, throttled; tenancy tests
- [x] Every `students.errors.*` reason in `students.json`; import page with every state, screenshots at 360 and 1280 px
- [x] `pnpm test`, lint and typecheck pass; `qa` and `security` reports in the PR

## Part b2 plan (D-694)

Props are fixed here; `backend` and `frontend` both build to them.

- `GET /murid` (`app.students.index`) renders `students/index`: `scope` (`school`, `homeroom`, `none`), `canImport`, `canExport`, `currentYear` (name or null), `classes` (`{ publicId, name }[]`, only those in scope), `filters` (`{ search, class, placement, page }`, `placement` is `all`, `placed` or `unplaced`), `students` (`{ data: StudentListItem[], meta: { total, page, perPage, lastPage } }`). `StudentListItem`: `publicId`, `name`, `nisn`, `nis`, `gender`, `className`, `parentWhatsapp` (masked).
- `GET /murid/:student` (`app.students.show`) renders `students/show`: `student` (`publicId`, `name`, `nisn`, `nis`, `gender`, `birthDate`, `religion`, `parentName`, `parentWhatsapp` as `{ display, url }` or null, `address`, `className`), `enrollments` (`{ publicId, className, academicYear, startedOn, endedOn, endReason }[]`, newest first, cancelled ones left out), `canCorrectNumbers`.
- `POST /murid/:student/nomor-induk` (`app.students.numbers`): `{ nisn, nis }`, operator only.
- `GET /murid/ekspor` (`app.students.export`): the list's filters without the page, operator only.

## Done when (part b2)

- [x] D-694 recorded before code
- [ ] List and detail with explicit presenters; teacher scope through `effectiveRolesOf`
- [ ] Tests: a wali kelas cannot open a pupil of another class; parent number masked in the list; religion absent for supervisors and support; no pupil of another school in list, detail, correction or export
- [ ] NISN and NIS correction with the import's rules, clash messages, lock and log
- [ ] Export read back by the import with every row unchanged
- [ ] Menu item, link to `/murid/impor`; every screen state; screenshots at 360 and 1280 px
- [ ] `pnpm test`, lint, typecheck and build pass; `qa` and `security` reports in the PR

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

- [x] D-685 recorded before code
- [x] Six tables with `school_id`, composite FKs and `schoolRls()`; the RLS coverage test lists them
- [x] Enrolment exclusion (no overlap per pupil while uncancelled) and dates inside the class's school year enforced in the database
- [x] `student_data_logs` append-only for the app role
- [x] Models and enrolment service with tests (on the roll on a date, moving class, cancel for "Salah input", backdating)
- [x] Registry entries `students.custom_columns.max`, `features.student_photos`, `features.student_custom_columns` (§12)
- [x] `pnpm test`, lint and typecheck pass; `qa` and `security` reports in the PR

## Next session

Part b2 in its own session and branch: the pupil list and detail pages with explicit presenters (field rules D-036, D-608, D-685), class scope for wali kelas (design §11.1, D-614), the nav item, a link to the import (`/murid/impor`), and the pupil list export in the import layout (`app/imports/template.ts`, D-150). Start from *Carried into parts b and c*; the import itself (b1) is done and needs no re-reading beyond `start/routes/students.ts` and `resources/lang/id/students.json`.

## Result

**Part a** (arumiforge/sigrak#225, high tier, approver developer; the owner's merge approves it):
- Five migrations with `schoolRls()` and composite FKs for `students`, `enrollments`, `student_custom_fields`, `student_custom_values`, `student_photos`, `student_data_logs`; no-overlap exclusion and school-year triggers; append-only log with a masked-number CHECK; read-only staff column grants without religion, parent number, address, birth date, `end_note`, custom `value` and log `changes`.
- Six models (`serializeAs: null` on the four sensitive pupil columns), `app/students/` (enrol, move, end, "Salah input", pupil row lock `FOR NO KEY UPDATE`, custom-field room, change log, errors), registry `students.custom_columns.max`, switches `features.student_photos` and `features.student_custom_columns`.
- D-685; `data-model.md` rows. Reviews: qa and security, pass with notes at the final head (PR body); open notes carried above.

**Part b1** (arumiforge/sigrak#230, high tier, approver developer; the owner's merge approves it):
- Excel import at `/murid/impor` for operators: template download, preview with a validation report (counts, row/column/reason, at most 500 messages, no sensitive values), *Simpan* saves the correct rows in one transaction with one `group_id` in `student_data_logs`; matching by NISN, then NIS, then name + birth date (D-686); class placement only for pupils without a class this year.
- `app/imports/` (zip and XML guard, D-150 value reading, sheet reading, template writing) for later imports; `read-excel-file` and `write-excel-file` (D-687), BlueOak-1.0.0 allowed (D-689); upload kept in memory only, 60 per hour per account, `students.import.max_rows` setting.
- NIS unique per school (partial index); NISN and NIS clashes and `deleteClass` 23001 mapped to field reasons without the database detail; `resources/lang/id/students.json` with every `students.errors.*` reason.
- Reviews: qa and security in three rounds, pass with notes at the final head (PR body).
