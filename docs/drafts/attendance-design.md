# Kehadiran harian — design draft

Draft for RS-90. Part a: the data model (sections 1–10). Part b: screens per role (section 11) and the settings list (section 12, D-557).

Sources: the owner's Spensada pack (`docs/sources/spensada/`, kept as received; `reference/` is evidence only and is never copied into code), the mapping `docs/drafts/spensada-mapping.md`, the RS-78 interview (`docs/agent/tasks/RS-78-spensada-attendance.md`) and the RS-90 interview (`docs/agent/tasks/RS-90-attendance-design.md`). Rules: D-600…D-617 and D-029, D-304, D-520, D-521, D-522, D-523. Pack references are shortened: **DC** `01-domain-concepts.md`, **DB** `docs/06-database-design.md`, **BR** business rule IDs in `docs/05-business-rules.md`.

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
- **`attendance_gate_patterns`** (`school_id`, `grade` NULL = all grades, `effective_from`, `created_by`) with **`attendance_gate_pattern_days`** (`pattern_id`, `weekday` 1–7, `is_school_day`, and the pack's seven time fields, DC l.305: check-in opens, `jam masuk`, `toleransi` in minutes, check-in closes, check-out opens, `jam pulang`, check-out closes). The late limit is `jam masuk` + `toleransi` and is not stored. The check-in close is the closing time after which an empty gate day reads as Alpa; the check-out close is the one after which an unmarked wali kelas day reads as Hadir, or stays "Belum diisi" when the school turned `attendance.default_all_present` off (D-601, D-617: the wali kelas has the whole school day to mark). Versioned by `effective_from`: a new version never changes past days unless it starts in the past, and then it recounts. The pack's values are the defaults (§12.1).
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
- **Retention** (D-616): two school years after the school year of the scan by default, `attendance.retention.scan_school_years`, a school setting. A monthly job deletes a school's rows past its own period (RLS-scoped, in batches); a whole partition is dropped once it is past the longest period any school has set. The date window's "oldest retained month" is per school, read from that school's period.
- **Idempotency:** unique (`scanned_on`, `client_uuid`). The date comes from the device's scan time, so a resend lands on the same key and is answered as accepted without a second row (BR-SCN-05). Malformed scans are not stored and are answered with a reason; server-rejected scans go to the attendance log.
- **Unique key per pupil, date and kind:** a partial unique index (`student_id`, `scanned_on`, `kind`) `WHERE result = 'used'`. It includes the partition key, so PostgreSQL enforces it per partition; the build task proves it with a migration test. Every scan is still kept; only one scan of each kind counts per day. A unique index cannot be deferred, so a recount that moves `used` to an earlier scan first sets the old row to `duplicate`, then the new one to `used`, in one transaction.
- **Which scan counts** (BR-SCN-03, BR-SCN-04): per kind, the earliest scan of the day counts; later ones become `duplicate`. Across sources, the day has at most one check-in and one check-out: the earliest of the used scans and active manual entries of that kind.
- **Blocked cards** (D-606): a scan whose card was blocked before `scanned_at` gets `not_used` and `needs_review` ("Perlu diperiksa" for the guru piket); a scan made before the block counts, even when it arrives late from an offline device.
- **Review flags** (BR-SCN-08, 2-minute tolerance): clock ahead, offset changed, outside the rules of that date (not used until accepted), received later than the backdating limit (kept, not used until accepted; the backdating limit never rejects a scan, so late offline and blocked-card scans are still stored). The outside-rules flag is re-evaluated when the date's rules change.
- **`attendance_scan_reviews`** (`scan_id`, `scanned_on`, `decision` ∈ {`accept`, `reject`}, `note` required to reject, `reviewed_by`, `reviewed_at`): one per scan, final (DB §8.3).

### `attendance_manual_entries`

`school_id`, `student_id`, `date`, `kind` ∈ {`check_in`, `check_out`}, `time`, `reason_code`, `note`, `recorded_by`, `cancelled_at`, `cancelled_by`, `cancel_reason`. At most one active entry per pupil, date and kind (partial unique index). A manual check-in only when the pupil has no check-in that day (BR-KOR-03). Entered by the guru piket (D-604, D-610). Not bound to the scan windows.

### `attendance_homeroom_marks` (wali kelas record)

For schools whose status source is the wali kelas record (D-601, D-029): `school_id`, `student_id`, `date`, `class_id`, `status` ∈ the six statuses, `recorded_by`, `recorded_at_device`, `client_uuid` (unique), unique (`student_id`, `date`). Works offline like Di Kelas (D-016). Choosing Izin, Sakit or Dispensasi writes a one-day leave record (source `homeroom`, approved) in the same transaction, so leave keeps one table and one priority (BR-KOR-07). A pupil without a mark at the closing time counts as Hadir while `attendance.default_all_present` is on (default); a school that turns it off keeps the day "Belum diisi" until the wali kelas marks it (D-601, section 12). This replaces the `data-model.md` `attendance_records` row.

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
| `source_mode` | ∈ {`gate`, `homeroom`}: the status source in force on that date. D-601 makes a change apply from a chosen date, so the source setting is a scheduled setting (D-560) whose value history gives the source for each date: `attendance.status_source` (§12.2) |
| `status` | NULL = no data yet; else one of the six. Alpa is stored only from a "Tidak hadir" correction or a wali kelas mark; an empty row reads as Alpa (gate) or, in wali kelas mode, as Hadir or "Belum diisi" per `attendance.default_all_present` once the date is closed (rule 4) |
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
3. Gate mode: the counting check-in (scan, manual or emergency mark; emergency mode exists only in gate mode, D-617) → Hadir up to the late limit, Terlambat after it (minute-inclusive, BR-JAM-04); an emergency mark uses the teacher's status. Wali kelas mode: the wali kelas's mark.
4. Nothing: in gate mode, today with the check-in window open or emergency mode on → "Belum hadir" (shown, not stored). Before the closing time in wali kelas mode → "Belum diisi" (shown, not stored). Otherwise: Alpa in gate mode once check-in closes; in wali kelas mode once check-out closes, Hadir when `attendance.default_all_present` is on, else "Belum diisi" stays (NULL status, `decided_by` = `none`) until the wali kelas marks the day (D-601).

Rows are created for every school day by a once-a-minute job and before any read, so days nobody opens still close (DB §11.4). No rows before the school's attendance start date, so starting mid-year creates no backdated Alpa (DC l.459). Future dates are never processed. Status changes made by a recount are not logged; only the source change is.

**Percentage** (D-603): computed on read from `attendance_days` with the school's formula; default days not "Tanpa keterangan" ÷ school days. Today counts only once closed. A "Belum diisi" day is left out of the divisor and shown as its own recap column (D-601).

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


## 11. Screens per role

Routes are proposals for the build tasks, Indonesian and kebab-case (D-149); every page is in the app shell behind login, and every right is checked on the server, never only by hiding a menu (BR roles, `02` l.142). Pack references: **RP** `docs/02-user-roles-and-permissions.md`, **PR** `docs/09-page-and-route-specification.md`, **UI** `docs/08-ui-ux-design-system.md`. UI rules follow `sigrak-ui` and `sigrak-feedback`: laptop-first for recaps and logs, a complete phone experience for the wali kelas, guru piket and emergency screens (UI l.117: they work on phones over mobile data).

### 11.1 Powers by role (defaults, D-610)

The pack's matrix (RP l.118–123, l.201–251) mapped to SIGRAK roles. Each school can change these rights on Peran sekolah (D-610, D-690, RS-92; `docs/drafts/school-role-powers.md`); the table holds the defaults. An account's rights are the union of its roles (RP l.128).

| Power | Guru piket | Wali kelas | Guru BK | Wakil kepala | Kepala sekolah | Operator |
|---|---|---|---|---|---|---|
| Today's board with names | all classes | own class; other classes totals only | all classes | all classes | all classes | all classes |
| Class list for a date | today, all classes | own class, back to the backdating limit | all classes, backdating limit | all classes, read | all classes, read | all classes |
| Recap, pupil history, export | — | own class (history scope per D-614) | all | all, read | all, read | all |
| Wali kelas record (homeroom source) | — | own class | — | — | — | all classes |
| Manual entry | today, all | own class, backdating limit | all, backdating limit | — | — | all, no limit |
| Correction | today, all | own class, backdating limit | all, backdating limit | — | approves when the setting asks (D-604) | all, no limit |
| Leave: enter, cancel, shorten, extend | all, backdating limit | own class, backdating limit | all, backdating limit; verifies | read | read | all, no limit |
| Leave attachments | if the school adds it (D-607) | yes | yes | if the school adds it | yes | yes |
| Today's schedule change | yes | — | — | — | gets the notice (D-602) | yes |
| Emergency mode on and off | yes | — | — | — | gets the notice | yes |
| Emergency ticking | all classes | own class | — | — | — | all classes |
| Scans to review ("Perlu diperiksa") | today | — | — | — | — | all dates |
| Attendance log | read | own class | read | read | read | read |
| Stations: pair, revoke, status | status only | — | — | — | — | yes |
| Cards: issue, print, block | block only (lost card at the gate) | — | — | — | — | yes |
| Gate pattern, special schedules, attendance settings | — | — | — | — | approves important changes (D-558) | yes |

Guru BK keeps the pack's rights (HA-PRS-03/04/06, HA-IZN-02/03/06, HA-LAP-02…05): manual entry, corrections and leave (enter and verify) for all pupils within the backdating limit, recap, pupil history and the attendance log. Emergency ticking by the wali kelas happens only in gate mode (D-604, D-617).

### 11.2 Shared screens

| Screen | Route | Who | Shows | Actions |
|---|---|---|---|---|
| Today's board | `/kehadiran` | all six (11.1) | Counts per status for today, per grade and class, with the source in force (gate or wali kelas record); names per status where the role may see them; "Kelas Anda" badge on the wali kelas's class first (UI l.293); a strip with today's times and any change or special schedule; emergency bar when on | Open a class, a status list, a pupil; the date picker never goes past today (PR l.665) |
| Class list for a date | `/kehadiran/kelas/{class}?tanggal=` | as 11.1 | Pupils with "Perlu diperiksa" and "Belum hadir" or "Belum diisi" first; per pupil photo (if on, D-613), name, NISN, status chip, check-in and check-out with source ("Scan, Gerbang 1", "Manual", "Darurat"), leave, correction, flags; cards on a phone (UI l.294) | Row actions allowed by role, scope and backdating limit: manual entry, correction, leave, review |
| Pupil history | `/kehadiran/murid/{student}` | wali kelas, Wakil kepala, Kepala sekolah, operator, Guru BK | Calendar month view of statuses, early leave and missing check-out events, percentage (D-603), leave list | Export; wali kelas limited by `attendance.homeroom.history_scope` (D-614) |
| Recap | `/kehadiran/rekap` | as 11.1 | Per day, week, month or semester; per class or grade; status columns, "Belum diisi" column in wali kelas mode when the default is off (D-601), percentage, early warning marks (D-303) | Excel and PDF with Indonesian headings (D-150), RS-98 |
| Leave | `/kehadiran/izin`, `/kehadiran/izin/buat`, `/kehadiran/izin/{leave}` | as 11.1 | List with status chips Menunggu, Disetujui, Ditolak, Dibatalkan (UI l.176), detail with history and attachments (signed link, logged) | Enter, bulk dispensation for several classes (only the classes in the person's scope, PR l.629), cancel, shorten, extend |
| Attendance log | `/kehadiran/riwayat-perubahan` | as 11.1 | Append-only list of section 9 actions, filters by date, actor, pupil, action | Read only |

### 11.3 Guru piket

Home is today's board. The gate duty screens (RP l.333–345):

- **Manual entry** (`/kehadiran/catat`): search a pupil by name or NISN (with photo, to match the face), kind check-in or check-out, time defaulting to now, reason from the school's list (`attendance.manual_entry.reasons`), note. A manual check-in is refused when the pupil already has one that day ("Murid ini sudah tercatat masuk pukul 06.52."). Phone-first.
- **Correction** (`/kehadiran/koreksi/buat`): Hadir, Terlambat or Tidak hadir with a reason; when the school asks for approval the form says "Koreksi ini berlaku setelah disetujui kepala sekolah." and the class list shows "Menunggu persetujuan" on the row (D-604).
- **Today's schedule** (`/kehadiran/jadwal-hari-ini`): the seven times of today for the school or one grade; change needs a reason; once changed the page shows who changed it, why, and "Kembalikan" (PR l.566). Not a school day: information only.
- **Emergency mode** (`/kehadiran/darurat`): turn on with a reason, turn off with a reason; red bar on every attendance page and an "Aktif" badge in the menu while on (UI l.291, PR l.240); not offered on a day that is not a school day (PR l.571). Auto-off at `attendance.emergency.auto_end_time`.
- **Emergency ticking** (`/kehadiran/darurat/kelas/{class}`): class roll with a status per pupil, works offline like Di Kelas (D-016) with a queue count; "Mode darurat tidak aktif." when off (PR l.572).
- **Scans to review** (`/kehadiran/pindaian-perlu-diperiksa`): today's flagged scans with the reason (clock ahead, offset changed, outside the rules, late sync, blocked card); accept, or reject with a note; final.
- **Station status** (read): see 11.7.
- **Block a card**: from the pupil row, with a reason (D-606).

### 11.4 Wali kelas

"Kelas saya" opens the class list for today, or a class picker when the person has several classes (PR l.663). In gate mode the wali kelas reads the gate result and makes entries within the backdating limit. In wali kelas mode (D-601) the class list becomes the record screen:

- **Wali kelas record** (`/kehadiran/kelas/{class}/catat`): one row per pupil with the six statuses as large toggle chips (44 px targets, UI l.210); "Tandai semua Hadir" for the unmarked rows, with undo (`sigrak-feedback`); Izin, Sakit and Dispensasi ask for an optional note and write a one-day leave (section 5). Saves per tap, offline queue like Di Kelas with "Tersimpan di perangkat, belum terkirim (3)". Past dates within the backdating limit.
- **States of an unmarked pupil in wali kelas mode** (D-601):

| Time of the day | `attendance.default_all_present` on (default) | off |
|---|---|---|
| Before check-out close (today) | "Belum diisi" with "Dihitung Hadir pukul 17.00" (the check-out close of that day); today's counts leave the row out | "Belum diisi" |
| After check-out close | Hadir, with "Otomatis" in the source column | "Belum diisi" stays; the class list and the board show the count of open days; left out of the percentage, own recap column |

  Emergency mode is not offered in wali kelas mode: it stands in for failing gate stations (D-604, D-617), and the wali kelas record already works offline. Check-in close plays no part in wali kelas mode: between check-in close and check-out close an unmarked pupil is still "Belum diisi", never Alpa. With the default off, a "Belum diisi" day older than `attendance.backdate_days` can only be filled by the operator; the board and the class list show such days as "Belum diisi, perlu operator" with their count.
- **Reminder** (D-601): one in-app notice `attendance.homeroom.reminder_minutes` before the check-out close while pupils of the class are unmarked: "Masih ada 4 murid di kelas 7A yang belum diisi. Pukul 17.00 mereka dihitung Hadir." (with the default off: "… belum diisi dan tidak dihitung dalam persentase."). Not sent on non-school days, or when every pupil is marked.
- **Pupil data, own class:** parent WhatsApp number (masked in lists, D-608), photo if on (D-613); other data read-only.
- **Recap and history, own class** (11.2); wa.me message lists for parents (RS-99).

### 11.5 Wakil kepala

The pack's Pimpinan view (RP l.122): board, class lists, recap, history, log and leave for all classes, read only. Leave attachments only if the school adds the role (D-607). The school may give more powers through role editing (D-610).

### 11.6 Kepala sekolah

As Wakil kepala, plus:

- **Approvals** (`/kehadiran/persetujuan`): corrections waiting when `attendance.correction.approval` = `principal` (D-604), with the reason, who asked and the day's sources; approve, or refuse with a reason. Empty: "Tidak ada koreksi yang menunggu persetujuan." Important attendance settings arrive in "Pengaturan sekolah › Menunggu persetujuan" (admin-panel §16).
- **Notices:** today's schedule changed, emergency mode on or off, both with who and why (D-602, D-604).

### 11.7 Operator

Everything in 11.1 with no backdating limit (BR-MUN-03), plus the setup screens:

- **Gate times** (`/kehadiran/jam-gerbang`): weekly pattern per grade (all grades by default) with the seven times per weekday and an "effective from" date; the time order of BR-JAM-02 checked on save ("Jam tutup masuk harus setelah batas terlambat."); special schedules (whole school or one grade, date range, substitute school day). Saving a pattern that starts in the past says how many days will be recounted. Changes land in the school settings log (D-562).
- **Stations** (`/kehadiran/stasiun`): list with name, status, last contact, last sync, unsynced count, clock offset, app version, pairing end; highlighted rows for stale contact or an old version; "Pasang stasiun" shows a pairing code that a staff member confirms on their phone (D-605); revoke. Empty: "Belum ada stasiun gerbang. Pasang stasiun pertama dari laptop di gerbang."
- **Cards** (`/kehadiran/kartu`): issue, print in batches per class, block, reissue; card mode per `attendance.card.mode` (D-606).
- **Pupils** (RS-91): import, leaving with date, "Salah input", custom columns.
- **Settings:** the "Kehadiran" group in Pengaturan sekolah (section 12).

### 11.8 Gate station

A paired laptop (D-605) running the kiosk at `/gerbang`, desktop only, full-screen landscape, designed for 1366×768 (UI l.325). Pairing at `/gerbang/pasang`: shows a code and waits for a staff phone to confirm.

- **Layout** (UI l.323–335): top bar with clock and connection; camera column with today's windows; result block; bottom bar with sync counts and the staff menu.
- **Result block:** four results (UI l.341–369): recorded check-in or check-out (name, class, photo if on, time; Terlambat shown), already recorded ("Sudah tercatat masuk pukul 06.52"), not used (outside the windows, blocked card: "Kartu ini sudah diblokir. Lapor ke guru piket."), unknown card. Sound and colour never carry meaning alone.
- **Not ready** (UI l.380–387): no data loaded and offline, weekly times incomplete, pairing ended or revoked ("Stasiun ini perlu dipasang ulang."), kiosk open in another tab, scans of another station waiting.
- **Warnings** (UI l.389–401): data older than 72 hours, clock changed or not checked today, storage not persistent or nearly full, camera unavailable, sound off, new version ready, unsupported version.
- **Between windows:** "Pindai pulang dibuka pukul 12.00." (UI l.371). Unsynced counter orange when offline.
- **Staff menu:** sign out and wipe local data need the station PIN (`attendance.station.menu_pin`); five wrong tries lock the menu for 5 minutes.

### 11.9 States on every attendance screen

| State | Shown as |
|---|---|
| Loading | Skeleton rows; auto-refresh every `attendance.dashboard.refresh_seconds` shows "Diperbarui 07.32", or "Gagal memperbarui" with retry (UI l.277) |
| Empty | One sentence and the next action (UI l.276), e.g. "Belum ada murid di kelas ini. Tambahkan murid dari Data murid." |
| Not a school day | "Hari ini bukan hari sekolah (Libur semester)." with the calendar item; entries off |
| Before the attendance start date | "Kehadiran dicatat mulai 5 Januari 2027." |
| Today not closed | Chip "Belum final" on today's statuses (UI l.315) |
| Emergency mode | Red bar on every attendance page; no Alpa while on |
| Waiting approval | "Menunggu persetujuan" chip on the row; no effect on the status (D-604) |
| Outside the backdating limit | Actions hidden; a direct request answers 403 with "Tanggal ini sudah di luar batas perubahan (7 hari)." |
| Offline (record, ticking, kiosk) | Queue count and "Tersimpan di perangkat, belum terkirim"; sent when online |
| Edit conflict | "Data ini baru diubah oleh orang lain. Muat ulang untuk melihat perubahan terbaru." |
| Feature off for the school | The menu item is absent; a direct link shows the feature-off page (RS-74) |

## 12. Settings (D-557)

Every attendance value is a registry entry (D-557). The pack's values are the defaults (D-602); the pack's fixed values become settings too, at global level only where they are safeguards or device timing (D-617). Columns as in `docs/drafts/settings-inventory.md` ("Source" is its "Now" column: nothing is built); `features.` is the prefix of feature switches, as in that inventory and the registry code (`app/configuration/registry/business.ts`); `configuration-model.md` §6 still writes `feature.<key>` and is aligned by RS-74. `settings-inventory.md` lists no attendance rows of its own and points here; `templates.message.parent.<kind>` stays in the inventory, with the attendance message kinds of `attendance.wa.list_kinds` added to its note.

### 12.1 Structured school data, not registry values

The weekly gate pattern, special schedules and today's change are versioned school data in their own tables (section 4), edited on the gate times screen, logged in the school settings log (D-562). The registry holds only the pattern a new school starts with, `attendance.gate_pattern.default`, the pack's example week (BR l.144–150), Sunday off:

| Field | Mon | Tue–Thu | Fri | Sat |
|---|---|---|---|---|
| Check-in opens | 06.00 | 06.00 | 06.00 | 06.00 |
| Jam masuk | 06.45 | 07.00 | 07.00 | 07.00 |
| Toleransi (minutes) | 0 | 0 | 0 | 0 |
| Check-in closes | 08.00 | 08.00 | 08.00 | 08.00 |
| Check-out opens | 12.00 | 12.00 | 10.00 | 11.00 |
| Jam pulang | 13.00 | 13.00 | 11.00 | 12.00 |
| Check-out closes | 17.00 | 17.00 | 15.00 | 16.00 |

A five-day school (`calendar.default_school_days_per_week` = 5) starts with Saturday off.

### 12.2 Registry entries

| Key | Source | Type | Default | Levels | Lock | Who | Approval | Note | Task |
|---|---|---|---|---|---|---|---|---|---|
| `attendance.status_source` | D-601 | enum(gate, homeroom) | `gate` when `features.attendance_qr` is on, else `homeroom` | school | no | operator | principal | Scheduled setting (D-560): applies from a chosen date; its value history gives `attendance_days.source_mode` | RS-94 |
| `attendance.start_date` | DC l.459 | date | the day `features.attendance_daily` is switched on | school | no | operator | principal | No rows before it | RS-94 |
| `attendance.default_all_present` | D-601, D-029 | boolean | true | global, school | no | `settings.manage`; operator | Pemilik; principal | Off: unmarked days stay "Belum diisi", out of the percentage | RS-94 |
| `attendance.homeroom.reminder_minutes` | D-601 | duration_minutes | 60 | global, school | no | `settings.manage`; operator | Pemilik; — | 0 = no reminder | RS-96 |
| `attendance.gate_pattern.default` | BR l.144–150, D-602 | object(weekday → seven times) | 12.1 | global | no | `settings.manage` | Pemilik | Seed for a new school's pattern | RS-93 |
| `attendance.backdate_days` | BR-MUN-01, D-602 | duration_days | 7 | global, school | no | `settings.manage`; operator | Pemilik; principal | Calendar days before today; wali kelas and guru piket leave | RS-96 |
| `attendance.backdate_days_guru_piket` | BR-MUN-02 | count | 0 | global, school | no | `settings.manage`; operator | Pemilik; principal | 0 = today only, for manual entry and corrections | RS-96 |
| `attendance.clock_tolerance_seconds` | BR-SCN-08 | duration_seconds | 120 | global | yes | `settings.manage` | Pemilik | Review flag threshold; fixed in the pack | RS-95 |
| `attendance.manual_entry.reasons` | BR-KOR-04 | list(text) | lupa kartu, kartu rusak, QR tidak terbaca, stasiun terganggu, tiba setelah sesi masuk ditutup, pulang karena sakit, pulang dengan izin, darurat, lainnya | global, school | no | `settings.manage`; operator | Pemilik; — | "Lainnya" always kept and needs a note | RS-96 |
| `attendance.correction.approval` | D-604 | enum(reason_only, principal) | `reason_only` | global, school | no | `settings.manage`; operator | Pemilik; principal | | RS-96 |
| `attendance.emergency.auto_end_time` | BR-DRT-05 | time_of_day | 23:59 | global | yes | `settings.manage` | Pemilik | | RS-96 |
| `attendance.percentage_formula` | D-603 | enum(not_unexplained, present_and_late) | `not_unexplained` | global, school | no | `settings.manage`; operator | Pemilik; principal | Days not "Tanpa keterangan" ÷ school days, or Hadir + Terlambat ÷ school days | RS-98 |
| `attendance.homeroom.history_scope` | D-614 | enum(own_class_period, full) | `own_class_period` | global, school | no | `settings.manage`; principal | Pemilik; — | Personal data scope | RS-98 |
| `attendance.leave.attachment_readers` | D-607 | list(role) | wali_kelas, operator, kepala_sekolah, guru_bk | global, school | no | `settings.manage`; principal | Pemilik; — | School may add guru_piket, wakil_kepala; every opening logged | RS-97 |
| `attendance.leave.attachment_required` | BR-IZN-12 | boolean | false | global, school | no | `settings.manage`; operator | Pemilik; — | | RS-97 |
| `attendance.leave.attachments_max` | BR-IZN-12 | positive_count | 3 | global | no | `settings.manage` | Pemilik | Per leave or group | RS-97 |
| `uploads.max_mb.leave_attachment` | `12` l.38 | size_mb | 10 | global | yes | `settings.manage` | Pemilik | JPG, PNG, WebP, PDF (type list stays in code) | RS-97 |
| `attendance.card.mode` | D-606 | enum(signed_qr, nisn) | `signed_qr` | global, school | no | `settings.manage`; operator | Pemilik; principal | `nisn` for a transition; scheduled (D-560) | RS-95 |
| `attendance.station.pairing_days` | D-605, `07` l.42 | duration_days | 90 | global, school | no | `settings.manage`; operator | Pemilik; principal | Days from last contact; exception to D-570 | RS-95 |
| `attendance.station.max_active` | D-605 | positive_count | 10 | global, school | yes | `settings.manage`; `settings.manage` | Pemilik; Pemilik | Proposed default (pack has no cap); Tim SIGRAK sets the school value, the school does not | RS-95 |
| `attendance.station.menu_pin` | DB l.333 | `secret` (6 digits) | not set | school | no | operator | — | Stored hashed, never shown again (sigrak-web); bar "PIN petugas belum diatur" on the stations screen until set | RS-95 |
| `attendance.station.menu_pin_lock` | `12` l.190 | object(failures: positive_count, block: duration_minutes) | 5 / 5 | global | yes | ownerOnly | — | Security safeguard | RS-95 |
| `attendance.station.sync_seconds` | `04` l.2366 | duration_seconds | 5 | global | no | `settings.manage` | Pemilik | Batch send interval | RS-95 |
| `attendance.station.sync_batch_max` | `04` l.2367 | positive_count | 100 | global | no | `settings.manage` | Pemilik | Scans per batch | RS-95 |
| `attendance.station.heartbeat_seconds` | `07` l.625 | duration_seconds | 60 | global | no | `settings.manage` | Pemilik | | RS-95 |
| `attendance.station.days_ahead` | `07` l.65 | duration_days | 14 | global | no | `settings.manage` | Pemilik | Rules and pupil list cached on the station | RS-95 |
| `attendance.station.stale_data_hours` | UI l.389 | duration_hours | 72 | global | no | `settings.manage` | Pemilik | Warning strip | RS-95 |
| `attendance.dashboard.refresh_seconds` | `07` l.44 | duration_seconds | 30 | global | no | `settings.manage` | Pemilik | | RS-98 |
| `students.custom_columns.max` | D-614 | count | 5 | global, school | yes | `settings.manage`; `settings.manage` | Pemilik; Pemilik | Tim SIGRAK sets it per school, not the school | RS-91 |
| `attendance.retention.scan_school_years` | D-616 | positive_count | 2 | global, school | no | `settings.manage`; operator | Pemilik; principal | Whole monthly partitions removed after it | RS-94 |
| `attendance.wa.list_kinds` | D-608, DB l.1026 | list(enum(check_in, check_out, late, absent, no_check_out, leave, left_early)) | late, absent, no_check_out | global, school | no | `settings.manage`; operator | Pemilik; — | Which wa.me lists the board offers | RS-99 |
| `attendance.warning.monthly_min_percent` | D-303 | percent | 90 | global, school | no | `settings.manage`; operator | Pemilik; — | Existing row; task moves from P5-07 | RS-98 |
| `attendance.warning.consecutive_days` | D-303 | positive_count | 3 | global, school | no | `settings.manage`; operator | Pemilik; — | Existing row; task moves from P5-07 | RS-98 |
| `terms.attendance.status.<status>` | D-563, D-601 | text | Hadir, Terlambat, Izin, Sakit, Dispensasi, Tanpa keterangan | global, school | yes | `texts.manage`; operator | Pemilik; principal | EYD check on save | RS-75, RS-94 |

Later (RS-100): `attendance.wa.delay_minutes` (60 after check-in close, DB l.329) and `attendance.wa.safety_percent` (50, DB l.330) come with the gateway.

### 12.3 Feature switches

| Key | Source | Type | Default | Levels | Lock | Who | Approval | Note | Task |
|---|---|---|---|---|---|---|---|---|---|
| `features.attendance_daily` | D-600, D-559 | boolean | on | global, region, school | no | `features.manage`; `features.manage`; operator | Pemilik; Pemilik; principal | Kehadiran harian itself (gate or wali kelas record) | RS-74, RS-94 |
| `features.attendance_qr` | existing row, D-029, D-600 | boolean | on for SMP/MTs, off for SD/MI | global, region, school | no | `features.manage`; `features.manage`; operator | Pemilik; Pemilik; principal | Gate stations and cards | RS-74, RS-95 |
| `features.attendance_face` | existing row, D-523 | boolean | off | global, school | yes | ownerOnly; principal | —; — | R16: biometric data (UU PDP) | RS-95 |
| `features.student_photos` | D-613 | boolean | off | global, school | no | `features.manage`; principal | Pemilik; — | Stored in Indonesia, never used for face matching | RS-91 |
| `features.student_custom_columns` | D-614 | boolean | on | global, school | no | `features.manage`; `features.manage` | Pemilik; Pemilik | Tim SIGRAK sets the school value | RS-91 |
| `features.attendance_wa_gateway` | D-608 | boolean | off | global, school | no | `features.manage`; principal | Pemilik; — | Only to parents who agreed | RS-100 |
| `features.attendance_public_page` | D-609 | boolean | off | global, school | no | `features.manage`; principal | Pemilik; — | School totals only | RS-100 |

### 12.4 Stays in code

Time zone WIB (BR-JAM-12, D-165), the six statuses and their priority (D-601), the time-order check (BR-JAM-02), first scan of a kind counts (BR-SCN-03), the scan date window (section 5), the attachment file types, and the recount rules (section 7): these are rules, not values.

Staff accounts, sessions and passwords (D-611, D-612) are RS-92's rows in the inventory's "Accounts" and "Sessions" sections, not attendance settings.
