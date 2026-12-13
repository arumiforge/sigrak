# Kehadiran harian — design draft

Draft for RS-90. Part a (this file so far): the data model. Part b adds screens per role and the settings list (D-557).

Sources: the owner's Spensada pack (`docs/sources/spensada/`, kept as received; `reference/` is evidence only and is never copied into code), the mapping `docs/drafts/spensada-mapping.md`, the RS-78 interview (`docs/agent/tasks/RS-78-spensada-attendance.md`) and the RS-90 interview (`docs/agent/tasks/RS-90-attendance-design.md`). Rules: D-600…D-615 and D-029, D-304, D-520, D-521, D-522, D-523. Pack references are shortened: **DC** `01-domain-concepts.md`, **DB** `docs/06-database-design.md`, **BR** business rule IDs in `docs/05-business-rules.md`.

This is a design, not a migration spec: each table gets its schema review when its build task writes the migration (`docs/final/data-model.md`, intro).

## 1. Principles

- **Recorded once, counted from the sources.** Scans, manual entries, wali kelas records, corrections and leave are the sources. The daily status is a copy computed from them and the calendar; nobody edits it, and it can be rebuilt at any time (DB §11.2, D-615).
- **Append-only sources.** Scans are never changed in their content; manual entries, corrections and leave are cancelled or replaced, never deleted (BR-SCN-06, BR-KOR).
- **The server decides.** A device's answer is only feedback; the server re-derives the kind and result of every scan from its own rules and the scan time (D-605).
- **Tenancy as everywhere:** `school_id bigint NOT NULL` with `schoolRls()` on every table, composite FKs `(x_id, school_id)` to keep children inside their school, `SET LOCAL` tenant context per transaction (D-398, D-429). Ids are `bigint` identity; rows shown in URLs or props get a `public_id` UUIDv7.
- **WIB everywhere** (D-165): `date` columns are WIB dates, `timestamptz` columns stored and shown in `Asia/Jakarta`.
- **Level-neutral** (D-520, D-521): no attendance code reads `schools.level`. Grades are numbers checked against the Profil Jenjang range (RS-45), so grades 7–9 work like 1–6. Feature defaults by level (QR on for SMP/MTs) come from feature switches, not from code.
- **Personal data** (`sigrak-web`, D-484): parent numbers masked in lists and never logged (D-608); photos and leave attachments on the private disk in Indonesia through the storage service with their own purposes (`pupil_photo`, `leave_attachment`, `personalData: true`); every opening of an attachment logged (D-607).

## 2. Tables at a glance

| Group | Table | Kind | Build task |
|---|---|---|---|
| Pupils | `students` | record | RS-91 |
| | `student_custom_fields`, `student_custom_values` | record | RS-91 |
| | `enrollments` (dated) | record | RS-91 |
| | `student_photos` | file reference, behind a switch | RS-91 |
| Calendar and times | `attendance_gate_patterns`, `attendance_gate_pattern_days` | settings-like, versioned | RS-93 |
| | `attendance_special_schedules` | record | RS-93 |
| | `attendance_day_overrides` (today's change) | record | RS-93 |
| | grade scope on `calendar_items` | column | RS-93 |
| Sources | `attendance_scans` | append-only, partitioned by month | RS-95 |
| | `attendance_scan_reviews` | append-only | RS-95 |
| | `attendance_manual_entries` | append-only with cancel | RS-96 |
| | `attendance_homeroom_marks` | record, one per pupil and date | RS-94 |
| | `attendance_corrections` | append-only with end | RS-96 |
| | `attendance_leaves`, `attendance_leave_events`, `attendance_leave_attachments` | record + history | RS-97 |
| | `attendance_emergency_periods`, `attendance_emergency_marks` | record | RS-96 |
| Copy | `attendance_days` | rebuildable copy | RS-94 |
| | `attendance_recount_requests` | outbox, purged after 7 days | RS-94 |
| Devices and cards | `attendance_stations`, `attendance_station_pairings`, `attendance_station_heartbeats` | device records | RS-95 |
| | `student_cards` | credential | RS-95 |
| Logs | `attendance_logs`, `student_data_logs` | append-only | RS-94, RS-91 |

## 3. Pupils

### `students`

Extends `data-model.md` `students` (`public_id`, `school_id`, `name`, `nisn` nullable, `gender`, `birth_date`, `religion`). Added for attendance:

| Column | Notes |
|---|---|
| `nis` | nullable text; the school's own number |
| `parent_name` | nullable |
| `parent_whatsapp` | nullable, stored as `+628…` (`sigrak-web` phone rule); masked in lists, never in logs (D-608) |
| `address` | nullable; shown at desa level at most outside the school (D-437) |

- **A record, never an account** (D-607 until RS-67). NISN is a field, never a key: unique per school among non-null values, may be empty (signed QR does not need it, D-606). Correcting a NISN changes nothing else (DC l.203).
- **No status column.** Whether a pupil is on the roll on a date comes from `enrollments` (DB §6.5).
- **Custom columns** (D-614): `student_custom_fields` (`school_id`, `label`, `kind` ∈ {`text`,`number`,`date`,`choice`}, `choices` jsonb, `position`, `archived_at`) and `student_custom_values` (`student_id`, `field_id`, `value` text, unique per pair). The number of fields is capped by the school's setting (default on, at most 5). Sensitive data never goes into custom columns: the field editor offers no kind for it, and (developer's choice) the label is checked against a list of sensitive words (NIK, agama, penyakit, …) with a plain message.
- **Photos** (D-613): `student_photos` (`student_id` unique, `storage_key`, `uploaded_at`, `uploaded_by`) only when the photo switch is on. Metadata stripped on upload; deleted when the pupil leaves (the *Tetapkan* of mutasi keluar or lulus queues the deletion); never used for face matching, which lives in its own tables (D-520, RS-47).

