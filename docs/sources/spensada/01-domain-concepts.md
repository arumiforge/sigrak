# 01 — Domain concepts and business rules

What this file covers: the stack-neutral domain model of Spensada — vocabulary, actors and permissions, entities and invariants, every business rule (calendar, time, scan, daily status, manual attendance, leave, backdating, emergency mode, WhatsApp, recap), the recalculation concept, and audit logging.
Where details live: rules in `docs/05` (BR-*), roles and permissions in `docs/02` (HA-*), data concepts in `docs/06` (DB-*, §-numbers), mechanisms in `docs/07` (ARS-*), feature behavior in `docs/04` (FS-*). This file cites those IDs; read the source for exact wording and edge cases.

**Status labels** (from `docs/00` "Label status"): CONFIRMED = fact from the school or repo; DECISION = agreed by the owner; RECOMMENDATION (REC) = analyst proposal used as the working direction until confirmed; ASSUMPTION; OPEN QUESTION (`OQ-xx`). Below, "DEC" = DECISION and "REC" = RECOMMENDATION. A rule marked "DEC/REC" has a decided core and recommended details; see the source.

**Releases:** R1 = attendance core; R2 = WhatsApp notifications and exports; R3 = timetable, announcements, public page, card printing (`docs/00` §6.1).

---

## 1. Glossary

Screen labels are what users see; code/doc terms may differ (e.g. `rombel` in data, "Kelas" on screen). Source: `docs/00` §9 unless noted.

| Term (Indonesian) | English meaning | Screen label |
|---|---|---|
| Tahun ajaran | School year, usually July–June, e.g. `2026/2027`; exactly one is active (`docs/06` §6.2). | Tahun ajaran |
| Semester (ganjil / genap) | Half of a school year with its own date range. Dates outside every semester are never school days (BR-KAL-05). | "Semester ganjil 2026/2027" |
| Tingkat | Grade level: 7, 8 or 9 (`docs/06` §6.4). | Tingkat |
| Rombel (rombongan belajar) | Class/homeroom group in one school year, e.g. 7A. | **Kelas** |
| Penempatan | Placement: student S is in rombel R from date A to date B. Determines a student's class on any date (BR-REK-05). | Penempatan kelas |
| Masa aktif | Active period of a student (start date, optional last active date). A student can have several periods (BR-KAL-06). | — (student shows "aktif" / "akan aktif") |
| NISN | National student number, exactly 10 digits, stored as text (may start with 0). Content of the card QR and the student login name. Not secret. | NISN |
| NIS | School-internal student number; informational only. | NIS |
| Kartu OSIS | Existing printed student card; QR holds the plain NISN. | — |
| Wali kelas | Homeroom teacher of one rombel in the active school year (role derived from that assignment). | Wali kelas |
| Guru piket | Duty teacher: handles daily attendance and supervises scan stations. Fixed role, not tied to a duty roster. | Guru piket |
| Guru BK | Guidance & counselling teacher; follows up attendance of all students. | Guru BK |
| Pimpinan | Principal and vice-principals; read-only view of everything. | Pimpinan |
| Admin | Operator / school administration office (TU); all panel rights. | Admin |
| Staf | Base role of every staff account; sees only per-class numbers. | Staf |
| Petugas | Person supervising a scan station (guru piket or security/TU staff). Does not log in to the kiosk. | — |
| Stasiun scan / kiosk | Scan station (laptop + webcam, optional USB QR scanner) running the offline-first kiosk page. | Stasiun |
| Akun stasiun | Station account: one per laptop, minimal rights (load kiosk data, record scans, sync). | Akun stasiun |
| PIN petugas | One 6-digit PIN for all stations, set by admin; protects kiosk logout and local-data wipe (`docs/12` SEC-21). | — |
| Sinkron | Sending recorded scans from a station to the server; automatic plus a manual button. | — |
| Selisih jam | Offset of the laptop clock from the server clock; scan time = laptop time + offset (BR-SCN-07). | — |
| Aturan jam | Time rule: seven time fields for one school day (§4.2 below). | — |
| Pola mingguan | Weekly pattern: which weekdays are school days and their time rule. Versioned by start date. | Pola mingguan |
| Jadwal khusus | Special schedule: a full time rule for a date or date range (e.g. Ramadan); overrides the weekly pattern. | Jadwal khusus |
| Jadwal hari ini | Today's schedule: today-only time-rule override by admin or guru piket, with reason; overrides jadwal khusus and pola mingguan (BR-JAM-10). | Jadwal hari ini |
| Libur | Holiday for all students, given grade(s), or given rombel(s). | Libur |
| Hari sekolah | School day, determined **per student** (BR-KAL-05). | — |
| Sesi masuk / sesi pulang | Arrival / departure session = the arrival / departure scan window. Closes automatically. Not the same as a login session. | — |
| Jendela scan (jendela masuk / pulang) | Time window in which the kiosk accepts arrival / departure scans. | — |
| Batas terlambat | Late threshold = jam masuk + toleransi. Arrival up to and including that minute is Hadir; after it, Terlambat. | — |
| Presensi masuk / pulang | The arrival / departure record of a student on a date; from a scan or manual entry; earliest wins. | Masuk / Pulang |
| Scan ganda | Duplicate scan: second or later scan of the same type on the same date. Stored, not used. | — |
| Scan bertanda | Flagged scan: marked by the server for review (clock anomaly, outside rules, late sync). | Scan bertanda |
| Presensi manual | Manual attendance entry by staff (forgot card, late arrival, etc.), with mandatory reason. Cancelled, never deleted. | Presensi manual |
| Presensi per rombel | Bulk manual arrival for one class, only during emergency mode (BR-DRT-04). | Presensi per kelas |
| Koreksi status | Status correction: staff sets a student's attendance on a date to Hadir, Terlambat or Tidak hadir, with reason. | Koreksi |
| Izin / Sakit / Dispensasi | Permission (excused) / Sick / Dispensation (official school duty, e.g. competition). One record type with three kinds. | Izin, Sakit, Dispensasi |
| Pengajuan | Leave request submitted by a student (Izin or Sakit only), pending verification. | Pengajuan |
| Kelompok dispensasi | Group of dispensation records created by one bulk entry. | — |
| Batas mundur | Backdating limit: today plus N previous calendar days (default 7) in which non-admin staff may change data. | Batas mundur |
| Mode darurat | Emergency mode for one day when all scan stations are unusable. | Mode darurat |
| Status harian | Daily status: Hadir (present), Terlambat (late), Izin (excused), Sakit (sick), Dispensasi (official duty), Alpa (absent without reason). | Same words |
| Belum hadir | "Not yet present": temporary state on the current day before the arrival session closes or while emergency mode is active. Not a final status. | Belum hadir |
| Tidak hadir | Value of a koreksi meaning absent; produces status Alpa. | Tidak hadir |
| Kejadian pulang | Departure events: **pulang lebih awal** (left before official end time) and **tidak scan pulang** (present but no departure record after the departure session closed). Never change the status. | Pulang lebih awal, Tidak scan pulang |
| Penanda | Informational flag in staff name lists: (a) Izin/Sakit/Dispensasi but has an arrival record; (b) departure without arrival and no correction (BR-STS-07). | Column "**Perlu diperiksa**"; texts "Izin, tetapi tercatat masuk", "Pulang tanpa presensi masuk" (`docs/08` §4) |
| Salinan status harian | Stored daily-status copy, always rebuildable from sources (`docs/06` §11). | — |
| Antrean hitung ulang | Recalculation queue entry written with every source change (`docs/06` §11.5). | — |
| Log perubahan presensi | Attendance change log: who, when, old, new, reason. | Log perubahan presensi |
| Log aktivitas | Activity log: accounts, security, settings, imports, attachment access, server-rejected scans. Admin only. | Log aktivitas |
| Log data siswa | Student data log: WA number, photo, active period, placement, other student data. | Log data siswa |
| Atribut tambahan | Admin-defined extra student attribute (e.g. religion); never used by attendance logic. | Atribut tambahan |
| Rekap | Attendance summary per class or per student for a date range. | Rekap |
| Rekap agregat | Per-class numbers without any individual data; the only attendance data on the public page (R3). | — |
| Ambang pengaman | Safety threshold (default 50%) of students recorded present below which "tidak hadir" WA messages are held (R2, BR-WA-03). | — |
| Outbox WA | Queue of WhatsApp messages to send (R2). | — |
| Orang tua/wali | Parent/guardian; **not** a system user, only a WhatsApp recipient (`docs/00` §4). | — |

---

## 2. Actors, accounts, roles and data scope

### 2.1 Actors (`docs/00` §4)

