# RS-91 — Pupil data for attendance

- **Phase:** R (Spensada series, after RS-90)
- **Status:** in-progress (parts a, b1 and b2 done; c1 done in arumiforge/sigrak#244; c2 todo)
- **Tier:** high (D-542): personal data of children, RLS, migrations
- **Owner:** pw/practical-allen-qsbu98 for c1
- **Agents and skills:** orchestrator; `database` (migrations, RLS, DB tests), `backend` (models, registry settings, enrolment service, import, routes, tests), `frontend` (import page, later the pupil pages); reviewers `qa` and `security` (D-542); skills `sigrak-session`, `sigrak-interview`, `sigrak-web` (personal data, uploads, NISN, phone), `sigrak-ui`, `sigrak-feedback`, `bahasa-indonesia-plain`, `sigrak-review` (D-540)
- **Approver:** developer (database, backend, security, D-541); the owner merges
- **Approving PR:** the part's PR (part a: arumiforge/sigrak#225; part b1: arumiforge/sigrak#230; part b2: arumiforge/sigrak#242; part c1: arumiforge/sigrak#244)
- **Depends on:** RS-90 (`docs/drafts/attendance-design.md` §3, §9, §12), RS-73…RS-77 (settings registry, feature switches), RS-45 (Profil Jenjang)
- **Can run in parallel with:** RS-92 (owns `app/configuration/registry/schools_users.ts`), RS-46 part d, RS-130
- **Context budget:** large overall, split into parts a, b, c (D-556); part a medium (100–200K) with the build in sub-agents. Part b estimated large (about 300K: a new import path with a library, validation and logs, plus list and detail pages with field rules), so it is split: **b1** import (medium, about 150K, build in sub-agents) and **b2** pupil list and detail pages (medium, 100–150K). Part c is split the same way: **c1** large for one session, so the main session stays under 200K and only coordinates (interview, props, briefs, reviews), with four runs under 150K each: `database` (about 80K), `backend` (about 140K, a second run if it nears 120K), `frontend` (about 120K), then `qa` and `security` (about 80K each); **c2** medium (100–150K) in its own session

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
| b2 | Pupil list and detail pages with explicit presenters (field rules D-036, D-608, D-685), class scope for wali kelas (design §11.1, D-614), nav item, link to the import, export of the pupil list in the import layout (D-150), correcting NISN and NIS on the pupil page | done |
| c1 | The D-304 draft for entering and leaving (kinds per the interview): draft table with RLS, *Tetapkan* with an effective date, re-entry of pupils who left, reopening an ending recorded ahead of time, "Salah input" on the pupil page, label and filter for pupils who left, retention and deletion of pupil data (UU PDP, D-685), a hook for the attendance recount | done |
| c2 | Custom column editor (cap per school, sensitive-word check) with its import values, photos behind `features.student_photos` (private disk, metadata stripped, deleted on leaving, D-613) | todo |

Each part has its own session and PR. Custom-column values in the import come with c2 (its column editor). The parent WhatsApp number is already masked in lists (b2).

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
- Part c, from the b2 reviews: a pupil who left shows "Belum punya kelas" and falls under `penempatan=belum`; leaving is not possible in the app before part c, which gives such pupils their own label and filter. Deleting a pupil also removes the pupil's rows in `recent_items`.
- Part c: D-686 sends clearing a value to the pupil page; b2 corrects only NISN and NIS, so the other fields still have no place to be cleared or corrected by hand.
- Part c2: photo files go through `app/students/photos.ts`. Leaving calls its delete helper (D-613), deletion already does. `STUDENT_PHOTO_PURPOSE` is `evidence` for now; give photos their own purpose in `app/services/storage/purposes.ts` before the first upload. An upload takes `lockStudent` first, so it cannot run beside a deletion.
- Part c2, from the c1 security review: the notes of an applied draft cannot be corrected or cleared by anyone (the trigger `student_movements_applied_final`), although they may hold more than they should and stay as long as the pupil. Allow emptying `note` and `return_note` only, with a log row, and record it in D-697.
- Part c2, small: the import's `left_school` text also meets a pupil whose approved entry starts later, who may never have left (give it its own text, e.g. `enters_later`); time an import that places 2,000 existing pupils (four short queries per placed pupil under lock) and check them in one step if it is slow; a saved draft can be submitted only through its form; a form whose draft changed meanwhile loses what was typed; an applied move loses its old class on the draft page once "Salah input" cancels the enrolment; a graduate's page does not say why deletion is not offered.
- P5-08, from the c1 reviews: decide with the owner whether "Salah input" and a leaving on the last day may still replace a recorded graduation (today they may until the school year is closed, and the record can then be deleted early); the move form fills in a planned class's own first day, which is refused with `move_on_first_day`.
- RS-94: `rollChanged({ studentId, from, to })` in `app/students/attendance_hook.ts` runs in the transaction of every enrolment write, the import's too, and does nothing yet. It is called when dates on the roll change, not when only an ending's reason does.
- Deploy of c1: the app and its migrations go out together. `1766700000004` takes the table-level INSERT on `student_data_logs` from the app role, so an older release cannot import pupils or correct numbers; going back to it needs that grant again.
- Presenters and support views name columns: read-only staff get a permission error on `enrollments.end_note`, `student_custom_values.value` and `student_data_logs.changes` (D-685).

## Interview answers (part b, 2026-12-19)

| Round | Question | Answer | Decision |
|---|---|---|---|
| 1 | How does the import recognise an existing pupil? | NISN, then NIS, then name + birth date | D-686 |
| 1 | Does the import place pupils in a class? | Yes, only pupils without a class in the current year | D-686 |
| 1 | What happens with wrong rows? | Preview, then save the correct rows | D-686 |
| 1 | What does an empty cell mean on update? | Leave the stored value | D-686 |

## Interview answers (part c1, 2026-12-26)

| Round | Question | Answer | Decision |
|---|---|---|---|
| 1 | How long is a left pupil's data kept? | 5 years, then deleted by a person; per-school setting | D-696 |
| 1 | Who may delete it? | The operator proposes, the principal approves | D-696 |
| 1 | How long is the change log kept? | 2 years from the change, deleted daily | D-696 |
| 1 | When may a pupil be deleted earlier? | "Salah input", a parent's request after leaving, never had a class | D-696 |
| 2 | Which drafts now? | Entering, leaving, moving class; P5-08 and P5-09 keep the rest | D-695 |
| 2 | Who makes a draft, who sets it? | The operator makes it, the principal sets it | D-695 |
| 2 | Correcting and clearing the other fields | Part c2 | D-695 |
| 2 | "Terakhir dibuka" (RS-149) | Pupil pages are left out | D-694 |
| 3 | Does "Salah input" wait for the principal too? | Yes, as a draft | D-695 |
| 3 | The principal disagrees | Returns the draft with a note | D-695 |
| 3 | A new pupil who is not in SIGRAK yet | Import first, then an entering draft; a form comes with c2 | D-695 |
| 3 | Files outside the part's own list | All four groups allowed, see the plan | — |
| 4 | May a graduate's record be deleted early on a parent's request? | No, it waits for the retention period | D-696 |
| 4 | A pupil set to enter later who does not come | A leaving draft cancels only what has not started | D-695, D-697 |
| 4 | One account as operator and principal | Still two accounts | D-695 |

## Part c1 plan (D-695, D-696, D-697)

Files allowed by the owner outside the part's own list: pupil models in `app/models/`, `database/schema.ts`, `database/schema_rules.ts`, `tests/rls_tables.ts`; the log prune job (one new file in `app/jobs/`, its lines in `schedule.ts` and `default_registry.ts`); `resources/lang/id/setting_labels/students.json`; "Terakhir dibuka" (`inertia/components/command/palette_logic.ts`, `app/palette/`, its tests). Anything else is a follow-up.

No attendance table exists yet (checked in `database/migrations/`), so c1 leaves only the hook of D-697; RS-94 fills it.

Pages and props, fixed here; `backend` and `frontend` both build to them. All of them call `encryptHistory()`, and no title or address holds a name. Dates are `YYYY-MM-DD`, times ISO strings.

- **Shared:** `Kind` = `enter`, `leave`, `move`, `wrong_input`, `delete`. `Status` = `draft`, `submitted`, `returned`, `applied`. `MovementReason` for `leave` = `transferred_out`, `left`, `deceased`, `other`; for `delete` = `retention_over`, `wrong_input`, `parent_request`, `never_placed`; null otherwise. `PupilStatus` = `placed`, `unplaced`, `left`, `wrong_input`.
- **`GET /murid`** (`students/index`) adds: `students.data[].status` (`PupilStatus`); `filters.placement` also `left`, `wrong_input`, `deletable` (query `penempatan=keluar`, `salah-input`, `boleh-dihapus`; `deletable` = retention over, not for a homeroom reader); `movements`: `{ canView, waiting }` (`waiting` = submitted drafts of the school; `{ false, 0 }` for a homeroom reader).
- **`GET /murid/{student}`** (`students/show`) adds: `status`; `leftOn` (last day, or null); `openMovement`: `{ publicId, kind, status }` or null; `allowedKinds`: `Kind[]` the operator may start now (empty for others and while a draft is open); `deleteReasons`: the `delete` reasons that hold now (empty unless `delete` is allowed). All but `status` and `leftOn` are empty for a homeroom reader.
- **`GET /murid/draf`** (`app.students.movements.index`, `students/movements/index`): `filters`: `{ status: 'open' | 'applied', page }` (query `status=ditetapkan`, `halaman`); `counts`: `{ open, submitted }`; `canPrepare` (operator), `canDecide` (principal), `hasPrincipal` (an active principal account exists); `movements`: `{ data: MovementItem[], meta: { total, page, perPage, lastPage } }`. `MovementItem`: `publicId`, `kind`, `status`, `pupil` `{ publicId, name, nis }`, `fromClass`, `toClass`, `effectiveOn`, `reason`, `updatedAt`.
- **`GET /murid/draf/{movement}`** (`…movements.show`, `students/movements/show`): `movement`: `MovementItem` plus `revision`, `note`, `returnNote`, `submittedBy`, `submittedAt`, `returnedAt`, `appliedBy`, `appliedAt` (names of accounts); `can`: `{ edit, remove, apply, return }`; `applyBlockedReason`: null, `own_draft` or `not_yet` (leaving before its date); `hasPrincipal`.
- **Leaving before the first day:** the show page's `movement` and the form get `planned`: `{ className, startsOn }` or null, the first enrolment that has not started, set only for an open `leave` draft (or a new one) of a pupil who is on no roll. The form then asks no date (the server fills today) and the pages say that the planned class is cancelled.
- **`GET /murid/{student}/draf/buat?jenis=`** (`…movements.create`; `masuk`, `keluar`, `pindah`, `salah-input`, `hapus`) and **`GET /murid/draf/{movement}/ubah`** (`…movements.edit`), both `students/movements/form`: `mode` (`create`, `edit`), `kind`, `pupil` `{ publicId, name, nis, className }`, `classes` `{ publicId, name, startsOn, endsOn }[]` (the year's first and last day; empty unless `enter` or `move`), `reasons` (`MovementReason[]`, those allowed now), `movement` (`{ publicId, revision, class, effectiveOn, reason, note, returnNote, status }` or null), `defaults` `{ effectiveOn }`.
- **`POST /murid/{student}/draf`** (`store`; body `kind`, `class`, `effectiveOn`, `reason`, `note`, `submit` boolean) and **`POST /murid/draf/{movement}`** (`update`; the same without `kind`, plus `revision`): `submit` false saves the draft, true also hands it to the principal. Both go to the draft's page.
- **`POST /murid/draf/{movement}/hapus`** (`destroy`, operator; body `revision`), **`/tetapkan`** (`apply`, principal; `revision`), **`/kembalikan`** (`return`, principal; `revision`, `note` required). An applied deletion goes to `/murid/draf`, since its page is gone with the pupil.
- **Rules' answers:** field errors under the field's name, the rest as a page error, always a `students.errors.*` text. Someone without the right gets 403, a pupil or draft of another school 404.

### Backend of part c1

Two runs, one after the other, each under 150K tokens. The schema is fixed (`1766700000003`…`05`); a schema change goes back to `database` through the orchestrator.

**Run 1, rules and services** (`app/students/` without controllers, registry, job, `students.errors.*` texts, tests):
- Lock order pupil, draft, enrolments (D-697). *Tetapkan* locks and rereads the draft inside the transaction, so a second press finds it applied and changes nothing; an old `revision` is refused.
- "Left" and retention as D-696 and D-697 define them. Retention also covers a pupil whose last enrolment ended without a leaving reason, when no enrolment covers today or starts later and the last `ended_on` plus the years has passed. A pupil whose last day is today is still `placed` until tomorrow.
- `move` in `enrollments.ts` keeps refusing `already_ended` (P5-08). `leave` keeps the enrolment's own `movement_id`; the log row names the draft.
- Constraints to map in `errors.ts` to `students.errors.*`: `student_movements_one_open_per_student` (23505), `student_movements_class_school_foreign` (23001 when a class named by a draft is deleted, 23503 otherwise), `student_movements_applied_final`, `student_movements_two_people_check` (23514).
- Deletion: conditions rechecked under the lock, log row `student.deleted` without personal data and with `student_id` null, `forget_student_recent_items()` before the pupil row goes, photo file last before the commit. The photo helper stands on its own, since c2 calls it on leaving (D-613).
- Attendance hook called from enrol, move, end and cancel, so the import is covered; it does nothing until RS-94.
- Settings `students.retention.left_years` (default 5, global and school; the operator proposes, the principal approves) and `students.retention.log_years` (default 2, at least 1, global only); a daily job for the log prune with the staff role.

**Run 2, pages** (controllers, validators, presenters, routes, the page messages of the server, "Terakhir dibuka" on client and server, tests): the props above; `/murid`, `/murid/impor` and `/murid/draf` stay in "Terakhir dibuka", addresses under `/murid` with an ID do not; the import's `left_school` text names the entering draft.
- Services of run 1: `movements.ts` (`prepareMovement`, `updateMovement`, `removeMovement`, `returnMovement`, `applyMovement`, `applyBlockedReason`), `pupil_state.ts` (`pupilSituation`, `pupilStatuses`, `wherePupilStatus`, `whereRetentionOver`, `retentionCutoff`). They check no rights: the controller does, and empties what a reader may not see. `can.apply` also needs `submitted` and the principal.
- Saving a submitted draft without submitting takes it back to `draft`; a return raises `revision`.
- A second press on an applied deletion finds no draft any more: `/tetapkan` then goes to `/murid/draf`, with the same answer for an unknown ID, so it tells nothing about other schools.
- A field error raised by *Tetapkan* is shown as a page error, since that page has no form.
- `already_ended` is now raised only by moving class; its text no longer sends people to "Salah input".

## Done when (part c1)

- [x] D-695, D-696 and D-697 recorded before code
- [x] `student_movements` with RLS, composite FKs and one open draft per pupil; `enrollments (movement_id, school_id)`; database tests
- [x] A draft changes nothing before *Tetapkan*; pressed twice or at the same time it takes effect once; an old `revision` is refused
- [x] Entering again after leaving; leaving over an ending recorded ahead of time; moving class; "Salah input"
- [x] Drafts of another school unreachable; only the operator prepares, only the principal sets, never the same account; teachers see no draft
- [x] Label and filter for pupils who left and for "Salah input"; the import's `left_school` text points to the draft
- [x] Deletion per D-696 leaves no personal data of the pupil in any table; the log prune job
- [x] Pupil pages left out of "Terakhir dibuka"
- [x] The attendance hook, noted for RS-94
- [x] Every screen state; screenshots at 360 and 1280 px; `pnpm test`, lint, typecheck and build pass; `qa` and `security` reports in the PR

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

- Allowed by the owner outside the part's own files (security review), only to keep search words from `/murid` out of recent pages, logs and redirects: `inertia/components/command/palette_logic.ts`, `deploy/nginx/`, the "full URI" comments in `deploy/crowdsec/`, and the query forwarding on the redirect to sign-in (`config/app.ts` and the accounts code). The owner deploys the nginx part.

## Done when (part b2)

- [x] D-694 recorded before code
- [x] List and detail with explicit presenters; teacher scope through `effectiveRolesOf`
- [x] Tests: a wali kelas cannot open a pupil of another class; parent number masked in the list; religion absent for supervisors and support; no pupil of another school in list, detail, correction or export
- [x] NISN and NIS correction with the import's rules, clash messages, lock and log
- [x] Export read back by the import with every row unchanged (a pupil without NISN, NIS and birth date is read as new, D-694)
- [x] Menu item, link to `/murid/impor`; every screen state; screenshots at 360 and 1280 px
- [x] `pnpm test`, lint, typecheck and build pass; `qa` and `security` reports in the PR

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

Part c2 in its own session and branch, after part c1 is merged: the custom column editor with its import values, photos behind `features.student_photos`, a form for one new pupil, and correcting or clearing the other fields on the pupil page (D-695). Medium budget (100–150K) with the building in sub-agents. Start from the c2 lines in *Carried into parts b and c*.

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

**Part b2** (arumiforge/sigrak#242, high tier, approver developer; the owner's merge approves it):
- `/murid` and `/murid/{student}` with presenters per reader scope, NISN and NIS correction with lock and log, export at `/murid/ekspor` in the import's layout, "Data murid" in the menu of the operator, the principal and teachers who hold a class (D-694).
- Limits of the export: a pupil without NISN, NIS and birth date is read back as a new pupil (D-686 has nothing to match on; the page says so), and a school with more pupils than `students.import.max_rows` exports per class to import the file again.
- Outside the pages: browser history encrypted, search words and pupil names kept out of recent pages, nginx's access and error logs and the redirect to sign-in. The nginx part works after the owner's next deploy.
- Reviews: qa and security in three rounds, pass with notes at `7310df6d` (PR body); open points in RS-148 and RS-149.

**Part c1** (arumiforge/sigrak#244, high tier, approver developer; the owner's merge approves it):
- Drafts at `/murid/draf` for entering (again), leaving, moving class, "Salah input" and deletion: the operator prepares, the principal sets or returns, always two accounts. Nothing changes before *Tetapkan*, which takes effect once (D-695, D-697). Leaving replaces an ending recorded ahead of time and can cancel an entry that has not started.
- Status label and filters for pupils who left, for "Salah input" and for "Boleh dihapus"; the import's `left_school` text points to the entering draft; pupil pages left out of "Terakhir dibuka".
- Retention: 5 years after leaving (`students.retention.left_years`, per school), then deleted by two people; the change log is pruned daily after 2 years (`students.retention.log_years`). A deletion leaves one log row without the pupil's data (D-696).
- Follow-ups: RS-150, RS-151; the rest is carried to c2 and RS-94 above.