### `enrollments` (dated)

Replaces the `data-model.md` row (no start date, no `school_id`) and the pack's two tables `masa_aktif` and `penempatan` (DB §6.6, §6.7):

| Column | Notes |
|---|---|
| `school_id`, `student_id`, `class_id` | composite FKs to `students(id, school_id)` and `classes(id, school_id)` |
| `started_on` | first day on the roll in this class |
| `ended_on` | NOT NULL: set to the last day of the class's school year when the enrolment is written, moved earlier when the pupil leaves or changes class; never in the future when set by leaving |
| `end_reason` | nullable ∈ {`moved_class`, `promoted`, `retained`, `graduated`, `transferred_out`, `left`, `deceased`, `other`}, `end_note` |
| `cancelled_at`, `cancelled_by` | "Salah input": the enrolment counts as never existing |
| `movement_id` | the D-304 draft (kenaikan or mutasi) whose *Tetapkan* wrote it |

- **Invariants:** both dates inside the class's school year; an exclusion constraint `EXCLUDE USING gist (student_id WITH =, daterange(started_on, ended_on, '[]') WITH &&) WHERE (cancelled_at IS NULL)`. Because `ended_on` always holds a real date, next year's enrolment never collides with last year's, the same pattern as `academic_years`. So a pupil is in at most one class on any date.
- **On the roll on date T** = an uncancelled enrolment covers T. The class and grade on T come from it.
- **Moving class:** the old enrolment ends the day before the new one starts; history in the old class stays (DB §6.7).
- **Promotion:** a new enrolment in next year's class from its first day; last year's ends with the year. Last year's recap never changes (AC-MD-05-02).
- **Leaving and entering** go through the D-304 draft; *Tetapkan* writes `ended_on`/`end_reason` or a new enrolment with the chosen effective date and queues a recount from that date (D-614). Re-entry is a new enrolment.
- **"Salah input"** sets `cancelled_at` on every enrolment of the pupil, so no status rows exist and the pupil drops out of all recaps (D-304, D-614; AC-MD-04-07: no status on any date).
- **Backdated** enrolments are allowed and recount the dates they touch (FS-MD-05).
- **Wali kelas history** (D-614): what a wali kelas sees is limited by the school setting; by default only the dates the pupil was in their class, read from `enrollments`. The status rows already carry the class of each date, so this is a filter, not a copy.

## 4. School days and gate times

The school-day function for attendance is its own function on the same calendar data, because SIGRAK's *hari efektif* drops exam and event days (D-259, D-379), which are attendance days (D-602; mapping row "Hari sekolah bagi siswa").

**T is a school day for pupil P** when all hold (BR-KAL-05, adapted):