| Actor | Role in the system | Status |
|---|---|---|
| Admin | Operator/TU: accounts, master data, time rules, calendar, school identity, notification settings. | CONFIRMED |
| Staff (all teachers and staff) | Each has a staff account; rights follow roles (Staf, Wali kelas, Guru piket, Guru BK, Pimpinan). | DEC |
| Student (siswa) | Sees own history, submits leave requests; R3: timetable, announcements. Mobile-first. | CONFIRMED |
| Public | No login; R3 public page with announcements, school info, aggregate numbers only. | DEC |
| Station account | Laptop at the main gate; safe if left open. | DEC |
| Parent/guardian | Not a user; receives WhatsApp (R2). WA number stored per student. | DEC |

### 2.2 Account types (`docs/02` §2)

| Account type | Login identity | Created by | Initial password | Forgotten password |
|---|---|---|---|---|
| Staff (incl. admin) | Username from admin; must not be digits only, so it never collides with a NISN (rule 4, REC) | Admin; first admin via an install-time command (`docs/07` ARS-49) | Random, shown once | Reset by admin |
| Student | NISN | Automatically when a student is added/imported | Random, generated when the class slip is printed | Reset by admin or wali kelas (own class) |
| Station | Username from admin | Admin | Set by admin when installing the laptop | Admin changes credentials |

Account rules (`docs/02` §2): staff and student accounts must change the initial or reset password before anything else (DEC); a student account follows the student's status (deactivated student → account inactive, data kept) (DEC); a student account has only role Siswa and a station account only role Stasiun (REC); deactivate, never delete, accounts that appear in logs (REC); passwords only stored hashed, so initial passwords can be shown only at creation (REC). Self-service reset by email/WA does not exist (DEC).

### 2.3 Roles (`docs/02` §3–§4)

Roles are **fixed in code**, not configurable in the UI; admin only assigns roles; a staff account may hold several roles; effective rights = union of all roles and their scopes (DEC).

| Role | How obtained | Summary |
|---|---|---|
| Admin | Assigned by admin | Everything in the panel. Does **not** open the kiosk (DEC). |
| Staf | Automatic for every staff account | Today's dashboard as per-class numbers; change password. |
| Wali kelas | Derived: holder is wali kelas of a rombel in the active school year (REC); one rombel has one wali kelas; changes take effect immediately | Attendance, leave, parent WA number, photo, password reset for own class. |
| Guru piket | Assigned | Manual attendance and correction **today only** for all students; leave input/verification for all within batas mundur; change today's schedule; emergency mode. |
| Guru BK | Assigned | View all students; manual attendance, correction, leave input/verification for all within batas mundur. |
| Pimpinan | Assigned | Read-only: dashboard, recaps, history, all leave attachments. |
| Siswa | Automatic | Own history and leave requests. Portal only. |
| Stasiun | Automatic for station accounts | Kiosk only: load data, record scans, sync. |

Other role rules: area separation — station accounts only open the kiosk, student accounts only the portal, staff accounts never the kiosk (DEC/REC); rights and scope are checked on the server for every request, hiding menus is not enough (REC, NFR-07); the system refuses any action that would leave no active admin (REC).

### 2.4 Data scope (`docs/02` §5, `docs/04` §4.1)