1. T is inside a semester of the school year (the gap between semesters is a calendar holiday, D-602, D-380).
2. The gate pattern for P's grade has T's weekday on, or a special schedule or substitute school day covers T for P's grade.
3. No holiday covers T for the whole school, P's grade or P's class, in any calendar layer (D-456). Exam, event and "Tanpa pelajaran" days are not holidays; an event marked "Tidak wajib hadir" is (D-602).
4. P is on the roll on T (section 3).

Tables:

- **Grade scope on holidays** (developer's choice for D-602's grade holidays): `calendar_items` gains `grade smallint NULL` next to `class_id` (NULL both = whole school), and a `attendance_optional bool` on events for "Tidak wajib hadir". Grade checked against the Profil Jenjang range.
- **`attendance_gate_patterns`** (`school_id`, `grade` NULL = all grades, `effective_from`, `created_by`) with **`attendance_gate_pattern_days`** (`pattern_id`, `weekday` 1–7, `is_school_day`, and the pack's seven time fields, DC l.305: check-in opens, `jam masuk`, `toleransi` in minutes, check-in closes, check-out opens, `jam pulang`, check-out closes). The late limit is `jam masuk` + `toleransi` and is not stored. The check-in close is the closing time after which an empty gate day reads as Alpa; the check-out close is the one after which an unmarked wali kelas day reads as Hadir (developer's choice: the wali kelas has the whole school day to mark). Versioned by `effective_from`: a new version never changes past days unless it starts in the past, and then it recounts. The pack's values are the defaults (part b lists them).
- **`attendance_special_schedules`** (`school_id`, `grade` NULL = whole school, `starts_on`, `ends_on`, the seven times, `makes_school_day` bool for a substitute school day, `reason`). No two overlap for the same scope; a grade schedule beats the school-wide one (D-602).
- **`attendance_day_overrides`** (`school_id`, `date` = today only, `grade` NULL, the seven times, `reason` required, `created_by`, `restored_at`). Takes effect at once, logged, and the principal gets a notice (D-602).
- **Rule order** for the times of T and grade G: today's override (G, then school) → special schedule (G, then school) → weekly pattern for G → pattern for all grades (DC l.307).

## 5. Sources

### `attendance_scans` (partitioned)

| Column | Set | Notes |
|---|---|---|
| `id` bigint, `school_id` | on receipt | primary key (`id`, `scanned_on`), since a partitioned table's keys include the partition key; references from other tables (`attendance_scan_reviews`, `attendance_days.check_in_ref`) carry both columns |
| `client_uuid` | device | UUID made on the device |
| `scanned_on` | derived from `scanned_at` | WIB date of the scan time; the partition key |
| `scanned_at` | device | scan time = device time + offset |
| `device_time`, `clock_offset_ms` | device | raw values kept for review |
| `station_id` | on receipt | FK to `attendance_stations` |
| `method` | device | ∈ {`signed_qr`, `nisn_qr`, `barcode`, `usb_scanner`, `face`} (D-523, D-601, D-606) |
| `credential` | device | what was read: the card serial for signed QR, the NISN for transition cards, nothing for face (only the pupil id, D-523) |
| `device_kind`, `device_result` | device | the device's own view, feedback only |
| `student_id` | on receipt | matched pupil, NULL if unknown |
| `received_at`, `flags` | on receipt | `clock_ahead`, `offset_changed`, `late_sync`, `blocked_card` |
| `kind` | recomputed | ∈ {`check_in`, `check_out`, `outside`}: decided by the scan time and the times of that date (BR-JAM-03), never by order |
| `result` | recomputed | ∈ {`used`, `duplicate`, `not_used`, `rejected`} |
| `needs_review`, `result_at` | recomputed | |

- **Append-only content:** the columns the device sends and those set on receipt never change; only `kind`, `result`, `needs_review` and `result_at` are recomputed.
- **Partitioning** (D-520, D-615): `PARTITION BY RANGE (scanned_on)`, one partition per month, no default partition. A scheduled job creates partitions three months ahead; it runs DDL, so it uses the owner connection, not the app login: a narrow exception to D-489 (owner login only for migrations, seeders and imports), limited to creating partitions and attaching their policies (D-615).
- **Date window:** before insert the server checks `scanned_on` against a window: not after today (WIB) and not before the oldest retained month. A scan outside it is not stored, is answered as rejected with a reason, and goes to the attendance log; the device keeps it for the guru piket to enter by hand if it was real. So a device with a wrong clock or a late sync into a dropped month never needs a partition that does not exist.
- **RLS on partitions:** each leaf gets the three `schoolRls()` policies when the job creates it, and the parent gets them too, because RLS on the parent does not cover a query that names a partition. The RLS coverage test (`tests/functional/tenancy/rls_coverage.spec.ts`) changes in two ways: it checks partitioned parents (`relkind = 'p'`) as well as tables, and its static list match leaves out leaf partitions (`relispartition`), so a new month does not fail it.
- **Retention** removes whole partitions (part b sets the period).
- **Idempotency:** unique (`scanned_on`, `client_uuid`). The date comes from the device's scan time, so a resend lands on the same key and is answered as accepted without a second row (BR-SCN-05). Malformed scans are not stored and are answered with a reason; server-rejected scans go to the attendance log.
- **Unique key per pupil, date and kind:** a partial unique index (`student_id`, `scanned_on`, `kind`) `WHERE result = 'used'`. It includes the partition key, so PostgreSQL enforces it per partition; the build task proves it with a migration test. Every scan is still kept; only one scan of each kind counts per day. A unique index cannot be deferred, so a recount that moves `used` to an earlier scan first sets the old row to `duplicate`, then the new one to `used`, in one transaction.
- **Which scan counts** (BR-SCN-03, BR-SCN-04): per kind, the earliest scan of the day counts; later ones become `duplicate`. Across sources, the day has at most one check-in and one check-out: the earliest of the used scans and active manual entries of that kind.
- **Blocked cards** (D-606): a scan whose card was blocked before `scanned_at` gets `not_used` and `needs_review` ("Perlu diperiksa" for the guru piket); a scan made before the block counts, even when it arrives late from an offline device.
- **Review flags** (BR-SCN-08, 2-minute tolerance): clock ahead, offset changed, outside the rules of that date (not used until accepted), received later than the backdating limit (kept, not used until accepted; the backdating limit never rejects a scan, so late offline and blocked-card scans are still stored). The outside-rules flag is re-evaluated when the date's rules change.
- **`attendance_scan_reviews`** (`scan_id`, `scanned_on`, `decision` ∈ {`accept`, `reject`}, `note` required to reject, `reviewed_by`, `reviewed_at`): one per scan, final (DB §8.3).

### `attendance_manual_entries`

`school_id`, `student_id`, `date`, `kind` ∈ {`check_in`, `check_out`}, `time`, `reason_code`, `note`, `recorded_by`, `cancelled_at`, `cancelled_by`, `cancel_reason`. At most one active entry per pupil, date and kind (partial unique index). A manual check-in only when the pupil has no check-in that day (BR-KOR-03). Entered by the guru piket (D-604, D-610). Not bound to the scan windows.

### `attendance_homeroom_marks` (wali kelas record)

For schools whose status source is the wali kelas record (D-601, D-029): `school_id`, `student_id`, `date`, `class_id`, `status` ∈ the six statuses, `recorded_by`, `recorded_at_device`, `client_uuid` (unique), unique (`student_id`, `date`). Works offline like Di Kelas (D-016). Choosing Izin, Sakit or Dispensasi writes a one-day leave record (source `homeroom`, approved) in the same transaction, so leave keeps one table and one priority (BR-KOR-07). A pupil without a mark at the closing time counts as Hadir (D-601). The settings inventory already has `attendance.default_all_present` (boolean, default true, school-editable); whether schools may still turn it off after D-601 is an open point for part b. This replaces the `data-model.md` `attendance_records` row.

### `attendance_corrections`

`school_id`, `student_id`, `date`, `status` ∈ {`present`, `late`, `absent`} (shown Hadir, Terlambat, Tidak hadir), `reason`, `created_by`, `approval` ∈ {`not_needed`, `waiting`, `approved`, `refused`}, `decided_by`, `decided_at`, `ended_at`, `ended_by`, `end_kind` ∈ {`replaced`, `deleted`}.

- At most one active (not ended, not refused) correction per pupil and date; a new one ends the old one; deleting does not bring an older one back (DB §9.2).
- **Approval** (D-604): the school setting decides whether the principal must approve. A `waiting` correction has no effect until `approved`, like waiting leave.
- A correction is never overwritten by a later scan or sync (D-604). Changing a day to Izin, Sakit or Dispensasi goes through leave, never a correction (BR-KOR-07).

### Leave: `attendance_leaves`, `attendance_leave_events`, `attendance_leave_attachments`