| Scope | Meaning |
|---|---|
| Semua | All students, all dates. |
| Rombel | Students of the rombel(s) the user is wali kelas of in the active school year, all dates (incl. earlier years' history, REC). For per-student data, membership is by **today's** placement, so a moved student follows the new wali kelas for all dates; for class lists and class recaps, by placement **on the date shown** (`docs/04` §4.1 items 4–5). |
| Hari ini | All students, current WIB date only. For HA-PRS-07/08: today's schedule / emergency mode. |
| Sendiri | Own data only (student). |
| Rombelnya | Student: data of their own class (e.g. timetable, R3). |
| Angka | Per-class counts only, no names, NISN, photos or individual data. |
| Ya | Right without student-data scope (e.g. time-rule settings). |

For manual attendance, correction, and leave input/verification/decision changes, scopes Semua and Rombel are further limited by batas mundur; admin is never limited (DEC, BR-MUN-01–03). Out-of-scope requests get a generic refusal that does not reveal whether the data exists (`docs/04` §4.1 item 3).

### 2.5 Permission matrix (compact) — `docs/02` §6

Cell codes: A = Semua, K = Rombel (own class), H = Hari ini, S = Sendiri, N = Angka, Y = Ya, — = no right. Columns: Adm(in), Stf (base Staf), Wk (wali kelas), Gp (guru piket), Bk (guru BK), Pim(pinan), Sis(wa), Sta(siun).

| ID | Right | Adm | Stf | Wk | Gp | Bk | Pim | Sis | Sta | Status |
|---|---|---|---|---|---|---|---|---|---|---|
| HA-AKN-01 | Login/logout, change own password | Y | Y | Y | Y | Y | Y | Y | login only | DEC |
| HA-AKN-02 | Manage staff accounts (create, edit, deactivate, reset, unlock, roles) | Y | — | — | — | — | — | — | — | DEC |
| HA-AKN-03 | Manage station accounts and kiosk PIN | Y | — | — | — | — | — | — | — | DEC |
| HA-AKN-04 | Reset/unlock student password | A | — | K | — | — | — | — | — | DEC |
| HA-AKN-05 | Print student account slips | A | — | K | — | — | — | — | — | DEC |
| HA-AKN-06 | View student account status | A | — | K | — | — | — | — | — | REC |
| HA-AKN-07 | System check (server checks, last scheduled-job run, recalculation queue) | Y | — | — | — | — | — | — | — | DEC |
| HA-AKN-08 | Activity log | Y | — | — | — | — | — | — | — | DEC |
| HA-MD-01..04 | School years/semesters; rombel + wali kelas; add/edit/deactivate/place students; import | Y | — | — | — | — | — | — | — | DEC |
| HA-MD-05 | View student profile | A | — | K | A | A | A | S | — | REC |
| HA-MD-06, 07 | Edit parent WA number; upload single photo | A | — | K | — | — | — | — | — | DEC |
| HA-MD-08, 09, 11 | Bulk photos; school identity; extra-attribute definitions | Y | — | — | — | — | — | — | — | REC/DEC |
| HA-MD-10 | Student data log | A | — | K | — | A | A | — | — | REC |
| HA-KIO-01 | Open kiosk, load data, scan, sync, kiosk logout | — | — | — | — | — | — | — | Y | DEC |
| HA-KIO-02 | Station status | Y | — | — | Y | — | — | — | — | DEC |
| HA-KIO-03 | Review flagged scans | A | — | — | H | — | — | — | — | REC |
| HA-PRS-01, 02 | Time rules (weekly pattern, special schedules); calendar/holidays | Y | — | — | — | — | — | — | — | DEC |
| HA-PRS-03 | Manual attendance (per class only in emergency) + cancel | A | — | K | H | A | — | — | — | DEC |
| HA-PRS-04 | Status correction + delete | A | — | K | H | A | — | — | — | DEC |
| HA-PRS-05 | Close sessions manually | DEPRECATED (sessions close automatically, BR-JAM-07) | | | | | | | | |
| HA-PRS-06 | Attendance change log | A | — | K | H | A | A | — | — | REC |
| HA-PRS-07, 08 | Change today's schedule; activate/end emergency mode | H | — | — | H | — | — | — | — | DEC |
| HA-PRS-09 | Set batas mundur | Y | — | — | — | — | — | — | — | DEC |
| HA-IZN-01 | Submit Izin/Sakit (not Dispensasi), see status, cancel while pending | — | — | — | — | — | — | S | — | CONF/REC |
| HA-IZN-02 | Staff input of Izin/Sakit/Dispensasi (auto-approved; bulk dispensation) | A | — | K | A | A | — | — | — | DEC |
| HA-IZN-03 | Verify student requests | A | — | K | A | A | — | — | — | DEC |
| HA-IZN-04 | View leave list | A | — | K | A | A | A | S | — | REC |
| HA-IZN-05 | Open attachments | A | — | K | A | A | A | S | — | DEC (Pim) / REC |
| HA-IZN-06 | Change decision (cancel, shorten, reject→approve; whole dispensation group if all in scope) | A | — | K | A | A | — | — | — | DEC |
| HA-LAP-01 | Today's dashboard: per-class numbers | Y | Y | Y | Y | Y | Y | — | — | DEC |
| HA-LAP-02 | Today's dashboard: names per status + penanda ("Kelas saya" for wali kelas) | A | — | K | A | A | A | — | — | DEC/REC |
| HA-LAP-03 | Class recap for a range; class list for other dates | A | — | K | — | A | A | — | — | REC |
| HA-LAP-04 | Per-student history (student sees correction reasons and verification notes, no staff names) | A | — | K | — | A | A | S | — | DEC/REC |
| HA-LAP-05 (R2) | Export XLSX/CSV/PDF (also needs the on-screen right) | A | — | K | — | A | A | — | — | REC |
| HA-LAP-06 (R2) | Attendance flyer (numbers only) | Y | — | K | — | — | Y | — | — | REC |
| HA-WA-01, 02 (R2) | WA settings; outbox + resend | Y | — | — | — | — | — | — | — | DEC/REC |
| HA-WA-03 (R2) | Release or cancel held "tidak hadir" messages | Y | — | — | H | — | — | — | — | DEC |
| HA-INF-01..04, HA-KRT-01 (R3) | Timetable, announcements, card printing | see `docs/02` §6.8–6.9 | | | | | | | | |

Note: wali kelas uses its class-level rights only for its own class; for other classes it sees numbers only (DEC, `docs/02` §1).

### 2.6 Account lifecycle (`docs/02` §7)

**Staff:** admin creates (name, username, roles) → random initial password shown once → forced change at first login → admin resets if forgotten (new forced change) → on leaving, admin deactivates or removes roles.

**Student account status** (`docs/02` §7.2):

| Status | Meaning |
|---|---|
| Belum aktif (not yet active) | Account exists but the student has not changed the initial password, including accounts with no usable password yet. |
| Aktif | Student logged in and changed the password. |
| Nonaktif | Student is inactive; cannot log in. |

Slip mechanism (DEC): accounts are created without a usable password; when admin or wali kelas prints the **slip akun** for a class, the system generates a new random password for every *belum aktif* account in that class and shows a print-ready slip (name, NISN, class, initial password, app address, short instructions) — visible only then. Re-printing generates new passwords (old slips void) and never touches active accounts; a warning precedes it. Individual reset gives a one-student slip and forces a new change. Slip passwords avoid look-alike characters (`docs/02` §7.2, `docs/12` SEC-05).

**Station** (`docs/02` §7.3): admin creates the account (e.g. "Gerbang 1"), logs in once on the dedicated kiosk browser profile; login lasts 90 days since last contact (DEC); only one active login per station account — logging in on another laptop logs out the previous one (DEC, SEC-19). Before revoking, admin checks the station has no unsynced scans; after revoking, local kiosk data is wiped; a lost laptop is deactivated at once and its unsynced scans are lost.

### 2.7 Scan station operator (`docs/02` §9)

All stations are at the main gate and serve both arrival and departure (DEC; number of laptops is OQ-08). Operators are guru piket and security/TU staff (DEC); they do not log in — the kiosk runs on the station account, so it does not record who was on duty (REC). The operator compares the on-screen photo with the student's face (the accepted safeguard against fake or lent cards, BR-SCN-09). Risky kiosk actions (station logout, local data wipe) need the shared PIN (DEC). Task split (REC): both run the laptop, supervise the queue and press sync/reload; only guru piket enters manual attendance, handles suspected card misuse, checks station status, changes today's schedule and activates emergency mode — security staff refer students to the guru piket.

---

## 3. Entity model (concepts)

Names are the doc-defined Indonesian names (`docs/06`), kept so the reader can follow references. Internal ids are numeric; NISN is a unique attribute, never the key, so a NISN correction does not break links (DB-03, R-12).

```mermaid
erDiagram
    tahun_ajaran ||--|{ semester : has
    tahun_ajaran ||--o{ rombel : has
    akun |o--o{ rombel : "wali kelas of"
    siswa ||--o| akun : "student account"
    siswa ||--|{ masa_aktif : "active periods"
    siswa ||--o{ penempatan : "placed"
    rombel ||--o{ penempatan : holds
    pola_mingguan ||--|{ pola_mingguan_hari : "7 weekdays"
    libur ||--o{ libur_cakupan : "grade/class scope"
    akun ||--o| status_stasiun : "station state"
    akun ||--o{ scan : "recorded by station"
    siswa |o--o{ scan : "matched by NISN"
    scan ||--o| scan_tinjauan : reviewed
    siswa ||--o{ presensi_manual : has
    siswa ||--o{ koreksi_status : has
    siswa ||--o{ izin : has
    izin_kelompok |o--o{ izin : groups
    izin ||--|{ izin_riwayat : "decision history"
    izin |o--o{ lampiran : attaches
    izin_kelompok |o--o{ lampiran : "shared attachments"
    siswa ||--o{ status_harian : "one per school day"
    rombel ||--o{ status_harian : "class on that date"
```

### 3.1 Entities

| Entity | Concept | Key attributes | Invariants | Source |
|---|---|---|---|---|
| `akun` | One account model for staff, student, station | type, username, name, status, must-change-password flag, current station login id | Username unique; student username = NISN (follows NISN corrections); staff/station username not digits-only; `belum_aktif` only for students | `docs/06` §5.1 |
| `akun_role` | Assigned roles: `admin`, `guru_piket`, `guru_bk`, `pimpinan` | account, role, granted by | Unique (account, role); Staf/Siswa/Stasiun come from account type, Wali kelas from rombel assignment | §5.2 |
| `pengaturan` | Admin-set key/values and system state | school name/address/logo, batas mundur (7), privacy text, kiosk PIN hash, WA delay (60) and threshold (50, R2), `status_mulai`, `status_dibangun_sampai` | — | §6.1 |
| `tahun_ajaran` | School year | name (unique), start, end, active | Ranges never overlap; exactly one active | §6.2 |
| `semester` | Two per year (`ganjil`, `genap`) | dates | Inside the year, no overlap | §6.3 |
| `rombel` | Class in a school year | name (unique per year), tingkat 7–9, wali kelas | At most one wali kelas; tingkat is locked once any placement exists (DEC) | §6.4 |
| `siswa` | Student | NISN (10-digit text, unique across active and inactive), name; optional NIS (unique), gender, birth date, address, parent name, parent WA (`62…`, 10–15 digits), photo | No status column: status on a date is derived from active periods | §6.5 |
| `masa_aktif` | Active period | start, last active day (empty = open), deactivation reason (`lulus`, `pindah_sekolah`, `keluar`, `meninggal_dunia`, `salah_input`, `lainnya` + note), cancelled flag | At most one open period; counted (non-cancelled) periods never overlap; end date not in the future; a period closed as `salah_input` or before it started is **cancelled** and counts as never active (DEC) | §6.6, BR-KAL-06 |
| `penempatan` | Placement in a rombel | student, rombel, start, end (empty = end of that school year) | Inside the rombel's school year; no overlap per student; class move closes the old one the day before; promotion = new placement in next year's rombel | §6.7 |
| `atribut_siswa` / values | Admin-defined extra attributes (text, number, date, choice) | code (immutable), label, type, required, order | Never used by attendance, recap or report filters | §6.8–6.9 |
| `pola_mingguan` (+ 7 day rows) | Versioned weekly pattern | effective-from date; per weekday: school day? + 7 time fields | A version effective on T = latest effective-from ≤ T; versions already in effect cannot be edited or deleted; new versions start today or later | §7.1–7.2 |
| `jadwal_khusus` | Special schedule | date range, description, 7 time fields | May be in the past; ranges never overlap; applies to all students | §7.3, BR-KAL-03 |
| `jadwal_hari_ini` | Today's override | date (unique), 7 time fields, reason | Only for the current day; "restore original" deletes it | §7.4, BR-JAM-10 |
| `libur` (+ scope rows) | Holiday | date range, description (shown on kiosk), scope `semua` / `tingkat` / `rombel` | May overlap other holidays; may be in the past | §7.5–7.6 |
| `status_stasiun` | Last known state per station | last contact, last sync, unsynced count (+ when reported), error-scan count, clock offset, data version/load time, kiosk version, persistent-storage state | One row per station account | §8.1 |
| `scan` | Every scan received by the server | client UUID, station, NISN as read, kiosk type/status, scan time, raw laptop time, offset used; on receipt: WIB date, matched student, received-at, flags; derived: server type, result | **Append-only; content never changes**; UUID unique (idempotent resend); derived result columns may be recomputed (not a content change) | §8.2, BR-SCN-05/06 |
| `scan_tinjauan` | Review decision on a flagged scan | `terima` / `tolak`, note (required on reject), reviewer | At most one per scan; final | §8.3 |
| `presensi_manual` | Manual arrival/departure | student, date, type, time, reason code, note, per-class flag + staff-chosen status, emergency period, group id; cancellation (when, who, reason) | At most one **active** (non-cancelled) per student/date/type; never deleted | §9.1, BR-KOR-11 |
| `koreksi_status` | Correction | student, date, `hadir` / `terlambat` / `tidak_hadir`, reason (visible to student); ended at/by, ended because `diganti`/`dihapus`, delete reason | At most one active per student/date; a new one ends the active one; deleting does not revive the previous one | §9.2 |
| `mode_darurat` | Emergency period | date, start (who, reason), end (who, reason) or auto-ended flag | At most one active period at a time; several periods per day allowed | §9.3 |
| `izin` | Izin / Sakit / Dispensasi for one student | kind, date range, description, source (`siswa`/`staf`), status (`menunggu`, `disetujui`, `ditolak`, `dibatalkan`), submitter, last verifier, verification note, group | No two pending/approved records of one student cover the same date | §10.1, BR-IZN-07 |
| `izin_riwayat` | Decision history per leave record | action (`diajukan`, `dibatalkan_siswa`, `diinput_staf`, `disetujui`, `ditolak`, `dibatalkan`, `dipersingkat`, `diubah_menjadi_disetujui`), old/new status and range, reason, actor, group | Append-only | §10.2 |
| `izin_kelompok` | One bulk dispensation entry | range, description, count created, skipped students + reason | — | §10.3 |
| `lampiran` | Attachment file | belongs to one record **or** one group; original name, type, size | Max 3 per record, max 3 shared per group; JPG/PNG/WebP/PDF ≤ 10 MB (`docs/12` SEC-49) | §10.4, BR-IZN-12 |
| `status_harian` | Stored daily-status copy | student, date, rombel and tingkat on that date, status (empty = no data), status source, deciding leave/correction, arrival/departure time + source + ids, early-departure flag, no-departure flag, two penanda flags, computed-at | Unique (student, date); a row exists only for school days ≤ today; **never edited by users**; rebuildable | §11, DB-12 |
| `antrean_hitung_ulang` | Recalculation queue | student (empty = all), date range, origin, attempts, error, failed-at, done-at | Technical data | §11.5 |
| Logs | `log_presensi`, `log_data_siswa`, `log_aktivitas` | see §6 | Append-only | §5.3, §12 |
| R2 | `wa_template`, `wa_outbox`, `wa_penahanan` | event type templates; outbox with idempotency key (e.g. `tidak_hadir:<student>:<date>`); holds per date and type | One message per key | §14.1 |

### 3.2 Cross-cutting data principles

| Principle | Source |
|---|---|
| Transactional records (scan, manual entry, correction, leave, emergency, logs) are never deleted; cancellation stores when, who, why in the record. Calendar settings (future weekly-pattern versions, special schedules, today's schedule, holidays) may be physically deleted because the change log keeps the full old data. | DB-09 (REC) |
| "At most one active record" (manual entry per type, correction, open active period, active emergency, active school year) is enforced as a uniqueness rule over active records only, so cancelled rows do not block replacements. | DB-10, §16 |
| Overlap rules (active periods, placements, leave per student; special schedules; school years) are checked server-side inside the same transaction under a per-student or global lock so two concurrent requests cannot both pass. | §16 |
| Concurrent edits: forms carry a version token; saving fails if the record changed since it was opened, and the user sees the latest data with who/when (DEC). State-dependent actions use guards instead (e.g. verify only while still `menunggu`; first saved decision wins). | DB-11, `docs/07` ARS-40/41, BR-IZN-08 |
| One user action = one transaction containing the data change, its log entry and its recalculation-queue entry. | `docs/07` ARS-43, `docs/06` §16 |
| No retention/deletion of attendance, scans, leave, attachments, logs or student data until the school sets its data policy (OQ-18); only technical data is purged. | DB-13 (DEC) |
| Files are stored outside public access, under random names without NISN/name, served only after a rights check. | DB-15, `docs/04` §4.9 |

---

## 4. Business rules by area (`docs/05`)

All times are WIB; example times are illustrative, admin sets real values (`docs/05` §1).

### 4.1 Calendar and school day (KAL)

| ID | Rule | Label |
|---|---|---|
| BR-KAL-01 | School days Monday–Saturday; Sunday is not. Admin can change the weekly pattern. | DEC |
| BR-KAL-02 | Holidays for a date/range with description; scope all students, given grade(s), or given rombel(s). Students on holiday are never Alpa. | DEC |
| BR-KAL-03 | Special schedule for a date/range with a full time rule; beats the weekly pattern only on its dates; applies to **all** students (if grades differ, use latest arrival and earliest departure). | DEC |
| BR-KAL-04 | A special schedule on a non-school weekday makes that date a school day (substitute day). | REC |
| BR-KAL-05 | Status exists only on a school day **for that student** (4 conditions below); outside it, no status and never Alpa. | DEC (cond. 4 and holiday rule) / REC (cond. 1) |
| BR-KAL-06 | System knows each student's active periods and rombel per date. No Alpa before start date; history kept until deactivation; multiple periods allowed; cancelled periods do not count. | DEC |
| BR-KAL-07 | Holiday / special-schedule changes apply to the dates they cover, including past ones, and trigger recalculation. Weekly-pattern changes apply from a chosen date, never retroactively. All changes logged. | REC |

**BR-KAL-05 — date T is a school day for student S when all four hold:**

1. T lies within the date range of some semester.
2. T is a school day in the weekly pattern effective on T, **or** T has a special schedule.
3. T is not a holiday for all students, for S's tingkat, or for S's rombel (on T).
4. S is active on T (a counted active period covers T) **and** S has a placement in a rombel on T.

School days are not stored as a separate list; they are derived from semesters, time rules, holidays, active periods and placements, and show up as the existence of a `status_harian` row (`docs/06` §7.7). An active student without a placement on T has no school day on T (`docs/04` FS-PRS-05 E1).

### 4.2 Time rules and sessions (JAM)

Time rule = seven fields (`docs/05` §4.1): **jam buka scan masuk** (arrival window opens), **jam masuk** (official start), **toleransi** (late tolerance, minutes ≥ 0), **jam tutup sesi masuk** (arrival window closes, "gate closed"), **jam buka scan pulang** (departure window opens), **jam pulang** (official end), **jam tutup sesi pulang** (departure window closes). Batas terlambat = jam masuk + toleransi and is not stored. Seconds of configured times are always `00` (`docs/06` §4.3).

Rule resolution for date T: **jadwal hari ini → jadwal khusus → weekly-pattern version effective on T** (`docs/06` §7, FS-PRS-02 item 5).

| ID | Rule | Label |
|---|---|---|
| BR-JAM-01 | Time rule holds the seven fields; admin sets weekly pattern and special schedules (HA-PRS-01). | DEC/REC |
| BR-JAM-02 | Ordering: buka masuk ≤ jam masuk ≤ batas terlambat < tutup masuk ≤ buka pulang ≤ jam pulang < tutup pulang, all on the same date. Violating rules are rejected. | REC |
| BR-JAM-03 | Two windows: arrival [buka masuk, tutup masuk), departure [buka pulang, tutup pulang). **Scan type is decided by scan time, not by scan order.** | DEC |
| BR-JAM-04 | Arrival up to the batas terlambat minute is Hadir; after it Terlambat. With 07.00: 07.00.59 Hadir, 07.01.00 Terlambat. | DEC |
| BR-JAM-05 | Departure before jam pulang = event "pulang lebih awal" (13.00: 12.59.59 early, 13.00.00 not). Status unchanged. | DEC |
| BR-JAM-06 | Kiosk rejects scans outside both windows, on non-school days, and from students on holiday; rejected scans are not attendance; kiosk shows the reason and sends the student to the guru piket. | DEC |
| BR-JAM-07 | Sessions close automatically at their closing times; there is no close button. The kiosk enforces windows with its own clock, also offline. | DEC (OQ-07) |
| BR-JAM-08 | After the arrival session closes, students still "belum hadir" become Alpa (except in emergency mode). Late arrivals go to the guru piket, who records manual attendance with a reason. | DEC |
| BR-JAM-09 | After the departure session closes, Hadir/Terlambat students without a departure record get event "tidak scan pulang". | DEC |
| BR-JAM-10 | Admin and guru piket may change **today's** times (e.g. later late-threshold for heavy rain), reason required; stored as jadwal hari ini, which beats special schedule and weekly pattern (usable inside e.g. Ramadan); logged; today recalculated. Guru piket cannot change other dates, the weekly pattern, or make today a holiday. Not available on a non-school day (`docs/04` FS-PRS-04 E2). | DEC (actors) / REC (limits) |
| BR-JAM-11 | The kiosk decides type/status for on-screen feedback only; the server recomputes from scan time and the server's time rule for that date, and **the server result wins**. | REC |
| BR-JAM-12 | All times WIB (`Asia/Jakarta`, UTC+7, no DST); the attendance date is the WIB date. | DEC (OQ-05) |

Kiosk refusal situations (examples `docs/05` §4.2; final kiosk texts in `docs/08` §7.3): before the arrival window opens; arrival session closed ("Sesi masuk sudah ditutup. Temui guru piket."); departure session closed; not a school day ("Hari ini bukan hari sekolah."); student on holiday; unknown NISN ("Kartu tidak terdaftar. Temui guru piket."); duplicate ("Sudah tercatat masuk pukul 06.52.").

### 4.3 Scan and sync (SCN)

| ID | Rule | Label |
|---|---|---|
| BR-SCN-01 | Kiosk checks each scan in order: (1) time within today's arrival or departure window; (2) NISN in the local active-student data; (3) today is a school day for that student; (4) not already recorded for the same type. Pass → recorded and shown; fail → rejected with a message. | DEC / REC (order) |
| BR-SCN-02 | Unknown NISN: not recorded; distinct sound; student sent to guru piket; if newly added, operator reloads kiosk data. | REC |
| BR-SCN-03 | Duplicate scan: per type, the first scan of the day counts. Kiosk shows "already recorded" with the time and does not re-record. Across stations (offline case) the server uses the earliest; others are stored marked `ganda` and unused. | DEC |
| BR-SCN-04 | At most one arrival and one departure per student per date: the earliest of used scans **and** active manual entries of that type. | DEC / REC (across sources) |
| BR-SCN-05 | Each scan carries a unique client id; the server never creates a second record for an id it already has (idempotent resend). | REC |
| BR-SCN-06 | Every received scan is stored as-is, including duplicates and server-rejected ones. Manual entries and corrections are stored separately and never alter scan records. | REC |
| BR-SCN-07 | Scan time = laptop time + offset to server time; offset measured on every data load and sync; WIB via fixed +07:00 independent of the OS time zone; after measurement the kiosk keeps time with a monotonic clock so OS clock changes do not matter; a kiosk opened offline uses the last offset and shows a warning (`docs/07` ARS-27/28). | REC / DEC (offline open) |
| BR-SCN-08 | Server flags scans for review in four situations (table below). A reviewer accepts or rejects; rejected scans are not used and status is recalculated. Tolerance 2 minutes (DEC). | REC / DEC |
| BR-SCN-09 | Fake QR, card photos, lent cards and lost cards are **accepted risks**; the safeguard is the operator matching photo to face. No card blocking. Suspected lent card → status correction. | DEC (OQ-06) |
| BR-SCN-10 | A departure scan without an arrival is recorded but never makes the student present; it raises a penanda. Kiosk shows normal departure feedback (it cannot know other stations' or manual arrivals). | DEC |

Flag situations (BR-SCN-08):

| Situation | Typical cause | Used until reviewed? |
|---|---|---|
| Scan time > 2 min ahead of server time at receipt | Laptop clock ahead | Yes |
| Offset used by kiosk differs > 2 min from the offset the server measures at receipt | Kiosk opened offline after the laptop clock was changed | Yes |
| By the server's **current** time rules/calendar, the scan is outside a window or not a school day for the student | Offline kiosk used outdated rules | **No** |
| Received later than batas mundur after the scan date | Laptop offline for more than a week | Yes |

Scan result values (`docs/06` §8.2): `dipakai` (earliest usable for student/date/type; still loses to an earlier manual entry), `ganda` (usable but a later duplicate), `tidak_dipakai` (outside rules and not accepted in review), `ditolak` (unknown NISN at receipt, or rejected in review). The "outside rules" flag is **re-evaluated** whenever that date's rules change: a scan can move into or out of the review list (REC). A review decision is final. Scans the kiosk rejected are never sent; malformed scans in a batch are not stored and are answered with a reason; every server-rejected scan is logged in the activity log so wiping the laptop does not erase the evidence (`docs/06` §13, `docs/12` SEC-24).

### 4.4 Daily status (STS)

| ID | Rule | Label |
|---|---|---|
| BR-STS-01 | Daily status ∈ {Hadir, Terlambat, Izin, Sakit, Dispensasi, Alpa}. "Belum hadir" is a temporary state on the current day, not a final status. | DEC |
| BR-STS-02 | Status follows the priority order below; first match wins. | DEC (OQ-04) |
| BR-STS-03 | Approved Izin/Sakit/Dispensasi wins even over an arrival or correction; those stay stored and visible in history. If the student actually came and the school wants Hadir, staff cancel the leave record (BR-IZN-09). | DEC |
| BR-STS-04 | A correction is not changed by later scans or manual entries (including late-syncing stations); only a newer correction or deleting it changes it. | DEC |
| BR-STS-05 | Departure events never change the status and only count on Hadir/Terlambat days. | DEC / REC |
| BR-STS-06 | Status must always be recomputable from its sources (scans, manual entries, corrections, leave, time rules, calendar, active periods/placements, emergency mode). The result is stored as a copy updated whenever a source changes; parts that depend on the current clock are derived at read time. | DEC |
| BR-STS-07 | Penanda ("Perlu diperiksa") for staff viewing name lists: (a) Izin/Sakit/Dispensasi with an arrival record; (b) departure without arrival and no correction. Shown on today's dashboard, class lists per date, student history (incl. past dates). Informational, hidden from students, disappears when the data is fixed. | DEC |
| BR-STS-08 | Status is computed for today and past dates only; future leave is stored but becomes status on its date. | REC |

**Priority order (BR-STS-02) for student S on school day T:**

1. Approved Izin / Sakit / Dispensasi covering T → Izin / Sakit / Dispensasi.
2. Active correction → Hadir or Terlambat as set; **Tidak hadir → Alpa**.
3. Arrival record (scan or manual) → Hadir or Terlambat by BR-JAM-04; exception: emergency per-class entry uses the staff-chosen status (BR-DRT-04).
4. None of these → **Belum hadir** if T is today and (arrival session not yet closed **or** emergency mode active); otherwise **Alpa**.

Worked examples (late threshold 07.00, arrival session closes 08.00; `docs/05` §6):

| Leave | Correction | Arrival | Situation | Status |
|---|---|---|---|---|
| Sakit, approved | — | 06.50 | — | Sakit |
| Izin, still pending | — | — | after 08.00 | Alpa |
| — | Tidak hadir | 06.50 (lent card) | — | Alpa |
| Sakit, approved | Tidak hadir | 06.50 | — | Sakit |
| — | Hadir | 07.20 | — | Hadir |
| — | — | 06.58 | — | Hadir |
| — | — | 07.05 | — | Terlambat |
| — | — | — | at 07.30 | Belum hadir |
| — | — | — | at 08.30 | Alpa |
| — | — | — | at 08.30, emergency active | Belum hadir |
| Dispensasi, approved | — | — | — | Dispensasi |

Departure events (`docs/04` FS-PRS-05 step 4): **pulang lebih awal** = Hadir/Terlambat and departure time before jam pulang of T; **tidak scan pulang** = Hadir/Terlambat, no departure record, departure session of T closed, and T never had emergency mode (BR-DRT-07).

Penanda detail (`docs/04` FS-PRS-05):

| Penanda | Condition | Disappears when |
|---|---|---|
| Izin with arrival | Status is Izin/Sakit/Dispensasi and S has an arrival record | Leave cancelled/shortened so it no longer covers T, or the manual arrival is cancelled |
| Departure without arrival | S has a departure record, no arrival record, and no correction on T | An arrival is recorded, a correction is made, or the manual departure is cancelled |

Each computed result also carries: status source (`izin`, `koreksi`, `presensi`, `tanpa_data`), arrival/departure time and source (scan with station, manual, emergency), events, penanda, and final / not-final (`docs/04` FS-PRS-05). Students see correction reasons and verification notes but never staff names (HA-LAP-04).

### 4.5 Manual attendance and correction (KOR)

| ID | Rule | Label |
|---|---|---|
| BR-KOR-01 | Authorized staff (HA-PRS-03) record an arrival or departure for one student: type, time (default now, editable within the same date), mandatory reason, note. Status is computed from the entered time with that date's rule. Stored as manual with the author. | DEC |
| BR-KOR-02 | Manual entries are **not bound to scan windows** (e.g. arrival at 10.00 after a doctor → Terlambat; leaving at 10.00 sick → early departure). | DEC |
| BR-KOR-03 | A manual arrival is allowed only if the student has no arrival that date; otherwise use a correction. | REC |
| BR-KOR-04 | Reason list: lupa kartu, kartu rusak, QR tidak terbaca, kiosk terganggu, tiba setelah sesi masuk ditutup, pulang karena sakit, pulang dengan izin, darurat, lainnya ("lainnya" requires a note). | DEC / REC (list) |
| BR-KOR-05 | Bulk (per-class) manual entry only in emergency mode; otherwise one student at a time. | DEC |
| BR-KOR-06 | Correction (HA-PRS-04): set a date's attendance to Hadir, Terlambat or Tidak hadir with mandatory reason (e.g. lent card → Tidak hadir; late with doctor's note → Hadir). | DEC |
| BR-KOR-07 | Changing to Izin/Sakit/Dispensasi is done through leave input, never via correction (single source). Tidak hadir followed by approved leave → leave status. | DEC |
| BR-KOR-08 | Authorized staff may delete a correction with reason; status falls back to attendance records. | DEC |
| BR-KOR-09 | A correction may be saved while approved leave exists (with a warning); status follows the leave; the correction applies if the leave is later cancelled. | DEC |
| BR-KOR-10 | Attendance change log covers all actions listed in §6.1 below: who, when, old, new, reason. | DEC |
| BR-KOR-11 | Manual entries are never deleted; they can be **cancelled** with reason by authorized staff in scope (incl. emergency per-class entries). Cancelled entries stay stored and logged but are ignored for status and events; the correct one can then be re-entered. Scan errors are still fixed by correction. | DEC |

General: mandatory reasons are ≥ 5 and ≤ 255 characters (500 for leave description, verification note, decision-change reason); whitespace-only counts as empty; correction reasons and verification notes are visible to the student and the form says so (`docs/04` §4.3). Manual entry and correction are never allowed for future dates (BR-MUN-04).

### 4.6 Leave: Izin, Sakit, Dispensasi (IZN)

| ID | Rule | Label |
|---|---|---|
| BR-IZN-01 | Three kinds: Izin, Sakit, Dispensasi (official school duty/activity, e.g. competition, study tour). | DEC |
| BR-IZN-02 | One record covers a date or date range; only the student's school days in it are affected. | REC |
| BR-IZN-03 | Students may request only Izin or Sakit (not Dispensasi), for today, future dates, or past dates within batas mundur; request is `menunggu` until verified; student may cancel while pending. | DEC / REC (cancel) |
| BR-IZN-04 | Staff input (admin, wali kelas for own class, guru piket, guru BK) is **approved immediately**; the author is recorded as verifier. | DEC |
| BR-IZN-05 | Dispensation can be entered in bulk (selected students, one class, or one grade, within the author's scope): one record per student sharing a group id; conflicting students are skipped and reported. | DEC / REC (selection) |
| BR-IZN-06 | Only approved records affect status; pending, rejected, cancelled do not. | DEC |
| BR-IZN-07 | No two pending-or-approved records of one student may cover the same date; the system rejects and shows the existing record. | DEC |
| BR-IZN-08 | Authorized staff (HA-IZN-03) approve or reject; a note is required to reject; with concurrent verifiers, the first saved decision wins. | REC |
| BR-IZN-09 | Decision change (HA-IZN-06): cancel an approved record, shorten its range, or turn a rejection into approval; reason required; logged; recalculated; student sees the latest decision. For a bulk dispensation group, cancel/shorten can be applied to the whole group with one reason (each record still logged). To extend a range or change kind: cancel and create a new record. | DEC / REC (extend/kind) |
| BR-IZN-10 | A request made within batas mundur can still be verified after its dates fall outside it; for decision changes, batas mundur applies to the affected dates. | DEC |
| BR-IZN-11 | Leave may be recorded for future dates within the active school year. | DEC |
| BR-IZN-12 | Attachments optional, max 3 per record; viewable by the owning student, staff allowed to verify (in scope), and pimpinan for all. Every staff open/download is logged; students opening their own are not. | DEC / REC (optional) |

Bulk dispensation also skips students with no school day in the range (`docs/06` §10.3). Leave history (`izin_riwayat`) also stores student submissions and student cancellations, which do not go to the attendance change log (`docs/06` §10.2).

### 4.7 Backdating limit — batas mundur (MUN)

Date T is within batas mundur when (today − N) ≤ T ≤ today; N default 7, admin-set, range 0–31 (0 = today only) (`docs/04` §4.2, FS-PRS-10). For ranges, every affected past date must be within the limit.

| ID | Rule | Label |
|---|---|---|
| BR-MUN-01 | Batas mundur = today + 7 previous calendar days (e.g. on Sat 10 Oct 2026, 3–10 Oct are editable). Admin can change 7 (HA-PRS-09). | DEC (OQ-15) |
| BR-MUN-02 | Applies to: manual entry and correction by wali kelas and guru BK; leave input, verification, decision change by wali kelas, guru piket, guru BK; student requests for past dates. Guru piket stays limited to **today** for manual entry and correction. | DEC |
| BR-MUN-03 | Admin is not limited; all admin changes are still logged. | DEC |
| BR-MUN-04 | No manual entry or correction for future dates. | REC |
| BR-MUN-05 | A change of N applies immediately and is logged. | REC |

Per feature (`docs/04` FS-PRS-10):

| Action | Admin | Wali kelas | Guru piket | Guru BK | Student |
|---|---|---|---|---|---|
| Manual entry + cancel | unlimited | batas mundur | today | batas mundur | — |
| Correction + delete | unlimited | batas mundur | today | batas mundur | — |
| Leave input (single, bulk) | unlimited | batas mundur | batas mundur | batas mundur | — |
| Verify request | unlimited | no limit if the request was made within batas mundur (BR-IZN-10) | same | same | — |
| Change decision | unlimited | batas mundur on affected dates | same | same | — |
| Submit Izin/Sakit | — | — | — | — | batas mundur (past); future allowed |

Dates before go-live (`status_mulai`) have no status; manual entries, corrections, leave input, student requests and bulk dispensation for those dates are rejected even inside batas mundur; scans for those dates are stored but create no status (`docs/04` §4.10, REC).

### 4.8 Emergency mode (DRT)

| ID | Rule | Label |
|---|---|---|
| BR-DRT-01 | Used when **all** scan stations are unusable (long power cut, broken laptops). Internet outage is not a reason: kiosks work offline. | DEC / REC |
| BR-DRT-02 | Guru piket or admin activates and ends it (HA-PRS-08), today only, with reason; logged. | DEC / REC (today only) |
| BR-DRT-03 | While active: students without attendance stay "belum hadir" even after the arrival session closes; "tidak hadir" WA messages are held; per-class entry is available. Stations that recover can still be used within windows. | DEC / REC |
| BR-DRT-04 | Per-class entry: staff open one class, see students without an arrival, tick present and mark late. System records manual arrivals with reason "darurat"; status = staff's choice (Hadir/Terlambat), **not** computed from entry time. Unticked students unchanged. Actors/scope as HA-PRS-03. | DEC |
| BR-DRT-05 | After all classes are recorded, guru piket/admin ends it; students without attendance and without approved leave become Alpa. If not ended, it ends automatically at 23.59 WIB. | DEC |
| BR-DRT-06 | The "tidak hadir" message delay counts from when emergency mode ended; if it ended automatically at day end, no "tidak hadir" messages are sent that day. | DEC |
| BR-DRT-07 | On a date that used emergency mode at any time, no "tidak scan pulang" events are created. | DEC |

An emergency period still open after 23.59 on its date is treated as ended at 23.59.00 by the read rules, and is closed as auto-ended by the system (no actor) (`docs/06` §9.3, `docs/07` ARS-38). Activating a new period first closes any still-open one.

### 4.9 WhatsApp notifications (WA) — decided now, built in R2

Event types (`docs/00` §9, `docs/06` §14.1): `scan_masuk`, `scan_pulang`, `terlambat`, `tidak_hadir`, `tidak_scan_pulang`, `izin` (covers izin, sakit, dispensasi), `pulang_awal`. Each type can be enabled/disabled with a message template (HA-WA-01). Gateway provider: OQ-10 (open).

| ID | Rule | Label |
|---|---|---|
| BR-WA-01 | Messages only for events on the current date; data reaching the server after the date changes produces no message. | REC |
| BR-WA-02 | "Tidak hadir" is created once per day for students who are Alpa at that moment, once all five conditions below hold. | DEC (delay, threshold) / REC (others, defaults) |
| BR-WA-03 | If students recorded present are below the threshold when "tidak hadir" would be created, **all** "tidak hadir" messages that day are held. Default 50% of required-present students, admin-set. Admin and guru piket panels show a warning; guru piket/admin then releases (sent to students still Alpa at that moment) or cancels (HA-WA-03). | DEC |
| BR-WA-04 | No correction messages when status changes after a message was sent. Other types keep their own rules (e.g. a late-synced arrival on the same day still sends "scan masuk" if enabled). | DEC / REC |
| BR-WA-05 | "Tidak scan pulang" follows BR-WA-02/03 with the departure-session close as reference time, for Hadir/Terlambat students without departure; threshold computed from present students recorded as departed. | REC |
| BR-WA-06 | Manual arrival/departure triggers the same messages as scans, if enabled. | REC |
| BR-WA-07 | Type "izin" covers izin, sakit, dispensasi; message created when the record is approved. | REC |

Conditions for "tidak hadir" (BR-WA-02):

1. Reference time + delay has passed. Reference = arrival-session close, or emergency end if later. Delay default 60 min, admin-set.
2. Emergency mode not active.
3. No station whose last sync report today still shows unsynced scans (FR-WA-07). If this never clears, guru piket/admin can release as in BR-WA-03.
4. Recorded-present count reaches the safety threshold (BR-WA-03).
5. The date has not changed (BR-WA-01).

Threshold definitions: **required-present students** (siswa wajib hadir) = students with a school day that date and no approved Izin/Sakit/Dispensasi; **recorded present** (siswa tercatat masuk) = required-present students with an arrival record or a Hadir/Terlambat correction.

Held messages are not created as outbox entries; a hold per date and type records the cause (`ambang` = threshold, `belum_sinkron` = unsynced stations) and decision. On release, messages are created only for students who still qualify. Outbox entries carry an idempotency key so a once-per-day message cannot be created twice (`docs/06` §14.1). Message-blocking risk by the provider is accepted (R-16, DEC).

### 4.10 Recap (REK)

| ID | Rule | Label |
|---|---|---|
| BR-REK-01 | Per-student recap: number of school days, Hadir, Terlambat, Izin, Sakit, Dispensasi, Alpa, plus counts of early departures and missing departure scans. Report forms in `docs/13` §4–§5. | REC |
| BR-REK-02 | **Absence** (ketidakhadiran) = Sakit + Izin + Alpa, matching the report-card absence columns. Dispensasi is **not** absence. | DEC |
| BR-REK-03 | **Attendance % = (Hadir + Terlambat + Dispensasi) ÷ student's school days × 100%.** Holidays (incl. grade/class holidays) are excluded. Shown as a whole number, exact half rounds up (`docs/13` IE-04). | DEC / REC (half up) |
| BR-REK-04 | Current day: a "belum hadir" student is not counted as Alpa until the arrival session closes and emergency mode has ended, and that day is not yet counted as a school day for them (percentage does not dip temporarily). Recaps including today are marked "data hari ini belum final". | DEC |
| BR-REK-05 | Class recaps use the class the student was placed in **on each date**; a moved student counts in the old class for dates before the move. Exception: the semester report-card recap (`docs/13` LP-03) counts all of the student's school days in that semester. | DEC |

### 4.11 Worked scenarios (`docs/05` §13; Tuesday rule: late 07.00, arrival closes 08.00, end 13.00)

| # | Event | Result | Rules |
|---|---|---|---|
| 1 | Scan 07.00.40 | Hadir | BR-JAM-04 |
| 2 | Scan 07.01.05 | Terlambat | BR-JAM-04 |
| 3 | Arrives, scans 08.05 | Kiosk refuses (session closed); already Alpa; guru piket enters manual arrival 08.10 "tiba setelah sesi masuk ditutup" → Terlambat | BR-JAM-06/08, BR-KOR-02 |
| 4 | Gate 1 (offline) 06.50, Gate 2 (online) 06.52 | Gate 2 records too; after Gate 1 syncs, server uses 06.50, 06.52 stored as `ganda` | BR-SCN-03 |
| 5 | Departure scan 12.40 | Early departure event; status stays Hadir | BR-JAM-05, BR-STS-05 |
| 6 | Scan 10.00 (between windows) | Kiosk refuses, refers to guru piket | BR-JAM-06 |
| 7 | Approved Sakit but scans 06.50 | Sakit; wali kelas sees penanda and may cancel the Sakit | BR-STS-03/07, BR-IZN-09 |
| 8 | Card of A scanned by a friend 06.50; noticed 09.00 | Correction Tidak hadir → Alpa; a later offline scan of A syncing 10.00 changes nothing | BR-KOR-06, BR-STS-04 |
| 9 | Continuation: 11.00 parent says A is sick, wali kelas enters Sakit | Sakit | BR-STS-02, BR-KOR-07 |
| 10 | Heavy rain: 07.10 guru piket moves today's late threshold to 07.30 while Gate 1 is offline | Gate 1 still shows Terlambat for 07.20, server computes Hadir | BR-JAM-10/11 |
| 11 | Grade 9 holiday after exams | Grade 9 not Alpa; their scans refused | BR-KAL-02/05, BR-JAM-06 |
| 12 | School internet down until 10.00, stations record offline | At 09.00 server sees 0% present → "tidak hadir" held + warning; after sync, guru piket releases, only still-Alpa students messaged | BR-WA-02/03 |
| 13 | Power cut; emergency 06.30–10.00, per-class entry | Until 10.00 no Alpa; then unticked, unexcused students Alpa; "tidak hadir" earliest 11.00 | BR-DRT-03..06 |
| 14 | Wednesday: student requests Sakit for Mon–Tue | Accepted (within batas mundur); after verification Mon–Tue are Sakit | BR-IZN-03, BR-MUN-01 |
| 15 | Guru BK enters competition dispensation for 5 students in 3 classes | All Dispensasi immediately; percentages unaffected | BR-IZN-04/05, BR-REK-03 |

---

## 5. Recalculation concept

### 5.1 Stored versus derived

| Part | Where | Source |
|---|---|---|
| Status, status source, arrival/departure, early-departure flag, "no departure yet" flag, penanda, class/grade on that date | **Stored** per (student, school day ≤ today), independent of the current clock. Empty status = "no data". The value `alpa` is stored only for a Tidak hadir correction. | `docs/06` §11.1–11.2 (DEC) |
| Belum hadir vs Alpa for today; "tidak scan pulang" for today; final/not-final | **Derived at read time** from the current clock, today's time rule and emergency state. No scheduled job is needed to close sessions. | `docs/06` §11.3 (DEC) |
| Scan result columns (type by server rules, "outside rules" flag, needs-review, result) | Stored on the scan, recomputed with the (student, date) row | `docs/06` §8.2, §11.4 |

Read rules (`docs/06` §11.3), applied identically by every page and report:

| Stored row | T before today | T = today |
|---|---|---|
| status filled | that status | that status |
| status empty | Alpa | Alpa if arrival session closed and emergency not active; else Belum hadir |
| no-departure flag set | event "tidak scan pulang" | event only once now ≥ departure-session close |

Final: past dates always final; today, rows with a status count in recaps; empty rows count (as school day and Alpa) only after the arrival session closed and emergency is not active (BR-REK-04).

### 5.2 Sources

Calendar (semesters, weekly pattern, special schedule, today's schedule, holidays), active periods and placements, scans with result `dipakai` (incl. review), active manual entries, active correction, approved leave, emergency periods, and the current time (`docs/04` FS-PRS-05). The decision function is pure: given all sources for one student and date (and no clock or storage access), it returns the daily row and the result of each scan (`docs/07` ARS-34, REC).

### 5.3 Triggers that must enqueue recalculation (`docs/06` §11.4, `docs/07` ARS-35)

| Source change | Recalculate |
|---|---|
| Scan received, or flagged scan reviewed | that student, that date |
| Manual entry recorded or cancelled | that student, that date |
| Correction saved, replaced or deleted | that student, that date |
| Leave approved (incl. rejection→approval), cancelled or shortened | that student, every date ≤ today in old and new range |
| Weekly-pattern version starts today | all students, today |
| Special schedule created/changed/deleted | all students, every date ≤ today in old and new range (rows created/removed if school-day status changes) |
| Today's schedule changed or restored | all students, today (incl. scan results) |
| Holiday created/changed/deleted | students in old and new scope (queue may simply use all students), dates ≤ today in range; rows created/removed |
| Semester dates changed | all students, dates entering or leaving a semester |
| Active period or placement changed (incl. import, bulk placement) | that student, affected dates; rows created/removed or class updated |
| Emergency activated, ended or auto-ended | all students on that date (the no-departure flag) |
| Date changes | create rows for the new date (§5.4) |
| NISN corrected | nothing (scans link by internal student id) |

Every recalculation of (student, date) first recomputes the result columns of that student's scans on that date. A scan with unknown NISN writes no queue entry. Dates after today are never processed (BR-STS-08). Status changes caused by recalculation are **not** logged; only the source change is (FS-PRS-05).

### 5.4 Row creation per date

A system value "built up to" records the last date for which rows exist for all students. Before status is read, and by a once-a-minute job, the system creates rows for every date after it up to today for all students whose school day it is, so days nobody opens still produce Alpa (`docs/06` §11.4, `docs/07` ARS-37). If empty, creation starts from today, so starting mid-year never creates retroactive Alpa. At go-live, an admin command sets "built up to" = day before go-live and "status start" = go-live date; no rows ever exist before status start, and queue entries for earlier dates are skipped (REC). A per-student recalculation creates or updates only that student's row. Uniqueness of (student, date) prevents duplicate rows from concurrent creators. A rebuild/verify command can recompute any date range or compare the copy without writing (`docs/07` ARS-39).

### 5.5 Processing, concurrency and idempotency (`docs/07` §7–§8)

| Rule | Label |
|---|---|
| Each source change writes its queue entry **in the same transaction** as the change, so no committed change can lack recalculation. | DEC (ARS-35) |
| The queue is processed immediately after commit in the same request (next page already shows the new status); leftovers are picked up by the next status read, the per-minute job, or an admin command. | DEC (ARS-36) |
| Processing is serialized application-wide by one global lock; each round reads queue entries, then reads sources in a fresh snapshot, and marks done **only the entry ids it read** (never by student/date or by "id ≤ x", because entries may commit out of id order). Sequential rounds with newer snapshots mean an older result never overwrites a newer one. | REC (ARS-36) |
| Pending entries are merged so each (student, date) is computed once; all-student entries are computed per date in bulk. | REC |
| Time budgets: sync does not wait for the lock (2 s budget); staff writes and status reads wait ≤ 5 s (10 s budget); jobs ≤ 30 s, in ~10 s chunks. A page showing a date with pending queue says "sedang diperbarui". Values to be confirmed by load test. | REC |
| Failures retry with back-off 1, 5, 15, 60 min (transient errors like deadlocks not counted); a failed all-student date is retried per student; after 5 failures the entry is marked failed, shown to admin on the system-check page, and retried by command after the fix. Done entries are purged after 7 days. | REC |
| Scan ingestion is idempotent by client UUID; the reply lists accepted ids (including previously accepted) and rejected ids with reasons; ingestion does not depend on recalculation succeeding. | REC (ARS-29, DB-16) |
| Lock order is always: global named lock first, then students by ascending id, to avoid deadlocks. | REC (ARS-43) |

### 5.6 Time (`docs/07` §9, §6.6)

"Today" is the WIB date of the **server** clock; all comparisons are to the second (`docs/04` §4.8). The server clock is the reference for kiosk offsets and is NTP-synced (ARS-46, REC). The current time is taken from one injectable clock service so tests can freeze time; storage-side "now" functions are not used (ARS-44, REC). The kiosk computes its corrected clock as described in BR-SCN-07 and reports its laptop time with every sync so the server can measure the offset and flag anomalies (ARS-27). *Spensada implementation note:* stored datetimes are WIB wall-clock values, not UTC.

---

## 6. Audit and logging concepts

All logs are **append-only**; the application offers no edit or delete (`docs/04` §4.4). Log entries are written in the same transaction as the data change, except failed logins and attachment access (`docs/12` SEC-57). Old/new data are stored self-contained (e.g. with student name and date) so they can be read without other tables (DB-14). Logs never contain passwords, PINs, tokens, hashes or file contents. Bulk actions write one entry per student sharing a group id.

### 6.1 Attendance change log — `log_presensi` (BR-KOR-10, `docs/06` §12.1, DEC scope)

Each entry: type, student (if any), affected date or range, source record, old data, new data, reason, actor (empty = system), group, time. Entry types:

| Code | Action |
|---|---|
| `presensi_manual_dicatat`, `presensi_manual_dibatalkan` | Manual entry recorded (incl. emergency per-class) / cancelled |
| `koreksi_disimpan`, `koreksi_diganti`, `koreksi_dihapus` | Correction saved / replaced / deleted |
| `izin_diinput_staf` | Leave entered by staff (incl. bulk dispensation) |
| `izin_disetujui`, `izin_ditolak` | Request approved / rejected |
| `izin_diubah` | Decision changed (cancelled, shortened, rejection approved) |
| `scan_ditinjau` | Flagged scan accepted / rejected |
| `jadwal_hari_ini_diubah`, `jadwal_hari_ini_dikembalikan` | Today's schedule set / restored |
| `darurat_diaktifkan`, `darurat_diakhiri` | Emergency on / off (auto-end has no actor) |
| `pola_mingguan_diubah`, `jadwal_khusus_diubah`, `libur_diubah` | Calendar created / changed / deleted (empty old = created, empty new = deleted) |
| `semester_diubah` | Semester dates changed |
| `batas_mundur_diubah` | Backdating limit changed |

Visible per HA-PRS-06 (admin, BK, pimpinan all; wali kelas own class; guru piket today).

### 6.2 Student data log — `log_data_siswa` (`docs/06` §12.2)

Types: `siswa_dibuat` (form or import), `data_diubah` (name, built-in and extra attributes), `nisn_diubah`, `wa_diubah`, `foto_diganti`, `dinonaktifkan` (with reason), `diaktifkan_kembali`, `penempatan_dibuat`, `penempatan_diubah`. Group id for bulk actions (promotion, import, bulk photos). Logging creation and general data edits extends `docs/04` §4.4 (REC). Visible per HA-MD-10.

### 6.3 Activity log — `log_aktivitas` (`docs/12` SEC-57–SEC-62, admin only via HA-AKN-08)

Covers security and administration events not in the other two logs:

| Group | Types |
|---|---|
| Login | `login_berhasil`, `login_gagal` (reason; unknown identities not stored), `login_dikunci`, `kunci_login_dibuka` |
| Passwords | `password_diganti`, `password_direset`, `slip_dicetak` (count and account ids, class) |
| Accounts | `akun_dibuat`, `akun_diubah`, `role_diubah`, `akun_dinonaktifkan`, `akun_diaktifkan`, `kredensial_stasiun_diganti`, `login_stasiun_berpindah`, `pin_kiosk_diubah`, `admin_pertama_dibuat`, `admin_dipulihkan` |
| Settings and master data | `pengaturan_diubah`, `tahun_ajaran_diubah`, `rombel_diubah`, `wali_kelas_diubah`, `atribut_siswa_diubah` |
| Imports | `import_siswa`, `import_penempatan`, `penempatan_massal`, `foto_massal` |
| Privacy | `lampiran_dibuka` — every staff open/download of an attachment (re-opens by the same staff within 10 minutes not repeated, downloads always logged); students opening their own are not logged (DEC, OQ-17) |
| Kiosk | `scan_ditolak_server` (reject code, UUID, NISN, scan time, raw data ≤ 1 KB, hash to avoid duplicates) |
| R2 | `ekspor` (report, format, scope, range, rows) |

Student activation/deactivation and data changes go to the student data log, not here; a student account following the student's status writes no activity entry.

### 6.4 Leave decision history — `izin_riwayat`

Per leave record, every action including student submit/cancel (which are not in the attendance change log), with old/new status and range, reason, actor and group (`docs/06` §10.2). The student sees the latest decision (BR-IZN-09).

---

## 7. Open points

| # | Point | Source |
|---|---|---|
| 1 | Data retention, privacy notice, legal basis for children's data, data officer: decided by the school before the R1 trial. Until then nothing is deleted. | OQ-18, DB-13 |
| 2 | Number of scan stations (laptops); design supports any number. | OQ-08 |
| 3 | WhatsApp gateway provider; template placeholders; the provider message-id column. | OQ-10, `docs/06` §14.1 |
| 4 | Many rules that look settled are still RECOMMENDATION, notably BR-KAL-04 (substitute school day), BR-KAL-07 (calendar change semantics), BR-JAM-02 (time ordering), BR-JAM-11 (server result wins), BR-SCN-04 across sources, BR-SCN-05/06, BR-KOR-03, BR-MUN-04/05, BR-STS-08, most WA rules except delay/threshold/no-correction, BR-REK-01, and the "exact half rounds up" in BR-REK-03. The adopting team should confirm or keep them knowingly. | `docs/05` |
| 5 | Minor wording conflict: `docs/00` §9 calls "jadwal hari ini" a special schedule for today, while `docs/05` BR-JAM-10 and `docs/06` §7.4 make it a separate layer **above** special schedules. This file follows `docs/05`/`docs/06`. | `docs/00` §9 vs BR-JAM-10 |
| 6 | BR-WA-05 says the "tidak scan pulang" threshold is "computed from present students recorded as departed"; the exact numerator/denominator is not spelled out (presumably departed ÷ Hadir/Terlambat students). Confirm before R2. | BR-WA-05 |
| 7 | BR-KAL-05 condition 2 lets any special schedule make a date a school day, but BR-KAL-04 (the substitute-day rule behind it) is only RECOMMENDATION; condition 1 (semester range) is also RECOMMENDATION. | BR-KAL-04/05 |
| 8 | Wali kelas scope differs by context (today's placement for per-student data, placement on the shown date for class lists/recaps) — an easy place for implementations to diverge. | `docs/04` §4.1 items 4–5 |
| 9 | Go-live start-date handling (`status_mulai`, rejection of inputs before it) is RECOMMENDATION (Session 10). | `docs/04` §4.10, `docs/06` §11.4 |
| 10 | Undecided: whether a class that ever had a wali kelas can be deleted (activity-log reference blocks it); recorded as an owner question in Spensada's progress notes, not in `docs/`. | `context/progress.md` |