- **`attendance_leaves`:** `public_id`, `school_id`, `student_id`, `kind` ∈ {`izin`, `sakit`, `dispensasi`}, `starts_on`, `ends_on`, `description`, `source` ∈ {`staff`, `homeroom`} (`pupil` and `parent` after RS-67, D-607), `status` ∈ {`waiting`, `approved`, `refused`, `cancelled`}, `decided_by`, `decision_note`, `group_id` for bulk dispensation. No two waiting-or-approved leaves of one pupil cover the same date (exclusion on the date range). Staff entries are approved at once (D-607). Future leave is allowed.
- **`attendance_leave_events`:** append-only history (created, approved, refused, cancelled, shortened, extended, attachment added, attachment removed), with who and when.
- **`attendance_leave_attachments`:** `leave_id` or `group_id`, `storage_key`, `mime` ∈ JPG, PNG, WebP, PDF, `size` ≤ 10 MB, at most 3 per leave or group. Private files on the Indonesian disk; opened only through the 5-minute signed link of the storage service; who may open them is the school setting (strict default: wali kelas, operator, principal, Guru BK); every opening writes `attachment_opened` to the attendance log (D-607).

### Emergency mode: `attendance_emergency_periods`, `attendance_emergency_marks`

- **Periods:** `school_id`, `date` (today only), `started_by`, `start_reason`, `ended_by`, `end_reason`, `ended_at`, `auto_ended` (at 23.59 WIB). At most one active; several per day allowed (DB §9.3).
- **Marks:** per-class ticking by teachers, offline like Di Kelas (D-604, D-016): `school_id`, `student_id`, `date`, `class_id`, `status` chosen by the teacher, `period_id`, `recorded_by`, `client_uuid` unique. They count as a check-in with the chosen status. While emergency mode is on, no pupil becomes Alpa; a day that had emergency mode never gets the missing-check-out event (BR-DRT-07).

## 6. Daily status: `attendance_days`

One row per pupil and school day up to today, unique (`student_id`, `date`) (DB §11.2, D-615):

| Column | Notes |
|---|---|
| `school_id`, `student_id`, `date` | |
| `class_id`, `grade` | the class and grade on that date, so recaps never look up enrolments |
| `source_mode` | ∈ {`gate`, `homeroom`}: the status source in force on that date. D-601 makes a change apply from a chosen date, so the source setting is a scheduled setting (D-560) whose value history gives the source for each date; part b names the key |
| `status` | NULL = no data yet; else one of the six. Alpa is stored only from a "Tidak hadir" correction or a wali kelas mark; an empty row reads as Alpa (gate) or Hadir (wali kelas mode) once the date is closed |
| `decided_by` | ∈ {`leave`, `correction`, `check_in`, `homeroom`, `emergency`, `none`} with `leave_id`, `correction_id` |
| `check_in_at`, `check_in_source`, `check_in_ref` | source ∈ {`scan`, `manual`, `emergency`} |
| `check_out_at`, `check_out_source`, `check_out_ref` | |
| `left_early` | departure before the check-out time on a Hadir or Terlambat day (BR-JAM-05) |
| `no_check_out` | Hadir or Terlambat, no departure, window closed, no emergency that day (BR-JAM-09) |
| `needs_review` | text array: `leave_with_check_in`, `check_out_without_check_in`, `lesson_mismatch` (D-601), `blocked_card_scan` (D-606) |
| `computed_at` | |

**Status, first match wins** (BR-STS-02, D-601):

1. Approved leave covering the date → Izin, Sakit or Dispensasi.
2. Active correction that is not waiting or refused → Hadir, Terlambat or Alpa.
3. Gate mode: the counting check-in (scan, manual or emergency mark) → Hadir up to the late limit, Terlambat after it (minute-inclusive, BR-JAM-04); an emergency mark uses the teacher's status. Wali kelas mode: the wali kelas's mark.
4. Nothing: today and the check-in window open, or emergency mode on → "Belum hadir" (shown, not stored). Otherwise: Alpa in gate mode once check-in closes; Hadir in wali kelas mode once check-out closes (developer's choice, see the gate patterns above).

Rows are created for every school day by a once-a-minute job and before any read, so days nobody opens still close (DB §11.4). No rows before the school's attendance start date, so starting mid-year creates no backdated Alpa (DC l.459). Future dates are never processed. Status changes made by a recount are not logged; only the source change is.

**Percentage** (D-603): computed on read from `attendance_days` with the school's formula; default days not "Tanpa keterangan" ÷ school days. Today counts only once closed.

## 7. Recount: `attendance_recount_requests`

An outbox in the same transaction as the change (D-615): `school_id`, `student_id` NULL = all pupils, `grade` NULL, `class_id` NULL, `from_date`, `to_date`, `origin`, `attempts`, `error`, `failed_at`, `done_at`. A job on the `default` queue drains it; each recount first recomputes the scan results of the pupil's date, then the row. Done rows are purged after 7 days.

| Change | Recount |
|---|---|
| Scan received; scan reviewed | that pupil, that date |
| Manual entry recorded or cancelled; wali kelas mark; emergency mark | that pupil, that date |
| Correction saved, approved, refused, replaced or deleted | that pupil, that date |
| Leave approved, cancelled, shortened or extended | that pupil, every date ≤ today in the old and new ranges |
| Card blocked | that pupil, from the block time to today |
| Gate pattern version, special schedule, today's change | the pupils of the scope (school or grade), dates ≤ today it touches |
| Holiday or event in any calendar layer (incl. "Tidak wajib hadir") | the pupils of the old and new scope, dates ≤ today; rows created or removed |
| Semester dates | all pupils, dates entering or leaving a semester |
| Enrolment written by *Tetapkan*, backdated or cancelled | that pupil, from the effective date |
| Status source change | none: it applies from its date onward |
| Emergency mode on, off or auto-ended | all pupils of that date (missing check-out) |
| New date | row creation |
| NISN corrected | none |

Calendar changes that arrive by approval from a higher layer (D-466, D-561) queue the same recount when they take effect.

## 8. Devices and cards

- **`attendance_stations`:** `public_id`, `school_id`, `name`, `status` ∈ {`active`, `revoked`}, `paired_at`, `paired_by` (the staff member who confirmed), `expires_at` (from the pairing-lifetime setting, D-605), `revoked_at`, `revoked_by`. The number of active stations is capped by a setting.
- **`attendance_station_pairings`:** short-lived code, `expires_at`, `confirmed_by`, `confirmed_at`; the code is stored hashed. Confirming on the staff member's phone creates a scan-only device session tied to the station row; revoking ends it at once.
- **`attendance_station_heartbeats`:** last contact, last sync, unsynced count, clock offset, app version (the pack's `status_stasiun`); one row per station, overwritten.
- **`student_cards`:** `school_id`, `student_id`, `mode` ∈ {`signed_qr`, `nisn`}, `serial` (signed QR: the serial inside the signed token), `issued_at`, `blocked_at`, `blocked_by`, `block_reason`, `replaced_by`. Issuing a new signed card blocks the old one (D-606). A NISN transition card is a row with mode `nisn`, so it can be blocked too. The signing key is a server secret (D-557: secrets stay locked).

## 9. Logs

- **`attendance_logs`** (append-only, no UPDATE or DELETE grant, written in the same transaction): manual entries, corrections and their approval, leave actions, scan reviews, rejected scans, emergency mode, today's changes, station pairing and revoking, card issue and block, attachment openings (DC l.606–620, D-604, D-607). Columns: `school_id`, `actor_user_id` or `station_id`, `action`, `subject_type`, `subject_id`, `student_id` NULL, `changes` jsonb with parent numbers masked.
- **`student_data_logs`** (same rules): pupil data and enrolment changes, custom column changes, photo upload and deletion; bulk actions share a `group_id` (DC l.626).
- Gate patterns, special schedules and other school settings also appear in the school's settings log (D-562).

## 10. Settled in this part

| Open item from RS-78 | Settled by |
|---|---|
| Dated enrolments | Section 3, D-614, D-615 |
| Scan unique key with partitioning | Section 5, D-520, D-615 |
| Grades 7–9 | Grade as a number checked against the Profil Jenjang range from RS-45; per-grade patterns, schedules and holidays key on it (D-521, D-615) |
| Jawa Tengah SMP/MTs calendar data | Stays with RS-93 (reference data, not design) |

Owner answers of the RS-90 interview are in D-601 (wali kelas record, source change), D-602 (special schedule per grade, "Tanpa pelajaran" days), D-604 (waiting corrections) and D-606 (blocked cards scanned offline).

Part b: screens per role and the settings list.
