# Spensada handoff — 02 Feature catalog

What this file covers: every Spensada feature (`FS-*`) as stack-neutral behavior: purpose, who may use it, main flow, key rules and edge cases, pages (`HAL-*`), acceptance criteria (`AC-*`), and requirement traceability (`FR-*`). It also covers the release split, the areas and menus, reports, import, export, and the main user flows.
Where details live: `docs/04` is the source for every R1 feature (full Given/When/Then acceptance criteria, error states `E<n>`, parameters). Business rules (`BR-*`) are in `docs/05`, permissions (`HA-*`) in `docs/02`, flows (`UF-*`) in `docs/03`, pages in `docs/09`, kiosk API behavior in `docs/10`, final message texts in `docs/11` §5 (kiosk screen texts in `docs/08` §7.3), and reports, import, and export in `docs/13`.

## 0. Reading conventions

- **Status labels** (from `docs/00`): CONFIRMED (fact from the school), DECISION (owner decided), RECOMMENDATION (proposal, may be changed), ASSUMPTION, OPEN QUESTION. In `docs/04`, any new detail without a label is RECOMMENDATION (`docs/04` §1). This file shows the label where a rule is not a DECISION.
- **IDs:** features `FS-<AREA>-<NN>`. Detailed acceptance criteria `AC-<AREA>-<NN>-<NN>` (for example AC-PRS-06-02 is the 2nd criterion of FS-PRS-06). High-level criteria AC-01 to AC-05 are in `docs/01` §7. A feature is done when all its AC pass (`docs/04` §1).
- **Domain words** (kept in Indonesian; screen label in brackets):
  - siswa (student); staf (staff); rombel (class/homeroom group; screen label "Kelas"); tingkat (grade level 7, 8, 9).
  - wali kelas (homeroom teacher); guru piket (duty teacher of the day); guru BK (school counselor); pimpinan (principal and vice-principals).
  - NISN (10-digit national student ID; it is the plain content of the card QR, `docs/01` C-04).
  - kiosk / stasiun scan (offline-first scan station at the gate); petugas (station operator, works without a personal login).
  - presensi masuk / pulang (check-in / check-out).
  - status harian (daily status): Hadir (present), Terlambat (late), Izin (excused leave), Sakit (sick), Dispensasi (official school duty; counts as present), Alpa (absent without reason), "belum hadir" (not yet arrived; not a final status).
  - presensi manual (staff-entered check-in/out); koreksi (status correction); mode darurat (emergency mode).
  - batas mundur (backdating limit); jadwal hari ini (today's schedule override); penanda (review marker; screen label "Perlu diperiksa").
  - scan bertanda (flagged scan); pengajuan (student leave request); slip akun (printed account slip).
- All times are WIB (Asia/Jakarta, UTC+7). "Today" is the WIB date by the server clock (`docs/04` §4.8, BR-JAM-12).

## 1. Releases and scope

| Release | Focus | Contents | Source |
|---|---|---|---|
| R1 | Core attendance | Master data (school years, classes, students incl. parent WA number and admin-defined extra attributes); student import (XLSX/CSV); student photos; login per role; offline-first kiosk with sync; time rules and school calendar; manual attendance, corrections, emergency mode; leave/sick/dispensation; automatic Alpa; class recap on screen and per-student history; today's dashboard; attendance change log. | `docs/00` §6.1 (DECISION) |
| R2 | Communication and reports | WhatsApp notifications to parents via a third-party gateway; export of reports to XLSX, CSV, PDF; attendance flyer (PNG). | `docs/00` §6.1, `docs/01` §3.6–§3.7 |
| R3 | Extras | Lesson schedule and subjects (information only); announcements; public page; printing cards for new students. | `docs/00` §6.1, `docs/01` §3.8–§3.9 |

Explicitly out of scope (DECISION, `docs/00` §6.2–§6.3):

- Deferred beyond v1: automatic webcam snapshot at scan; staff/teacher attendance.
- Never: per-lesson attendance (attendance is only check-in and check-out per day; schedules never affect attendance); public lookup of a student's attendance by NISN; building an own WhatsApp engine.
- Also out (per feature specs): self-service password reset by email/WA (FR-AKN-07); parents as system users (`docs/04` FS-LAP-04); grades, curriculum, report cards (FS-MD-02).

v1 success criteria (DECISION, `docs/01` §6): every active student can check in/out with feedback within 1 s, also offline; no scan lost or duplicated after sync; staff see who has not arrived without manual recap; class recap for any range without manual work (export in R2); leave/sick/dispensation tracked with verification and reflected in status automatically; parents get the check-in message the same morning (R2); no more paper, Excel, or WhatsApp for recording attendance.

## 2. Areas, users, and menus

### 2.1 Areas

One login page serves all account types; after login each account type lands in its own area and cannot open another area (`docs/02` §8, FS-AKN-01).

| Area | Users | Device focus | Home screen | Source |
|---|---|---|---|---|
| Scan station (kiosk) | Station account (one per laptop); students scan; petugas supervise | Gate laptop with webcam and optional USB QR scanner; must work offline | Scan screen (HAL-KIO-01) | `docs/02` §8–§9, NFR-11 |
| Staff panel | All staff accounts; menu = union of the account's roles | Responsive, desktop and phone | Today's dashboard (HAL-LAP-01) | `docs/02` §8, `docs/09` §4.1 |
| Student portal | Students | Mobile-first | Own attendance history (HAL-LAP-07) | `docs/02` §8, `docs/09` §4.2 |
| Public page (R3) | Anyone, no login | — | School info, public announcements, aggregate counts (HAL-INF-05); before R3 the root redirects to login | `docs/02` §8 |

If an account must change its password, the change-password screen comes before any area (`docs/02` §8).

### 2.2 Account types and roles

| Role | How obtained | Summary of rights | Status |
|---|---|---|---|
| Admin | Given by an admin; first admin created at install by a command-line tool | Everything in the panel: accounts, master data, time rules, calendar, settings, all student data; not limited by batas mundur | CONFIRMED |
| Staf | Automatic for every staff account | Today's dashboard as numbers only; change password | DECISION |
| Wali kelas | Automatic while assigned as homeroom teacher of a class in the active school year | Attendance, leave, parent WA number, photo, password reset for students of own class | DECISION (rights); RECOMMENDATION (derived from assignment) |
| Guru piket | Given by admin | Manual attendance and corrections for today (all students); leave input/verification (all, within batas mundur); today's schedule; emergency mode; station status | DECISION |
| Guru BK | Given by admin | View all students; manual attendance, corrections, leave input/verification for all within batas mundur | DECISION |
| Pimpinan | Given by admin | View dashboard, recaps, histories, and leave attachments for all classes; no changes | DECISION |
| Siswa | Automatic | Own history and leave requests (R3: schedule and announcements) | CONFIRMED |
| Stasiun | Automatic when admin creates a station account | Load kiosk data, record scans, sync; nothing else | DECISION |

Roles are fixed; one staff account may hold several roles and its rights are the union (FR-AKN-08). Data scopes: Semua (all students, all dates), Rombel (own class, all dates incl. earlier years), Hari ini (all students, today only), Sendiri (self), Angka (numbers only) (`docs/02` §5). Petugas at the gate are guru piket and security/admin staff; the kiosk does not record which petugas is on duty (`docs/02` §9).

### 2.3 Staff panel menu (screens, by group)

Groups with no allowed item are hidden (`docs/09` §4.1). Badges in brackets.

| Group | Screens |
|---|---|
| (top) | Dashboard hari ini (HAL-LAP-01); Kelas saya — today's list of own class, homeroom teachers only (HAL-LAP-03) |
| Presensi | Daftar presensi kelas (HAL-LAP-04); Presensi manual (HAL-PRS-07); Presensi per kelas — only while emergency mode is on (HAL-PRS-06); Jadwal hari ini [“Diubah”] (HAL-PRS-04); Mode darurat [“Aktif”] (HAL-PRS-05); Scan bertanda [count] (HAL-KIO-03); Log perubahan presensi (HAL-PRS-10) |
| Izin | Pengajuan menunggu [count] (HAL-IZN-04); Izin, sakit, dispensasi (HAL-IZN-05); Input izin (HAL-IZN-08); Dispensasi massal (HAL-IZN-09) |
| Laporan | Rekap per kelas (HAL-LAP-05); Riwayat siswa (HAL-LAP-06); R2: Rekap semua kelas (HAL-LAP-08), Rekap rapor (HAL-LAP-09), Flyer kehadiran (HAL-LAP-10) |
| Siswa | Data siswa (HAL-MD-04); Import siswa (HAL-MD-14); Foto massal (HAL-MD-15); Penempatan kelas (HAL-MD-12); Akun siswa (HAL-AKN-05); Atribut tambahan (HAL-MD-16); R3: Cetak kartu (HAL-KRT-01) |
| Sekolah | Identitas sekolah (HAL-MD-01); Tahun ajaran (HAL-MD-02); Kelas dan wali kelas (HAL-MD-03); Pola mingguan (HAL-PRS-01); Jadwal khusus (HAL-PRS-02); Libur (HAL-PRS-03); Batas mundur (HAL-PRS-09) |
| Informasi (R3) | Jadwal pelajaran (HAL-INF-02); Mata pelajaran (HAL-INF-01); Pengumuman (HAL-INF-04) |
| Notifikasi WA (R2) | Pengaturan WA (HAL-WA-01); Outbox WA [failed count] (HAL-WA-02); Pesan ditahan [active holds] (HAL-WA-03) |
| Akun dan stasiun | Akun staf (HAL-AKN-04); Status stasiun [highlighted count] (HAL-KIO-02); Log aktivitas (HAL-AKN-09); Pemeriksaan sistem (HAL-AKN-07) |

Account menu: "Ganti password", "Logout". R1 menu per role (`docs/09` §4.1):

| Screens | Staf | Wali kelas | Guru piket | Guru BK | Pimpinan | Admin |
|---|---|---|---|---|---|---|
| Dashboard | Yes | Yes | Yes | Yes | Yes | Yes |
| Kelas saya | — | Yes | — | — | — | (if also homeroom) |
| Class attendance list | — | Yes | Today | Yes | Yes | Yes |
| Manual attendance, per-class emergency attendance | — | Yes | Yes | Yes | — | Yes |
| Today's schedule, emergency mode, flagged scans | — | — | Yes | — | — | Yes |
| Attendance change log | — | Yes | Yes | Yes | Yes | Yes |
| Pending requests, leave input | — | Yes | Yes | Yes | — | Yes |
| Leave list; bulk dispensation | — | Yes | Yes | Yes | View | Yes |
| Class recap, student history | — | Yes | — | Yes | Yes | Yes |
| Student data | — | Yes | Yes | Yes | Yes | Yes |
| Student accounts | — | Yes | — | — | — | Yes |
| Import, bulk photos, placement, extra attributes, "Sekolah" group, staff accounts, activity log, system check | — | — | — | — | — | Yes |
| Station status | — | — | Yes | — | — | Yes |

### 2.4 Student portal menu

Riwayat (own history, HAL-LAP-07) · Izin (own requests, HAL-IZN-01) · Akun (read-only profile, change password, logout; HAL-AKN-08) · R3: Jadwal (HAL-INF-02), Pengumuman (HAL-INF-04) (`docs/09` §4.2).

## 3. Provisions that apply to every feature

From `docs/04` §4 (RECOMMENDATION unless labeled). Features below do not repeat these.

| Topic | Rule |
|---|---|
| Rights and scope (§4.1) | Server checks right (`HA-*`) and scope on every request, kiosk included; hidden buttons are not a substitute. Denials use a generic message that does not reveal whether data exists; out-of-scope students do not appear in search. Per-student data scope = the student's class **today** (a moved student is visible to the new wali kelas for all dates). Class lists and recaps = students placed in the class **on the displayed date** (BR-REK-05). |
| Batas mundur (§4.2, BR-MUN-*) | Date T is allowed if today − N ≤ T ≤ today; N default 7 (DECISION), range 0–31 (RECOMMENDATION). Admin is never limited (BR-MUN-03). For ranges, every affected past date must be inside. Forms show the allowed range; rejections state why. Per-feature table: FS-PRS-10. |
| Mandatory reason (§4.3) | Required for manual attendance and its cancellation, correction and its deletion, today's-schedule change, emergency on/off, leave decision change, request rejection (note). Manual-attendance reasons come from a fixed list (BR-KOR-04: lupa kartu, kartu rusak, QR tidak terbaca, kiosk terganggu, tiba setelah sesi masuk ditutup, pulang karena sakit, pulang dengan izin, darurat, lainnya + note). 5–255 chars; leave notes, verification notes, decision-change reasons up to 500. Correction reasons and verification notes are visible to the student (DECISION). |
| Attendance change log (§4.4, BR-KOR-10) | Every attendance-affecting action writes an entry: type, student, affected date(s), old data, new data, reason, actor (or "system"), time. Bulk actions write one entry per student with a shared group marker. Entries are immutable. Other logs: student-data log (WA number, photo, active period, placement, other fields) and activity log (logins, password resets, roles, station accounts, settings, imports, server-rejected scans, attachment access, exports). |
| Recompute (§4.5, BR-STS-06) | Daily status and check-out events are recomputed automatically whenever a source changes (sync, flagged-scan review, manual attendance, correction, leave approval/change, any time rule or calendar change, active period or placement change, emergency on/off) and on time triggers (session close, emergency auto-end). Results are stored as a copy; the parts that depend on "now" (belum hadir vs Alpa today, today's "tidak scan pulang") are derived at read time (DECISION, `docs/06` §11). |
| Concurrent edits (§4.6) | Save is rejected if the record changed since the form opened; the latest data, who changed it, and when are shown. State-dependent actions (e.g. verifying a still-pending request) re-check state on save. First decision wins (BR-IZN-08). |
| Confirmation (§4.7) | Bulk actions, password-generating actions, and actions changing many students' status require a confirmation screen stating the impact (e.g. number of accounts). |
| Time (§4.8) | Times compared to the second: with late limit 07.00, 07.00.59 is still Hadir (BR-JAM-04). |
| Uploads (§4.9, `docs/12` SEC-49) | Photos, attachments, import files are private and served only after a rights check; school logo may be public. Photos and logo: JPG/PNG/WebP ≤ 10 MB, ≤ 24 MP. Attachments: JPG/PNG/WebP/PDF ≤ 10 MB each, max 3. Import: XLSX/CSV ≤ 5 MB, ≤ 2,000 data rows. Bulk photos: ≤ 100 MB per upload, ≤ 100 files, or one ZIP ≤ 2,000 entries. File type is detected from content; images are re-encoded to strip metadata (GPS); PDFs stored as-is (DECISION, Session 9). |
| Dates before go-live (§4.10) | Dates before the configured go-live date have no status: manual attendance, corrections, leave input, requests, and bulk dispensation for them are rejected; reports show "Pencatatan kehadiran dimulai <tanggal go-live>"; scans on those dates are stored but create no status (e.g. dress rehearsal) (RECOMMENDATION, Session 10). |

## 4. Feature catalog

Format per feature: purpose · actors and rights · main flow · rules and edge cases · pages · AC · traceability. Status is DECISION for the core of each feature unless stated; detail rows are mostly RECOMMENDATION (`docs/04` §1).

### 4.1 AKN — Accounts and access

#### FS-AKN-01 Login and logout (R1)
- **Purpose:** every account type logs in on one login page, lands in its own area, and logs out safely.
- **Actors:** all account types (`HA-AKN-01`); station accounts only log in (logout happens from the kiosk, FS-KIO-01).
- **Flow:**
  - Identify the account by login identity: NISN for students, username for staff and stations. Staff/station usernames are never all digits, so they cannot collide with an NISN.
  - On match with an active account: create a session. If a password change is pending, only the change-password screen opens.
  - Otherwise redirect: staff → dashboard, student → own history, station → scan screen. Opening another area redirects to the account's own home.
- **Rules and edge cases:**
  - One generic failure message for unknown identity, wrong password, inactive account, or student account without a password: "NISN/username atau password salah." (`docs/11` §5.1).
  - Login throttling (DECISION, `docs/12` SEC-08–SEC-11), applied even if the identity does not exist; while locked, a correct password is also refused: 5 failures per identity in 15 min → lock ~15 min; 20 in 24 h → lock ~24 h; 100 per IP in 15 min → IP lock ~15 min.
  - Unlocking: admin can unlock staff, student, and station accounts; wali kelas can unlock own-class students. IP locks cannot be lifted in the app.
  - Session lifetime for staff and students: 8 h of inactivity or 7 days since login, whichever comes first. The session survives browser close; background refreshes do not count as activity (DECISION). Station login lasts 90 days since last contact (DECISION, `docs/07` ARS-30).
  - Deactivating an account ends its session on the next request. After a session expiry, the user returns to the page they were on after re-login (not for the kiosk).
- **Out of scope:** self-service reset, SSO, two-factor, "remember me".
- **Pages:** HAL-AKN-01 (login), HAL-AKN-02 (logout). **AC:** AC-AKN-01-01…08. **FR:** FR-AKN-01, FR-AKN-04, NFR-07, NFR-08. **UF:** UF-20.

#### FS-AKN-02 Change password (R1)
- **Purpose:** users change their own password, including the forced change after an initial or reset password.
- **Actors:** staff and students (`HA-AKN-01`); station passwords are only replaced by admin (FS-AKN-04).
- **Flow:** validate → store new hash → clear "must change" flag → a "belum aktif" (not yet active) student account becomes "aktif" → end all other sessions of that account (current one continues with a new session ID) → go to area home.
- **Rules:** password 8–64 chars; must not be on a common-password list; must not contain NISN, username, or birth date; no composition rules (DECISION, `docs/12` SEC-03). 5 wrong old passwords in a row in one session end that session; each counts as a failed login. During the forced change right after login, the old-password field is not shown (`docs/09` HAL-AKN-03).
- **Out of scope:** reuse history beyond the current password; strength meter.
- **Pages:** HAL-AKN-03. **AC:** AC-AKN-02-01…05. **FR:** FR-AKN-04, FR-AKN-06. **UF:** UF-20.

#### FS-AKN-03 Staff accounts and roles (R1)
- **Purpose:** admin creates and manages staff accounts and their roles. Every teacher and staff member gets an account in R1.
- **Actors:** admin (`HA-AKN-02`). The first admin is created at install via a command-line tool, which can also recover access if the only admin forgets the password (DECISION, `docs/07` ARS-49).
- **Flow:**
  - Add: the system generates a random 12-char initial password (lowercase letters and digits, no look-alike characters), shows it once, and forces a change at first login.
  - Edit name, username, and roles; role changes apply from the user's next request.
  - List shows name, username, roles, homeroom class(es), status, and last login.
  - Deactivate / reactivate; reset password (new random password shown once, forced change); unlock login.
- **Rules:**
  - There is always at least one active admin: the system refuses to remove the Admin role from, or deactivate, the last active admin ("Harus ada minimal satu admin aktif.").
  - An admin cannot deactivate their own account. `docs/11` §5.1 also forbids removing the Admin role from one's own account.
  - Staff accounts are never deleted. Deactivating a wali kelas keeps the class assignment; the class list flags classes whose homeroom teacher is inactive.
  - Username: 3–30 chars, not all digits, unique (`docs/11` VAL-20, RECOMMENDATION).
- **Out of scope:** new roles or editable permissions; bulk staff import; deletion.
- **Pages:** HAL-AKN-04. **AC:** AC-AKN-03-01…06. **FR:** FR-AKN-02, FR-AKN-06–FR-AKN-08. **UF:** UF-04, UF-21.

#### FS-AKN-04 Station accounts (R1)
- **Purpose:** one station account per gate laptop (DECISION).
- **Actors:** admin (`HA-AKN-03`, `HA-KIO-02`).
- **Flow:**
  - Add: random 12-char password shown once; no forced change.
  - Replace credentials: new password, the station's login ends; unsynced scans stay on the laptop and are sent after re-login.
  - Deactivate: the screen first shows last sync time and last-reported unsynced count. If that count is > 0 or the station has not reported today, a warning says unsynced scans will be lost; admin may still confirm (e.g. stolen laptop).
  - A kiosk that learns its account is inactive wipes students, photos, and scans from the laptop (R-07). Reactivation makes the kiosk reload from scratch.
  - Unlock login.
- **Rules:**
  - One active login per station account: the latest login wins; the previous laptop must log in again at its next contact; its unsynced scans stay stored; the switch is logged (DECISION, `docs/12` SEC-19).
  - A station account can open only the kiosk, and admins do not open the kiosk with a staff account.
- **Pages:** HAL-KIO-02 (station status, station accounts, petugas PIN). **AC:** AC-AKN-04-01…05. **FR:** FR-AKN-02, FR-AKN-03. **UF:** UF-06.

#### FS-AKN-05 Student accounts and account slips (R1)
- **Purpose:** every active student has an account (username = NISN); initial passwords are handed out on printed slips per class.
- **Actors:** system creates accounts. Admin (all) and wali kelas (own class) view account status (`HA-AKN-06`), print slips (`HA-AKN-05`), reset passwords, and unlock logins (`HA-AKN-04`).
- **Flow:**
  - Creation: adding or importing a student creates an account with no usable password, status "belum aktif". Deactivating the student deactivates the account and ends its sessions; reactivating restores the previous account status. Correcting an NISN changes the username.
  - Slips: choose a class and students (not-yet-active accounts, preselected) → confirmation states how many accounts get a new password and that older slips become invalid → random 8-char password per account (31-character alphabet without look-alikes), flagged must-change → print-ready page (8 slips per A4 page). Each slip holds name, NISN, class, initial password, app address, first-login instructions, and school identity.
  - The slip page is shown once; passwords are never stored for re-display and slips are not stored. Already-active accounts are untouched.
  - Single reset: new random password, must-change flag, one-student slip; account status unchanged.
  - Unlock: clears the lock without changing the password.
- **Edge cases:** all accounts in the class already active → "Semua akun di kelas ini sudah aktif." and no slips; reset of an inactive account refused; a slip page closed before printing → print again, which generates new passwords.
- **Out of scope:** sending passwords by WA or email; students changing their username.
- **Pages:** HAL-AKN-05, HAL-AKN-06. **AC:** AC-AKN-05-01…06. **FR:** FR-AKN-05–FR-AKN-07. **UF:** UF-05, UF-07, UF-21.

### 4.2 MD — Master data

#### FS-MD-01 School identity (R1)
- **Purpose:** admin sets the official school name, address, and logo; the product name "Spensada" is fixed (DECISION, OQ-01).
- **Actors:** admin (`HA-MD-09`).
- **Behavior:**
  - Changes apply immediately.
  - Identity shows on the login page, panel and portal headers, slips, and the kiosk; later also on flyers, the public page, and cards.
  - A privacy notice shows on the login page and in the portal.
- **Edge cases:** identity not set → only "Spensada" is shown and the admin dashboard shows a setup reminder; an invalid logo is rejected while other fields still save.
- **Out of scope:** themes; multiple schools.
- **Pages:** HAL-MD-01. **AC:** AC-MD-01-01…02. **FR:** FR-MD-08. **UF:** UF-01.

#### FS-MD-02 School years and semesters (R1)
- **Purpose:** admin manages school years, each with exactly two semesters, and marks exactly one year active.
- **Actors:** admin (`HA-MD-01`).
- **Flow:**
  - Create a year with its two semesters.
  - Activate: only when today is inside its date range. The confirmation explains the effects: wali kelas rights move to the new year's assignments; dashboard, class attendance, and kiosk use the new classes; the old year's recaps and histories stay viewable.
- **Rules and edge cases:**
  - Dates outside every semester are not school days (BR-KAL-05). Changing semester dates asks for confirmation listing the dates that drop out, then recomputes and logs.
  - A year can be deleted only if it has no classes. Overlapping ranges or semesters outside the year are rejected.
  - With no active year, the kiosk has no school days and the dashboard shows "Belum ada tahun ajaran aktif".
- **Out of scope:** more than two semesters.
- **Pages:** HAL-MD-02. **AC:** AC-MD-02-01…03. **FR:** FR-MD-01. **UF:** UF-01, UF-08.

#### FS-MD-03 Classes (rombel) and homeroom teachers (R1)
- **Purpose:** classes per school year, each with at most one wali kelas.
- **Actors:** admin (`HA-MD-02`).
- **Rules:**
  - List shows name, grade, wali kelas, and student count; it flags classes without a wali kelas or with an inactive one. Grades are fixed: 7, 8, 9.
  - Assigning or changing a wali kelas takes effect immediately: rights move to the new teacher. Homeroom rights come only from classes of the active year. One teacher may lead several classes.
  - A class can be deleted only if it never had placements. Its grade is locked once it has placements (DECISION, Session 6).
  - Rejected: duplicate class name in the same year; assigning an inactive account.
- **Out of scope:** co-homeroom teachers, rooms, majors.
- **Pages:** HAL-MD-03. **AC:** AC-MD-03-01…02. **FR:** FR-MD-02. **UF:** UF-01, UF-08.

#### FS-MD-04 Student data (R1)
- **Purpose:** admin manages students; admin and wali kelas maintain the parent WhatsApp number; every change is logged.
- **Actors:** admin adds, edits, deactivates (`HA-MD-03`). Profile: admin, guru piket, guru BK, pimpinan (all), wali kelas (own class), student (self) (`HA-MD-05`). WA number: admin (all), wali kelas (own class) (`HA-MD-06`). Student-data log: admin, guru BK, pimpinan (all), wali kelas (own class) (`HA-MD-10`).
- **Data:** required NISN (unique, exactly 10 digits, stored as text) and full name; optional NIS (unique), gender, birth date, address, parent/guardian name, parent WA number, photo, and extra attributes (FS-MD-09). A filled WA number is validated and normalized to the `62…` form (DECISION, Session 4b).
- **Flow:**
  - Add: creates the student, the initial placement, and a not-yet-active account. The kiosk recognizes the student after its next data load.
  - Edit: correcting an NISN also changes the username and warns that the card QR must carry the new NISN (C-04).
  - Deactivate: last active date (default today, not in the future) plus a reason: lulus (graduated), pindah sekolah (transferred), keluar (dropped out), meninggal dunia (deceased), salah input (entered by mistake), lainnya (other, with a note) (DECISION, Session 5). Effects: no status after that date (recomputed); account deactivated; dropped from the kiosk at next load; history kept.
  - Reason "salah input", or a period that has not started yet, cancels the whole active period: the student has no status on any date of it (DECISION, Session 6).
  - Reactivate: a new start date and a placement create a new active period; old periods are kept (BR-KAL-06).
- **List and profile:** search by name or NISN; filters for class, status, "tanpa nomor WA" (no WA number), and "tanpa foto" (no photo); such students are flagged. Admins also see students who are active but have no class. Students see their own profile read-only.
- **Log:** WA changes with old and new value, photo replacements, active-period, NISN, and other field changes (FR-MD-09).
- **Out of scope:** students editing their own data; deleting students (wrong entries are deactivated).
- **Pages:** HAL-MD-04…HAL-MD-08, HAL-MD-10, HAL-MD-17, HAL-AKN-08. **AC:** AC-MD-04-01…07. **FR:** FR-MD-03, FR-MD-09. **UF:** UF-07.

#### FS-MD-05 Placing students in classes (R1)
- **Purpose:** place students into classes per school year, including mid-year moves and promotion, without breaking history.
- **Actors:** admin (`HA-MD-03`).
- **Rules:**
  - A student is in at most one class on any date; placements carry start and end dates (NFR-14).
  - Mid-year move: the old placement ends the day before the new start; old-class history stays intact (BR-REK-05).
  - Past-dated placements are allowed and recompute the affected dates.
- **Promotion (UF-08):** choose a source class (old year) and a target class (new year) → all active students are preselected → untick students who repeat or graduate → confirm → placements start on the new year's start date. Graduating grade-9 students are deactivated via FS-MD-04.
- **Placement import** (DECISION, Session 5): for reshuffling classes. See §5.5.
- **Rejected:** overlapping placements; student not active on the start date; start date outside the target class's school year.
- **Out of scope:** automatic promotion; inter-school transfers.
- **Pages:** HAL-MD-11, HAL-MD-12, HAL-MD-13. **AC:** AC-MD-05-01…04. **FR:** FR-MD-04. **UF:** UF-07, UF-08.

#### FS-MD-06 Student import (R1)
- **Purpose:** add many students at once from XLSX or CSV with per-row validation.
- **Actors:** admin (`HA-MD-04`).
- **Flow:**
  - Download the template; it includes active extra-attribute columns.
  - Upload: every row is validated without saving.
  - Preview: count of valid rows, count of valid rows without a WA number, failed rows with reasons (downloadable as CSV).
  - Confirm: all valid rows are saved in one transaction (student, active period, placement, not-yet-active account). On a server error nothing is saved.
  - Summary: created count and skipped count. The uploaded file is kept only during the import.
- **Rules:**
  - Rows whose NISN already exists (active or inactive) fail with the owner's name; import only adds new students (DECISION, Session 5).
  - All rows failing → nothing saved. A wrong format or wrong columns, or a file over the limits, is rejected before row validation. An abandoned preview saves nothing.
  - File rules: §5.4.
- **Out of scope:** updating existing students; photos via spreadsheet; staff import.
- **Pages:** HAL-MD-14. **AC:** AC-MD-06-01…06 (incl. NISN that lost leading zeros, empty WA allowed, > 2,000 rows rejected). **FR:** FR-MD-05, FR-AKN-05. **UF:** UF-02.

#### FS-MD-07 Single student photo (R1)
- **Purpose:** upload or replace one student's photo.
- **Actors:** admin (all) and wali kelas (own class) (`HA-MD-07`).
- **Behavior:**
  - Resized to the standard size (max 600×800 px) plus a kiosk size (300×400) and a list thumbnail (120×160) (DECISION, Sessions 6–7).
  - Stored privately with metadata stripped. Replacement is logged (actor, time).
  - The kiosk shows the new photo after its next data load.
- **Edge cases:** an invalid file keeps the old photo; a student without a photo shows a placeholder and is flagged "tanpa foto".
- **Out of scope:** in-browser crop; webcam capture in the panel.
- **Pages:** HAL-MD-09. **AC:** AC-MD-07-01…02. **FR:** FR-MD-06, FR-MD-09. **UF:** UF-03.

#### FS-MD-08 Bulk student photos (R1)
- **Purpose:** upload many photos and match each to a student by NISN in the file name.
- **Actors:** admin (`HA-MD-08`).
- **Flow:**
  - Upload several files or one ZIP.
  - Preview groups the files: matched (incl. "replaces existing photo"); unmatched (NISN not found or bad name format); duplicates for the same NISN (all skipped); invalid image or over size/pixel limits.
  - Confirm: matched photos are resized and saved in steps with a progress display; one student-data log entry per student; a downloadable result summary.
- **Edge cases:** no matching file → nothing saved; size, file-count, or ZIP limits exceeded → rejected with a suggestion to split.
- **File rules:** §5.6.
- **Out of scope:** matching by student name.
- **Pages:** HAL-MD-15. **AC:** AC-MD-08-01…03. **FR:** FR-MD-07, FR-MD-09. **UF:** UF-03. **Endpoint behavior:** EP-MD-02 processes the confirmed batch step by step and reports progress (`docs/10`).

#### FS-MD-09 Extra student attributes (R1)
- **Purpose:** admin defines extra student fields (e.g. religion, previous school) without code changes (DECISION, Session 5).
- **Actors:** admin defines them (`HA-MD-11`) and fills values with student data or import (`HA-MD-03`, `HA-MD-04`); viewing follows profile rights (`HA-MD-05`).
- **Definition:** label, code, type, required or not, order; the type can be a choice list.
- **Rules:**
  - Active attributes appear on the student form, the profile, and as import template columns (header = code).
  - Values are validated by type. Required attributes are enforced on add, edit, and import; existing students are only forced when next edited.
  - Hiding removes an attribute from forms, profile, and template but keeps the values.
  - Deletion only if no student has a value; a used choice option cannot be deleted. The type cannot change once values exist. Codes must be unique and must not equal a built-in column header.
  - Never used by attendance logic, recaps, or report filters (DECISION). Not loaded to the kiosk (RECOMMENDATION). Included in the student data export (LP-06).
  - Value changes go to the student-data log; definition changes go to the activity log.
- **Out of scope:** attributes for staff or classes; file attributes; health or other sensitive personal data (the admin guide forbids it, `docs/12` SEC-64).
- **Pages:** HAL-MD-16 (plus fields on HAL-MD-05/07). **AC:** AC-MD-09-01…03. **FR:** FR-MD-10. **UF:** UF-07.

### 4.3 KIO — Kiosk and scan stations

The kiosk is the only client-side application. It is **local-first** (DECISION): scans are validated and stored on the laptop first and sent to the server by sync (`docs/01` §3.3). Kiosk API behavior is in `docs/10` §5 (EP-KIO-01…04); the technical mechanism is in `docs/07` §6.

#### FS-KIO-01 Load kiosk data (R1)
- **Purpose:** keep on the laptop everything needed to validate scans, so scanning works offline, including after the browser or laptop restarts offline (FR-KIO-09).
- **Actors:** station account (`HA-KIO-01`); petugas press kiosk buttons without their own login (`docs/02` §9).
- **When data loads:** at kiosk start when online; on "Muat ulang data" (reload data); automatically in the background when a sync reply shows that server data changed (new student, new photo, changed today's schedule).
- **Contents (EP-KIO-01):** active students (NISN, name, current class and grade, kiosk-size photo downloaded only when changed, EP-KIO-02); weekly pattern, special schedules, today's schedule, and holidays for today plus 14 days ahead (DECISION); school identity and station name; server time; the hash of the petugas PIN, so the PIN can be checked offline.
- **Data minimization:** no WA numbers, leave data, history, or inactive students (R-07).
- **Atomic replace:** new data replaces old data only after it has loaded completely. On failure the old data stays in use and a message is shown (E4).
- **Ready screen:** connection, time of last data load, student count, unsynced count, WIB clock, station name.
- **Edge cases:**
  - Data older than 3 days (72 h) → warning, still usable. Today outside the loaded rule range → weekly pattern used with a warning; the server re-evaluates anyway.
  - Never loaded and offline → scanning disabled ("Data belum dimuat. Hubungkan ke internet."). Weekly pattern incomplete → scans refused ("Aturan jam belum diatur. Hubungi admin.").
  - Station login expired, or the account logged in on another laptop → re-login requested; data and scans kept. Account inactive → local data wiped.
  - Storage full → petugas warning; a scan is never shown as successful if it was not saved.
- **Petugas PIN** (DECISION, Session 9, `docs/12` SEC-21–SEC-22):
  - One 6-digit PIN for all stations, set by admin; the kiosk uses a new PIN after its next data load.
  - The PIN is required for station logout and for wiping local data. Full screen, reload data, and "sync now" need no PIN. Wiping because the account was deactivated needs no PIN.
  - 5 wrong PINs lock the petugas menu for 5 min; the counter survives page reloads (RECOMMENDATION).
  - PIN not set → banner "PIN petugas belum diatur. Hubungi admin." and a plain confirmation instead.
  - Logout keeps unsynced scans; they are sent after the same station account logs in again.
  - Wiping local data is refused while unsynced scans exist (except for deactivation). Scans in error state may be wiped because the server has already logged every rejected scan.
- **First setup (UF-06):** the kiosk asks for camera permission and persistent local storage; it is installed as a browser app so that persistent storage is granted; if persistent storage is denied, it warns about the data-loss risk (NFR-03).
- **Out of scope:** loading only some classes (every station loads all active students).
- **Pages:** HAL-KIO-01. **AC:** AC-KIO-01-01…07. **FR:** FR-KIO-01, FR-KIO-06, FR-KIO-09, NFR-03. **UF:** UF-06, UF-09.

#### FS-KIO-02 Scan and feedback (R1)
- **Purpose:** the student scans the card; the kiosk validates locally, shows the result, and stores the scan, with no button presses by the student.
- **Input:** card QR via webcam; QR content is the plain NISN (CONFIRMED). A USB QR scanner acting as a keyboard is also accepted (RECOMMENDATION). The kiosk tells scanner input from manual typing by the keystroke interval; there is no manual NISN field (`docs/07` ARS-26).
- **Scan time:** laptop clock + measured offset to the server clock, in WIB (BR-SCN-07; clock handling below).
- **Validation order** (BR-SCN-01); the first failing check rejects the scan and nothing is recorded:
  1. Today is a school day and the time is inside the check-in window or the check-out window (BR-JAM-03, BR-JAM-06). The window decides the type, check-in or check-out; scan order does not.
  2. The NISN exists among the active students on this laptop (BR-SCN-02). QR content that is not 10 digits is rejected first as "QR tidak dikenali".
  3. Today is a school day for that student: no holiday for their grade or class (BR-KAL-05).
  4. This laptop has no scan for this student, of the same type, today (BR-SCN-03).
- **Provisional status:** check-in up to and including the late-limit minute → Hadir, after it → Terlambat (BR-JAM-04); check-out before the end-of-day time → "pulang lebih awal" (early leave), otherwise "pulang" (BR-JAM-05). The server's evaluation is final (FS-KIO-04).
- **Feedback:**
  - Within 1 s of reading the QR (NFR-01): photo, name, class, type, status, and time, plus a sound. Recorded and duplicate results show for 3 s, rejections for 6 s.
  - Three sounds: success (also for Terlambat and early leave), warning (duplicate), error (rejection) (DECISION, Session 7).
  - The same NISN is ignored for 5 s after a result, so a card held in front of the camera does not trigger "already recorded" (DECISION).
  - A new card read while a result is showing replaces it immediately, so the queue never waits.
- **Storage:** each scan is stored with a unique ID, NISN, type, kiosk status, corrected scan time, raw laptop time, the offset used, station, and recording account; the unsynced counter goes up. Success is shown **only after** the scan is safely stored.
- **Special cases:**
  - Check-out without a check-in on this laptop is shown like a normal check-out; the server decides and flags it (BR-SCN-10, DECISION Session 4b).
  - The kiosk knows nothing about leave: students on leave can still scan, and the server decides (BR-STS-03). Everything works identically offline. Camera unavailable → message for the petugas; the USB scanner still works.
- **Final screen texts** (title / detail, `docs/08` §7.3, RECOMMENDATION wording):

  | Situation | Title | Detail |
  |---|---|---|
  | On time | HADIR | Masuk · 06.52 |
  | Late | TERLAMBAT | Masuk · 07.05 |
  | Check-out | PULANG | Pulang · 13.05 |
  | Early leave | PULANG LEBIH AWAL | Pulang · 12.40 |
  | Duplicate | SUDAH TERCATAT | Kamu sudah tercatat masuk pukul 06.52. |
  | Not an NISN | QR TIDAK DIKENALI | Pakai kartu OSIS kamu. Bila tetap gagal, temui guru piket. |
  | Unknown NISN | KARTU TIDAK TERDAFTAR | Temui guru piket. |
  | Before window | SCAN MASUK BELUM DIBUKA | Scan masuk dibuka pukul 06.00. |
  | After check-in closes | SESI MASUK SUDAH DITUTUP | Temui guru piket. |
  | After check-out closes | SESI PULANG SUDAH DITUTUP | Sesi pulang ditutup pukul 17.00. |
  | No school day | BUKAN HARI SEKOLAH | Hari ini bukan hari sekolah. |
  | Student on holiday | KAMU SEDANG LIBUR | Holiday note, e.g. "Tingkat 9 libur hari ini: pasca-asesmen." |
  | Save failed | SCAN TIDAK TERSIMPAN | Panggil petugas. |

- **Out of scope:** webcam snapshot; blocking specific cards (BR-SCN-09; a lost card keeps working, R-02); leave warnings at the kiosk.
- **Pages:** HAL-KIO-01. **AC:** AC-KIO-02-01…12. **FR:** FR-KIO-02–FR-KIO-06, FR-KIO-09, FR-PRS-08, NFR-01. **UF:** UF-10, UF-14.

**Kiosk clock handling** (`docs/07` ARS-27, ARS-28; BR-SCN-07, BR-SCN-08):

| Aspect | Rule | Status |
|---|---|---|
| Offset measurement | Every server reply carries server receive and send times. The kiosk computes offset = ((t2 − t1) + (t3 − t4)) / 2 and keeps the measurement with the shortest net round trip. | RECOMMENDATION |
| Anchor | After measuring, kiosk time = server time at measurement + elapsed time from a monotonic clock, so a manual change of the laptop clock does not move scan times. Jumps > 2 s are detected and reported as "jam laptop berubah"; after sleep the kiosk falls back to laptop clock + last offset. | RECOMMENDATION |
| WIB | Computed as UTC + 7 h, never from the OS time zone; the scan date is the WIB date of the corrected time. | DECISION (WIB) |
| Opened offline | Uses the last stored offset, shows "jam belum dicek hari ini" until re-measured, and warns the petugas if the corrected time is earlier than the last stored scan or contact. Scans are still accepted. | DECISION |
| Server check | Each sync carries the current laptop time. The server stores the measured offset per station and flags scans whose offset differs by more than 2 min (tolerance: DECISION). | DECISION (tolerance); RECOMMENDATION (method) |

#### FS-KIO-03 Sync from the kiosk (R1)
- **Purpose:** send unsynced scans automatically and report kiosk health.
- **Actors:** station account (`HA-KIO-01`); petugas can press "Sinkron sekarang" (sync now).
- **Flow (EP-KIO-03):**
  - While online, the kiosk sends unsynced scans every 5 s, at most 100 per request. With nothing to send, it still contacts the server every 60 s (DECISION, Session 6).
  - Every contact reports the unsynced and error-scan counts, current laptop time, loaded data version and load time, kiosk code version, and persistent-storage state (DECISION, Session 8, for the last two).
  - The server replies with accepted IDs (including IDs it already had), rejected IDs with reasons, server time, current data version, and account status.
  - The kiosk marks accepted scans synced and lowers the counter; a changed data version triggers a background reload. Failed requests are retried with growing delays (5, 10, 20, 40, then 60 s). Unanswered scans stay unsynced; resending is safe because the server is idempotent (BR-SCN-05).
  - Synced scans are kept until the end of the day for the local duplicate check, then removed. Unsynced scans are never deleted automatically.
  - The screen shows connection, unsynced count, and last successful sync. Closing the tab with unsynced scans triggers a browser warning.
- **Edge cases:**
  - Offline: scanning continues and sync resumes on reconnect. Login expired: sync stops, re-login requested, scans kept. Account inactive: local data wiped.
  - Scans the server rejects as malformed stay on the laptop as "error" scans, counted separately in station status. They are resent once each time the kiosk code version changes, because the cause is usually a fixed bug.
  - End of day still offline: the laptop may be shut down and the petugas tells the guru piket; sync runs when back online.
  - Rate-limited: the kiosk waits as instructed; after 5 min a banner shows "Server membatasi kiriman. Scan tetap tersimpan." API version no longer served: banner asking to close and reopen the kiosk; scanning continues (`docs/10` §5.2).
- **Out of scope:** kiosk-to-kiosk sync; a kiosk receiving other stations' scans. The local duplicate check uses only this laptop's scans; the server merges all stations.
- **Pages:** HAL-KIO-01. **AC:** AC-KIO-03-01…05. **FR:** FR-KIO-07–FR-KIO-09, NFR-03, NFR-04. **UF:** UF-11.

#### FS-KIO-04 Server-side sync acceptance (R1)
- **Purpose:** accept every scan exactly once, re-evaluate it with server rules, merge all stations, and update statuses.
- **Actors:** station account; only a logged-in, active station whose current login is valid. A laptop whose account has since logged in elsewhere is refused. The server never trusts kiosk evaluations (`docs/12` SEC-18–SEC-20).
- **Flow:**
  1. A new scan ID is stored as received, with the receive time. A known ID is just acknowledged as accepted (idempotent, NFR-04).
  2. The student is found by NISN. An unknown NISN is stored as "rejected: unknown NISN", is not used, and is still acknowledged as accepted (it is not malformed).
  3. The scan is re-evaluated with the server's time rules and calendar for that date (BR-JAM-11). On disagreement the server result wins.
  4. The scan is flagged for review in the four BR-SCN-08 cases, then merged and statuses are recomputed (steps 5–6 below).

     | Flag case | Used while unreviewed? |
     |---|---|
     | Scan time more than 2 min ahead of server time on receipt | Yes |
     | Kiosk offset differs > 2 min from the server-measured offset | Yes |
     | Outside the window or not a school day for the student, by server rules (re-checked whenever the rules for that date change) | No |
     | Received later than batas mundur after the scan date | Yes |

  5. Merge (BR-SCN-03, BR-SCN-04, DECISION): per student, date, and type, the earliest **used** scan is the candidate; other scans are kept with result "ganda" (duplicate). Check-in = earliest of used check-in scans and non-cancelled manual check-ins; same for check-out.
  6. Affected statuses are recomputed. A scan arriving after midnight still corrects its own date (UF-11 E6).
  7. Station status is updated: contact and sync times, unsynced and error counts, clock offset, data version and load time, code version, and storage state.
- **Edge cases:**
  - Malformed single scan (bad ID, NISN not 10 digits, wrong type or status, impossible times, recorded by another station account) → only that scan is rejected with a reason; it is logged once in the activity log (`scan_ditolak_server`), and resends do not log again.
  - Missing or invalid top-level request fields → the whole request is rejected.
  - Per-station rate limit: 120 requests per minute for data load and sync combined (RECOMMENDATION, to be load-tested).
- **Out of scope:** changing scan times on the server; WA messages (R2).
- **AC:** AC-KIO-04-01…07. **FR:** FR-KIO-10, FR-KIO-11, NFR-04, NFR-07, NFR-09. **UF:** UF-11.

#### FS-KIO-05 Station status (R1)
- **Purpose:** monitor every station, above all unsynced scans.
- **Actors:** admin and guru piket (`HA-KIO-02`).
- **Shown per station:** name and account status; last contact and last sync; last-reported unsynced and error-scan counts; last clock offset; last data load; scans accepted today; kiosk code version; persistent-storage state.
- **Highlighted, with the reason, when:** the last report today still has unsynced scans; no contact for more than 10 min during today's scan window (DECISION); clock offset beyond tolerance; error scans exist; persistent storage is not active. An outdated code version gets a "Versi lama" (outdated) tag, not a highlight.
- **Dashboard:** holders of `HA-KIO-02` see a short alert when any station is highlighted. The list refreshes automatically (EP-KIO-05).
- **R2 definition:** a station counts as synced when its last report today has no unsynced scans. A station that has not reported today does not hold back messages (BR-WA-02 condition 3).
- **Edge cases:** no stations → "Belum ada stasiun scan." with an add link for admin; no contact today → "belum ada kontak hari ini".
- **Out of scope:** remote control of kiosks.
- **Pages:** HAL-KIO-02, dashboard alert on HAL-LAP-01. **AC:** AC-KIO-05-01…03. **FR:** FR-KIO-12. **UF:** UF-06, UF-11, UF-13.

#### FS-KIO-06 Review of flagged scans (R1, whole feature RECOMMENDATION)
- **Purpose:** decide on scans flagged during sync.
- **Actors:** admin (all) and guru piket (today only) (`HA-KIO-03`).
- **Flow:**
  - List of pending flagged scans (filter by date, station, reason). Detail: student with photo, scan time, raw laptop time, offset, receive time, station, flag reason, and whether the scan is used meanwhile.
  - Accept → the scan is used under the merge rules; Reject → not used. Several scans with the same reason can be decided at once. Status is recomputed, the decision logged; the pending count appears on the dashboard.
- **Rules:** a rejection needs a note; decisions are final (later fixes go through manual attendance or correction); a scan already reviewed by someone else is refused with that decision and the reviewer's name; guru piket cannot open past dates.
- **Pages:** HAL-KIO-03. **AC:** AC-KIO-06-01…03. **FR:** FR-KIO-11. **UF:** UF-11 E4.

### 4.4 PRS — Attendance rules and status

**Time rule fields** (FR-PRS-02, BR-JAM-02): check-in opens ≤ start time ≤ late limit < check-in closes ≤ check-out opens ≤ end-of-day time < check-out closes, all on the same date. Example (Tuesday, `docs/05` §4.1):

| Check-in opens | Start time | Late tolerance | Check-in closes | Check-out opens | End of day | Check-out closes |
|---|---|---|---|---|---|---|
| 06.00 | 07.00 | 0 min | 08.00 | 12.00 | 13.00 | 17.00 |

Rule precedence for a date: today's schedule → special schedule → weekly pattern (FS-PRS-02 item 5). Sessions close automatically; there is no close button (BR-JAM-07, DECISION).

#### FS-PRS-01 Weekly pattern (R1)
- **Purpose:** school days and time rules for each weekday; default Monday–Saturday (DECISION).
- **Actors:** admin (`HA-PRS-01`).
- **Rules:**
  - The pattern is versioned; each version applies from a chosen date and never backdates (BR-KAL-07). Past changes use special schedules.
  - Current and scheduled versions are visible; future versions can be edited or deleted.
  - A version starting today recomputes today. Kiosks get it at their next load. Every change is logged.
  - Until the first pattern is complete, kiosks refuse scans and the admin dashboard shows a setup reminder.
  - Rejected: invalid time order; a school day without complete times; a start date in the past.
- **Out of scope:** patterns per grade or class (one pattern for all students).
- **Pages:** HAL-PRS-01. **AC:** AC-PRS-01-01…03. **FR:** FR-PRS-02, FR-PRS-03. **UF:** UF-01.

#### FS-PRS-02 Special schedule (R1)
- **Purpose:** time rules for a date or date range that override the weekly pattern (e.g. Ramadan).
- **Actors:** admin (`HA-PRS-01`).
- **Rules:**
  - Applies to all students (DECISION, BR-KAL-03). If times differ per grade (e.g. grade-9 try-out), admin uses the latest start and the earliest end, so nobody is falsely late or early; lateness of other grades that day goes undetected.
  - A special schedule on a non-school weekday makes it a school day (substitute day, BR-KAL-04). Holidays still win for the students they cover.
  - Create, edit, and delete recompute all covered dates, including past dates, and are logged.
  - Rejected: overlap with another special schedule; invalid times. Dates outside a semester are saved with a warning that they stay non-school days.
- **Out of scope:** per-grade or per-class special schedules.
- **Pages:** HAL-PRS-02. **AC:** AC-PRS-02-01…04. **FR:** FR-PRS-02, FR-PRS-03. **UF:** UF-01.

#### FS-PRS-03 Holidays (R1)
- **Purpose:** mark dates as holidays for all students, a grade, or a class (DECISION).
- **Actors:** admin (`HA-PRS-02`).
- **Rules:**
  - Covered students have no status on the holiday, so never Alpa. The kiosk refuses their scans with the holiday note.
  - Holidays may overlap; a student is off if any holiday covers them.
  - Holidays added for today or past dates recompute status (e.g. a sudden flood day clears that day's Alpa); existing attendance data is kept but not counted.
  - Leave ranges spanning a holiday apply only to school days (BR-IZN-02).
  - Changes are logged. An empty coverage or an end date before the start date is rejected.
- **Out of scope:** per-student holidays (use leave).
- **Pages:** HAL-PRS-03. **AC:** AC-PRS-03-01…02. **FR:** FR-PRS-03. **UF:** UF-01.

#### FS-PRS-04 Change today's schedule (R1)
- **Purpose:** adjust today's times for sudden events: heavy rain (later late limit), teachers' meeting (earlier end of day).
- **Actors:** admin and guru piket, today only (`HA-PRS-07`).
- **Flow:**
  - Edit one or more fields and give a reason; saved as today's schedule, which overrides the special schedule and the weekly pattern for today.
  - Today is recomputed. Examples: a later late limit turns Terlambat into Hadir; extending check-in close after it passed reopens the window, so Alpa returns to "belum hadir" until the new close.
  - Online kiosks pick it up at their next sync; offline kiosks keep the old rule, but the server computes with the new rule (BR-JAM-11).
  - Multiple changes per day are allowed, each logged with old value, new value, and reason. "Kembalikan jadwal semula" (restore) removes the override, with a reason, and recomputes.
- **Rules:** guru piket cannot change other dates or the weekly pattern, and cannot declare a holiday (BR-JAM-10). Not available on a non-school day (admin uses a special schedule). In R2, already-sent messages are not corrected (BR-WA-04).
- **Out of scope:** per-grade or per-class override; changing it from the kiosk.
- **Pages:** HAL-PRS-04. **AC:** AC-PRS-04-01…05. **FR:** FR-PRS-09. **UF:** UF-28.

#### FS-PRS-05 Daily status determination (R1, system)
- **Purpose:** derive daily status, check-out events, and review markers per student per date with no manual step (DECISION on six statuses, priority order, automatic Alpa, automatic session close, markers; RECOMMENDATION on detailed definitions).
- **School day for a student** (BR-KAL-05). All of:
  1. inside a semester;
  2. a school day by the weekly pattern, or has a special schedule;
  3. no holiday for all students, the student's grade, or the student's class;
  4. the student is active and placed in a class on that date.
  - Otherwise the student has no status and is counted nowhere. Future dates have no status yet; approved leave for them becomes status on the day (BR-STS-08).
- **Priority** (BR-STS-02, DECISION). The first match wins:
  1. Approved izin/sakit/dispensasi covering the date → Izin / Sakit / Dispensasi. This wins over check-ins and corrections (BR-STS-03).
  2. An active correction → Hadir or Terlambat as corrected; "Tidak hadir" → Alpa. A correction is not overridden by later scans or manual entries (BR-STS-04).
  3. A check-in → Hadir up to the late-limit minute, Terlambat after. Exception: per-class emergency entries use the status chosen by staff (BR-DRT-04).
  4. None of these → "belum hadir" if the date is today and check-in has not closed, or emergency mode is active; otherwise Alpa.
- **Check-out events** (only when the status is Hadir or Terlambat, BR-STS-05): "pulang lebih awal" = check-out before the end-of-day time; "tidak scan pulang" (no check-out scan) = no check-out, check-out session closed, and the date never used emergency mode (BR-DRT-07).
- **Time-driven changes:** at check-in close, "belum hadir" → Alpa (except in emergency); at check-out close, "tidak scan pulang" forms; when emergency mode ends (also the automatic end at 23.59), "belum hadir" → Alpa.
- **Not final yet:** today's status is not final until check-in has closed and emergency mode has ended (BR-REK-04).
- **Review markers (penanda)** (BR-STS-07, DECISION Session 4b). Informational only; they do not change the status:
  - "Izin dengan presensi masuk" (leave with a check-in): status is leave and the student also has a check-in.
  - "Pulang tanpa presensi masuk" (check-out without check-in): a check-out, no check-in, and no correction.
  - Markers disappear by themselves once the data is fixed. Staff who see name lists see them on the dashboard, class list, and student history, also for past dates. Students never see them.
- **Output per student per date:** status (or "belum hadir", or no status); status source (leave, correction, attendance, none); check-in and check-out time and source (scan with station, manual, emergency); check-out event; markers; final / not final. The `docs/05` §6 table and §13 examples are also test cases.
- **Pages:** none; results appear on HAL-LAP-01…07. **AC:** AC-PRS-05-01…13. **FR:** FR-PRS-01, FR-PRS-04, FR-PRS-05, FR-PRS-08. **UF:** UF-13, UF-14.

#### FS-PRS-06 Manual attendance (R1)
- **Purpose:** staff record one student's check-in or check-out without a scan (forgot card, broken card, kiosk trouble, arrived after check-in closed, left sick); staff cancel wrong entries.
- **Actors:** admin (all), wali kelas (own class, within batas mundur), guru piket (today), guru BK (all, within batas mundur) (`HA-PRS-03`).
- **Record:**
  - Search the student; the panel shows photo, name, NISN, class, the day's status, and existing attendance.
  - Enter type, time, and reason (fixed list, BR-KOR-04). A live preview shows the result under that date's rules (e.g. "Terlambat", "pulang lebih awal") (EP-PRS-01).
  - Non-blocking warnings: approved leave on that date means the status stays leave (cancel the leave if the student really came); an existing correction means the status follows the correction.
  - Saved with a manual marker, actor, and input time; recomputed and logged. Manual entries are not bound to scan windows (DECISION).
- **Cancel** (BR-KOR-11, DECISION Session 4b): select a manual entry (including emergency per-class entries), give a reason; it stays stored, marked cancelled with actor, time, and reason, and is no longer used; recomputed and logged; a correct entry can then be recorded. Scans cannot be cancelled this way: use a correction or the flagged-scan review.
- **Rejected:** a check-in already exists (points to correction); date out of scope or batas mundur; future date or a time later than now; not a school day for the student; missing reason, or "lainnya" without a note; check-in time not before check-out time; entry already cancelled by someone else.
- **Out of scope:** per-class manual entry outside emergency (BR-KOR-05); editing the time of an entry (cancel and re-enter); hard delete.
- **Pages:** HAL-PRS-07. **AC:** AC-PRS-06-01…10. **FR:** FR-PRS-06, FR-PRS-11. **UF:** UF-12.

#### FS-PRS-07 Status correction (R1)
- **Purpose:** set a student's attendance on one date to Hadir, Terlambat, or Tidak hadir, or remove a correction.
- **Actors:** admin (all), wali kelas (own class, within batas mundur), guru piket (today), guru BK (all, within batas mundur) (`HA-PRS-04`).
- **Flow:**
  - Opened from the class list, the student history, or the dashboard; the panel shows the current status and its sources.
  - With approved leave on that date, a warning says the status stays leave until the leave is cancelled; saving is still allowed (BR-KOR-09, DECISION).
  - At most one active correction per student per date: a new one replaces the old, and the old is kept in the log.
  - Saved, recomputed, and logged (actor, time, old value, new value, reason). It is not overwritten by later scans or manual entries.
- **Remove** (BR-KOR-08, DECISION): with a reason; status recomputed from attendance; removing does not revive an older correction.
- **Rules:** changing a status to Izin, Sakit, or Dispensasi is not offered; the panel links to leave input (FS-IZN-02). Rejected: out of scope or batas mundur; not a school day; empty reason; concurrent change.
- **Out of scope:** correcting times (use manual attendance and cancel); editing check-out events directly; bulk corrections.
- **Pages:** HAL-PRS-08. **AC:** AC-PRS-07-01…06. **FR:** FR-PRS-07, FR-PRS-11. **UF:** UF-16.

#### FS-PRS-08 Emergency mode (R1)
- **Purpose:** when **all** stations are unusable, hold back Alpa for today until attendance has been recorded by hand (DECISION, OQ-16).
- **Actors:** admin and guru piket, today only (`HA-PRS-08`).
- **Flow:**
  - Activate with a reason. The confirmation explains the effects and reminds that a lost internet connection is not a reason, because kiosks work offline (BR-DRT-01).
  - While active (BR-DRT-03):
    - students without attendance stay "belum hadir" even after check-in closes;
    - per-class attendance is available (FS-PRS-09);
    - stations that come back keep working within their windows;
    - in R2, "tidak hadir" (absent) messages are held.
  - Dashboard and attendance pages show the mode, activation time, actor, and reason.
  - End: the screen shows how many students are still "belum hadir" per class; after confirmation, those without attendance or leave become Alpa (BR-DRT-05).
  - Auto-end at 23.59 WIB, marked "berakhir otomatis" (ended automatically) (DECISION); in R2 no "tidak hadir" messages are sent that day (BR-DRT-06).
- **Rules:**
  - Today only (BR-DRT-02, RECOMMENDATION). It can be re-activated the same day, and each period is logged.
  - A date that ever used emergency mode produces no "tidak scan pulang" events (BR-DRT-07, DECISION). In R2 the "tidak hadir" delay starts when the mode ends (BR-DRT-06, DECISION).
  - Not available on non-school days. Empty reason rejected.
- **Out of scope:** emergency per station, per class, or for past dates; notifying parents.
- **Pages:** HAL-PRS-05. **AC:** AC-PRS-08-01…05. **FR:** FR-PRS-10. **UF:** UF-27.

#### FS-PRS-09 Per-class attendance during emergency (R1)
- **Purpose:** record a whole class's check-in at once, only while emergency mode is active (BR-KOR-05).
- **Actors:** admin (all), wali kelas (own class), guru piket (all classes, today), guru BK (all) (`HA-PRS-03`).
- **Flow:**
  - Open a class. The list shows students without a check-in today. Students with approved leave appear with their leave label and can still be ticked; their status stays leave and the "leave with check-in" marker appears.
  - Tick present students, mark late ones, save.
  - Each ticked student gets a manual check-in with reason "darurat", the save time, the actor, and the **staff-chosen** status Hadir or Terlambat (not computed from the time, BR-DRT-04). Unticked students are unchanged.
  - Students who already have a check-in at save time (e.g. a station came back) are skipped and reported.
  - The class can be reopened and shows only the remaining students. Wrong ticks are fixed by cancelling that manual entry. One log entry per student, sharing a group marker.
- **Edge cases:** not available after emergency mode ends (record one by one via FS-PRS-06); all students already recorded → message; class out of scope or no student ticked → rejected.
- **Out of scope:** per-class check-out; past dates.
- **Pages:** HAL-PRS-06. **AC:** AC-PRS-09-01…04. **FR:** FR-PRS-06, FR-PRS-10. **UF:** UF-27.

#### FS-PRS-10 Batas mundur (backdating limit) (R1)
- **Purpose:** admin sets how many days back non-admin staff may still change attendance and leave data.
- **Actors:** admin (`HA-PRS-09`).
- **Values:** default 7 days (DECISION); allowed range 0–31 (RECOMMENDATION). Changes apply immediately and are logged.
- **Application:**

  | Feature | Admin | Wali kelas | Guru piket | Guru BK | Siswa |
  |---|---|---|---|---|---|
  | Manual attendance and cancel (FS-PRS-06) | No limit | Limit | Today | Limit | — |
  | Correction and removal (FS-PRS-07) | No limit | Limit | Today | Limit | — |
  | Leave input (FS-IZN-02, FS-IZN-03) | No limit | Limit | Limit | Limit | — |
  | Verify request (FS-IZN-04) | No limit | Not limited for requests made within the limit (BR-IZN-10) | Same | Same | — |
  | Change decision (FS-IZN-05) | No limit | Limit on the affected dates | Same | Same | — |
  | Submit request (FS-IZN-01) | — | — | — | — | Limit |

- **Future dates:** never for manual attendance or corrections (BR-MUN-04); allowed for leave within the active school year (BR-IZN-11).
- **Out of scope:** different limits per role.
- **Pages:** HAL-PRS-09. **AC:** AC-PRS-10-01. **FR:** FR-PRS-11. **UF:** UF-01.

#### FS-PRS-11 Attendance change log (R1)
- **Purpose:** show who changed attendance data, when, what changed, and why.
- **Actors:** admin, guru BK, pimpinan (all), wali kelas (own class), guru piket (today) (`HA-PRS-06`).
- **Behavior:**
  - Newest first. Each entry: time, actor, change type, student, attendance date, old data, new data, reason.
  - Entries without a student (today's schedule, emergency mode, calendar, batas mundur) are visible to all holders for dates in their scope.
  - The class list and the student history link to the entries per student per date. Read-only and immutable.
- **Out of scope:** read-access logging (only attachment opens are logged, in the activity log); account activity (activity log); export in R1 (CSV export is R2, LP-07).
- **Pages:** HAL-PRS-10. **AC:** AC-PRS-11-01…03. **FR:** FR-PRS-07. **UF:** UF-16.

### 4.5 IZN — Izin (leave), sakit (sick), dispensasi (official duty)

**Lifecycle:** menunggu (pending) → disetujui (approved) / ditolak (rejected) / dibatalkan (cancelled) (`docs/03` §6). Only approved records affect status (BR-IZN-06).

**Date rules for all IZN features** (`docs/04` §9):
- **Range:** start ≤ end; the range must contain at least one school day for the student; only school days inside it are affected (BR-IZN-02).
- **Past dates:** for non-admins, every affected past date must be within batas mundur.
- **Future dates:** allowed within the active school year (BR-IZN-11, DECISION).
- **No overlap:** a student may not have two pending or approved records covering the same date; the existing one is shown (BR-IZN-07, DECISION).
- **Dispensasi:** only staff can enter it, and it is not an absence (BR-IZN-05, BR-REK-02).

#### FS-IZN-01 Student request for izin/sakit (R1)
- **Purpose:** a student requests leave or sick leave in the portal, tracks it, and may cancel it while pending.
- **Actors:** student, for themself (`HA-IZN-01`, `HA-IZN-04`, `HA-IZN-05`).
- **Flow:**
  - Choose izin or sakit (never dispensasi), a date or date range, a description, and optional attachments (max 3).
  - Before saving, the portal shows the affected school days, e.g. "2 hari sekolah: Senin 12 dan Selasa 13 Oktober" (EP-IZN-01).
  - Saved as "menunggu"; it appears in the verification lists of wali kelas, guru piket, guru BK, and admin. A pending request does not change the status.
  - The student sees the list with status, latest decision, and verification note, **without staff names** (DECISION, Session 4b).
  - Cancel while pending → "dibatalkan". No editing: cancel and resubmit. After a decision, the student contacts the wali kelas.
  - Image attachments are re-encoded (rotated, long side reduced to 2,000 px max, metadata stripped); PDFs are kept as-is.
- **Edge cases:** past date beyond the limit → "Tanggal ini sudah lewat batas pengajuan. Hubungi wali kelas."; overlap → shows the existing record; no school day in the range → "Tidak ada hari sekolah pada tanggal yang dipilih."; end date beyond the active year → rejected; invalid attachment → other fields kept, file must be chosen again.
- **Out of scope:** student dispensation requests; notifying parents or staff (R2 "izin" message type, BR-WA-07).
- **Pages:** HAL-IZN-01, HAL-IZN-02, HAL-IZN-03. **AC:** AC-IZN-01-01…08. **FR:** FR-IZN-01, FR-IZN-04, FR-IZN-05. **UF:** UF-17.

#### FS-IZN-02 Staff input of izin/sakit/dispensasi (R1)
- **Purpose:** staff record leave, sick leave, or dispensation for one student, e.g. from a letter or a parent message; such records are approved immediately (DECISION).
- **Actors:** admin (all), wali kelas (own class), guru piket (all), guru BK (all); non-admins within batas mundur (`HA-IZN-02`).
- **Behavior:**
  - Saved as "disetujui" with the entering staff member as verifier.
  - Affected dates are recomputed even if a check-in or correction exists (leave wins, BR-STS-03), and logged.
  - If the student has a pending request for the same dates, input is refused and a link to verify that request is offered.
- **Edge cases:** out of batas mundur; overlap; student out of scope (not found in search, direct access refused); no school day in the range.
- **Out of scope:** multi-student input other than dispensation; staff creating pending records.
- **Pages:** HAL-IZN-08. **AC:** AC-IZN-02-01…04. **FR:** FR-IZN-02, FR-IZN-07. **UF:** UF-19.

#### FS-IZN-03 Bulk dispensation (R1)
- **Purpose:** record dispensation for many students at once (competition, study tour).
- **Actors:** as FS-IZN-02 (`HA-IZN-02`). Pimpinan can view.
- **Flow:**
  - Choose students: selected students, one class, or one grade (RECOMMENDATION). Then dates, a description, and up to 3 shared attachments (DECISION, Session 6).
  - Preview: students to record; students clashing with a pending or approved record (with that record); students with no school day in the range.
  - Confirm: one approved record per non-clashing student, all sharing a group marker (BR-IZN-05).
  - Clashing students and students without school days are skipped, and a report lists saved, skipped, and the reason for each skipped student (DECISION, Session 4b).
  - Recompute; one log entry per student with the group marker.
- **Edge cases:** no student chosen → rejected; everyone skipped → nothing saved but the report is shown; any past date outside batas mundur for a non-admin → the whole input is rejected.
- **Out of scope:** bulk izin or sakit; automatically replacing clashing records.
- **Pages:** HAL-IZN-09. **AC:** AC-IZN-03-01…03. **FR:** FR-IZN-07. **UF:** UF-19 E2.

#### FS-IZN-04 Verify requests (R1)
- **Purpose:** approve or reject student requests.
- **Actors:** admin (all), wali kelas (own class), guru piket (all), guru BK (all) (`HA-IZN-03`); attachments need `HA-IZN-05`.
- **Flow:**
  - Pending list in scope, oldest first: student, class, type, range, affected school days, submit time, attachment indicator. The pending count shows in the menu and on the dashboard.
  - Detail: description, attachments (each open is logged, FS-IZN-06), and the student's attendance on the affected dates (e.g. already scanned in on one of them).
  - Approve → status "disetujui", verifier and time stored, recomputed. Izin/Sakit applies even over Alpa, Hadir, or Terlambat (BR-STS-03).
  - Reject → "ditolak" with a mandatory note (visible to the student, without the staff name); status unchanged.
- **Rules:** the first saved decision wins; a second verifier sees "Pengajuan ini sudah [disetujui/ditolak] oleh [nama] pukul [jam]." (BR-IZN-08). A request made within batas mundur can be verified even after its dates fall outside the limit (BR-IZN-10, DECISION). A request cancelled by the student while open → "Pengajuan sudah dibatalkan siswa.".
- **Out of scope:** approving only part of the dates (approve, then shorten via FS-IZN-05); automatic expiry of stale requests.
- **Pages:** HAL-IZN-04, HAL-IZN-06. **AC:** AC-IZN-04-01…05. **FR:** FR-IZN-03, FR-IZN-05. **UF:** UF-18.

#### FS-IZN-05 Change decision (R1)
- **Purpose:** cancel an approved record, shorten its range, or turn a rejection into an approval, for one record or a whole bulk-dispensation group (DECISION, Session 4b).
- **Actors:** admin (all), wali kelas (own class), guru piket (all), guru BK (all) (`HA-IZN-06`).
- **Flow:**
  - Open the record, choose the action, give a reason.
  - The new decision and the decision history are stored and logged; affected dates are recomputed.
  - Group action: cancel or shorten all still-approved records of a dispensation group with one reason. It is offered only if every student of the group is in the user's scope; otherwise records are changed one by one. Each record is still logged.
  - The student sees the latest decision without staff names.
- **Batas mundur applies to the dates whose status changes** (non-admin): cancel → all past dates in the range; shorten → the past dates removed; rejection → approval → all past dates in the range. Future dates are not limited.
- **Rules:** rejection → approval still obeys the overlap rule; a shortened range must lie inside the old range and contain a school day. Extending a range or changing the type is not offered: cancel and create a new record (BR-IZN-09).
- **Out of scope:** extend; change type; split; student changes.
- **Pages:** HAL-IZN-07, HAL-IZN-09. **AC:** AC-IZN-05-01…05. **FR:** FR-IZN-06. **UF:** UF-29.

#### FS-IZN-06 Leave list and attachments (R1)
- **Purpose:** view leave records with decision history and attachments.
- **Actors:** list (`HA-IZN-04`) and attachments (`HA-IZN-05`): admin, guru piket, guru BK, pimpinan (all), wali kelas (own class), student (self). Pimpinan may open attachments (DECISION).
- **Rules:**
  - Staff see the decision history with staff names; students see their own records without staff names.
  - Attachments (medical letters are health data) have no public address and are served only after a rights check. Images and PDFs display in the browser, with "Buka" (open) and "Unduh" (download) links for phones that cannot embed PDFs; downloads use the cleaned original file name.
  - Every staff open or download is logged in the activity log: actor, time, IP, attachment, record or group, student, and whether it was downloaded. Re-opening the same attachment by the same staff member within 10 min is not logged again; downloads are always logged; students opening their own files are not logged (DECISION, OQ-17).
  - Admin sees these entries in the activity log with the quick filter "Akses lampiran".
- **Edge cases:** missing file → "File lampiran tidak ditemukan. Laporkan ke admin." and the other data still shows.
- **Out of scope:** export of the leave list; logging who viewed lists or details.
- **Pages:** HAL-IZN-03, HAL-IZN-05, HAL-IZN-06. **AC:** AC-IZN-06-01…04. **FR:** FR-IZN-04, FR-IZN-05. **UF:** UF-17, UF-18.

### 4.6 LAP — Dashboard and reports (R1)

#### FS-LAP-01 Today's dashboard (R1)
- **Purpose:** monitor today's attendance per class; let authorized staff follow up on students who have not arrived.
- **Actors:**
  - Numbers per class: every staff account (`HA-LAP-01`).
  - Name lists: admin, guru piket, guru BK, pimpinan (all; RECOMMENDATION for the last three), wali kelas (own class only; other classes as numbers) (`HA-LAP-02`).
  - Alerts by right: stations (`HA-KIO-02`), flagged scans (`HA-KIO-03`), pending requests (`HA-IZN-03`), system check (`HA-AKN-07`).
- **Header:** date and day type (school day, no school, holiday for all with its note); today's times, marked with the reason if today's schedule was changed; session phase (before scan opens, check-in running, check-in closed, check-out running, check-out closed); emergency mode if active; last refresh time.
- **Per-class table (active year):** students with a school day today; Hadir, Terlambat, Izin, Sakit, Dispensasi; "Belum hadir" before check-in closes or during emergency, Alpa after. Classes on holiday show their note; a total row closes the table.
- **Name lists and markers:**
  - Name-list holders open a class into today's class list (FS-LAP-02). Holders with "all" scope can also list students by status across classes (e.g. everyone still "belum hadir").
  - Wali kelas also have "Kelas saya" (DECISION, Session 8). Per-class marker counts are shown to name-list holders.
- **Alerts:** highlighted stations; pending flagged scans; pending requests in scope; for admin, incomplete setup (school identity, active year, weekly pattern, classes, students, station accounts) and a scheduler not run for > 5 min or failed recompute jobs, with a link to the system check.
- **Refresh:** automatic every 30 s without a page reload (DECISION, Session 6), following station syncs. Plain staff see only the header and the number table (plus the emergency mark).
- **Edge cases:** no school today → day note without table; no active year or classes → "Belum ada data rombel." plus setup reminder; no scans yet → zeros and "belum hadir"; refresh failing 3 times → "Data belum dapat diperbarui. Diperbarui terakhir pukul [jam]." and retrying continues.
- **Out of scope:** trend charts; dashboards for students or the public (public page is R3).
- **Pages:** HAL-LAP-01, HAL-LAP-02, HAL-LAP-03. **AC:** AC-LAP-01-01…07. **FR:** FR-LAP-01. **UF:** UF-15. **Endpoint behavior:** EP-LAP-01 (dashboard refresh).

#### FS-LAP-02 Class attendance list per date (R1)
- **Purpose:** the status of every student in one class on one date, with sources, and follow-up actions from the list.
- **Actors:** today: `HA-LAP-02`; other dates: `HA-LAP-03`. Actions follow `HA-PRS-03`, `HA-PRS-04`, `HA-IZN-02`, `HA-IZN-06`; log links follow `HA-PRS-06`.
- **Rows:** students placed in the class on that date (BR-REK-05), each with thumbnail, name, NISN; status, "belum hadir", or no status with the reason (holiday, inactive); check-in and check-out time and source (scan with station, manual, emergency); check-out event; leave with type and status; correction with its reason; markers; log link.
- **Behavior:**
  - Status counts at the top; grouping or sorting by status.
  - Row actions only where the user has the right for that student and date: manual attendance and cancel, correction and remove, leave input, change decision.
  - During emergency, today's list links to per-class attendance. Today is marked "belum final" until final. Markers show for any date.
- **Edge cases:** non-school day → "Bukan hari sekolah" with the reason, list without statuses; out of scope → refused; future date → refused.
- **Pages:** HAL-LAP-04. **AC:** AC-LAP-02-01…04. **FR:** FR-LAP-01, FR-LAP-02, FR-PRS-06, FR-PRS-07. **UF:** UF-15, UF-16.

#### FS-LAP-03 Class recap (R1)
- **Purpose:** per-student attendance summary for one class over a date range (default: current month, DECISION Session 7).
- **Actors:** admin, guru BK, pimpinan (all), wali kelas (own class) (`HA-LAP-03`).
- **Columns:** school days; Hadir; Terlambat; Izin; Sakit; Dispensasi; Alpa; absences = Sakit + Izin + Alpa (BR-REK-02); attendance % = (Hadir + Terlambat + Dispensasi) ÷ school days × 100, as a whole number (BR-REK-03, DECISION; half rounds up, RECOMMENDATION, `docs/13` IE-04); early-leave and no-check-out counts. Content: LP-01 in §5.3.
- **Rules:**
  - School days are counted per student, so grade/class holidays and days outside the active period are excluded.
  - Moved students count only for the days they were in this class and are tagged "pindah" (moved) (BR-REK-05).
  - If the range includes a not-yet-final today, "belum hadir" students are neither Alpa nor counted as a school day for today, and a "belum hadir" column plus a not-final mark appear (BR-REK-04).
  - The total row sums all columns; the total % = Σ(H + T + D) ÷ Σ school days.
  - Names link to the history only if the student is in the user's per-student scope; a former wali kelas sees a moved student's row without the link.
- **Edge cases:** range outside the school year or ending after today → rejected; no school days → "Tidak ada hari sekolah pada rentang ini.".
- **Out of scope:** school-wide recap (LP-02, R2) and export (R2).
- **Pages:** HAL-LAP-05. **AC:** AC-LAP-03-01…05. **FR:** FR-LAP-02. **UF:** UF-22.

#### FS-LAP-04 Student attendance history (R1)
- **Purpose:** daily history of one student for staff; students see their own history in the portal.
- **Actors:** admin, guru BK, pimpinan (all), wali kelas (own class, including earlier school years), student (self) (`HA-LAP-04`).
- **Layout:** period summary (same columns as the recap; default: current month) plus one row per school day, newest first.
- **Staff view per date:** status; check-in/out time and source; check-out event; leave with type, status, note, and verifier name; correction with reason and actor; markers; log link; action buttons as in FS-LAP-02.
- **Portal view per date** (DECISION, Session 4b): status; check-in/out times; check-out event; leave with type, status, and verification note; "dikoreksi" (corrected) with the correction reason. **No** staff names, station names, markers, or log. The portal also links to the student's own requests.
- **Edge cases:** today marked "belum final"; no school days → "Tidak ada hari sekolah pada periode ini."; another student's history → refused.
- **Out of scope:** student objections via the portal (contact the wali kelas); parent access.
- **Pages:** HAL-LAP-06 (staff), HAL-LAP-07 (portal). **AC:** AC-LAP-04-01…05. **FR:** FR-LAP-03, FR-IZN-04. **UF:** UF-22.

### 4.7 R2 features (skeletons only — `docs/04` §11)

R2 and R3 features have reserved IDs but are not yet specified at R1 depth. They must be detailed with the same structure before their release, once their open questions are answered (DECISION, Session 4b). The R2 business rules in `docs/05` §11 already apply as the basis.

| ID | Feature | Purpose and key rules | Rights / pages | Waits for |
|---|---|---|---|---|
| FS-LAP-05 | Export reports | Export to XLSX, CSV, and PDF per the matrix in §5.2, including the school-wide recap (LP-02) and the report-card semester recap (LP-03). | `HA-LAP-05` plus the report's own right; HAL-LAP-08, HAL-LAP-09, export actions on the report pages | Nothing (OQ-09, OQ-11 answered) |
| FS-LAP-06 | Attendance flyer | PNG per class or school total, numbers only, no names; portrait 1080×1350 px, drawn in the browser (DECISION, Session 7); downloaded and shared manually. Content: LP-08. | `HA-LAP-06`; HAL-LAP-10; EP-LAP-02 provides the numbers | Nothing |
| FS-WA-01 | WhatsApp settings | Gateway connection, event types on/off, message templates per type, delay, safety threshold. | `HA-WA-01`; HAL-WA-01 | OQ-10 (provider) |
| FS-WA-02 | Message creation and outbox | Events create outbox messages that a scheduled process sends gradually. Status: menunggu, terkirim, gagal (pending, sent, failed). Admin monitors and resends failures. | `HA-WA-02`; HAL-WA-02 | OQ-10 |
| FS-WA-03 | "Tidak hadir" and "tidak scan pulang" messages and holds | Created after the session close plus the delay if all conditions hold; held below the threshold; guru piket or admin release or cancel held messages. | `HA-WA-03`; HAL-WA-03 | OQ-10 |

R2 rules already decided (`docs/01` FR-WA-*, `docs/05` §11):

- **Gateway:** an unofficial third-party API; no own WA engine (DECISION). Number blocking risk accepted (C-05). Gateway failure must not affect attendance recording (NFR-05).
- **Event types:** seven, each switchable by admin: check-in, check-out, late, absent, no check-out scan, leave (covers izin, sakit, dispensasi, created on approval), early leave (FR-WA-02; BR-WA-07 RECOMMENDATION).
- **Defaults:** only check-in is on by default, sent in the morning right after sync, not as an afternoon recap (DECISION).
- **One scan, one message:** at most one message per scan; lateness goes inside the check-in message (FR-WA-04, RECOMMENDATION). Manual entries produce the same messages as scans (BR-WA-06, RECOMMENDATION).
- **Same day only:** data reaching the server after midnight creates no messages (BR-WA-01, RECOMMENDATION).
- **"Tidak hadir" message** (BR-WA-02): once per day for students still Alpa, when all hold: (1) check-in close, or the emergency end if later, plus the delay (default 60 min, admin-set) has passed; (2) emergency mode is off; (3) no station's last report today still has unsynced scans; (4) checked-in students ≥ safety threshold (default 50% of students required to attend, admin-set); (5) the date has not changed.
- **Held messages:** below the threshold, or while stations are unsynced, all "tidak hadir" messages are held and the panel warns admin and guru piket. They release (send to students still Alpa at that moment) or cancel (BR-WA-03, DECISION).
- **"Tidak scan pulang" message:** same pattern after check-out close; the threshold is based on present students who checked out (BR-WA-05, RECOMMENDATION).
- **No correction messages** after a status change (BR-WA-04, DECISION).
- **Emergency auto-end** at 23.59 → no "tidak hadir" messages that day (BR-DRT-06).
- **Volume target:** 500–1,000 check-in messages each morning (NFR-13).

R1 data that R2 depends on (`docs/04` §11): status results (FS-PRS-05) and station status (FS-KIO-05) for FS-WA-03; normalized WA numbers (FS-MD-04) for FS-WA-02; emergency periods with end time and auto-end mark (FS-PRS-08) for BR-DRT-06.

### 4.8 R3 features (skeletons only — `docs/04` §11)

| ID | Feature | Purpose and key rules | Rights / pages | Waits for |
|---|---|---|---|---|
| FS-INF-01 | Subjects and lesson schedule | Admin manages subjects and the lesson schedule per class. Students and staff view it as information only; it never affects attendance (FR-INF-01, FR-INF-02). | `HA-INF-01` (manage, admin only — RECOMMENDATION), `HA-INF-02` (view); HAL-INF-01, HAL-INF-02 | — |
| FS-INF-02 | Announcements | Admin creates announcements targeted to the public or to students only (FR-INF-03; target and admin-only are RECOMMENDATION). Student-targeted ones show in the portal, public ones on the public page (UF-25). | `HA-INF-03`, `HA-INF-04`; HAL-INF-03, HAL-INF-04 | — |
| FS-INF-03 | Public page | No login: school info, public announcements, today's aggregate counts per class, with **no** names, NISN, photos, or other individual data (FR-INF-04, FR-INF-05, AC-05, NFR-10). | Public; HAL-INF-05 | — |
| FS-KRT-01 | Card printing | Admin prints cards for new students and replacement cards: photo, name, NISN, and a QR with the plain NISN in the same format as the old cards. Layout follows the old student card; A4 PDF with 10 cards (DECISION, Session 7). Replacements keep the same QR, so lost cards cannot be blocked (FR-KRT-02, RECOMMENDATION; R-02). | `HA-KRT-01`; HAL-KRT-01 | OQ-13 (sample of the old card) |

### 4.9 Admin pages that are not features in `docs/04`

- **Pemeriksaan sistem (system check, HAL-AKN-07):** admin only (`HA-AKN-07`, DECISION Session 8). Read-only checks marked "Baik" (OK) or "Perlu tindakan" (action needed): runtime and environment, last scheduler run, pending and failed recompute jobs, status build progress and go-live date, app and latest kiosk code versions, counts of critical/error log lines (without content), production mode. It never runs commands; the dashboard links to it when the scheduler is stale or jobs failed.
- **Log aktivitas (activity log, HAL-AKN-09):** admin only (`HA-AKN-08`, DECISION Session 9). Covers logins, lockouts, password resets, roles, station accounts and switches, settings, imports, exports with student names, attachment access, and server-rejected scans (`docs/12` SEC-59). Filters: type, actor, account, period; quick filters "Akses lampiran", "Login", "Scan ditolak server". Read-only; entries never contain passwords, PINs, tokens, or hashes.

## 5. Reports, import, and export (`docs/13`)

On-screen reports are R1, except the school-wide recap (LP-02, R2). All file exports and the flyer are R2. Student import, bulk placement, and bulk photos are R1.

### 5.1 General rules for reports and export

| ID | Rule | Status |
|---|---|---|
| IE-01 | One source of numbers: every attendance report (screen, file, flyer) reads the same stored daily status with the same read rules, so numbers always match. | RECOMMENDATION |
| IE-02 | Per-class reports use the student's class on each date (BR-REK-05); exception: LP-03. | DECISION |
| IE-03 | Reports covering a not-yet-final today follow BR-REK-04; files and flyers carry "Data hari ini belum final, dibuat pukul JJ.MM". | DECISION (BR-REK-04); RECOMMENDATION (mark in files) |
| IE-04 | Attendance % as a whole number, half rounds up (87,5% → 88%; 87,4% → 87%). The total row % comes from totals, not an average of rows. Rounding happens only when displaying or writing. | DECISION (whole number); RECOMMENDATION (half up) |
| IE-05 | Export follows the same rights and scope as the screen, plus `HA-LAP-05`; a file never holds more than the user can see. | RECOMMENDATION |
| IE-06 | XLSX and PDF carry school name, report title, scope, date range, creation time, and creator; PDF adds logo and page numbers. Per-class recap and report-card recap PDFs have a wali kelas signature block with NIP (staff ID). CSV holds only one header row and the data rows. | RECOMMENDATION; DECISION (letterhead and signature) |
| IE-07 | File name: `spensada_<report>_<scope>_<start>_<end>.<ext>`, dates `YYYYMMDD`, ASCII; never student names (student history uses NISN as the scope). | RECOMMENDATION |
| IE-08 | XLSX: NISN and NIS as text cells (keep leading zeros, R-12); real date cells; numeric counts; whole-number %; an "Keterangan" (notes) sheet with code meanings and filters used; text cells protected against formula injection (`docs/12` SEC-46). | RECOMMENDATION |
| IE-09 | CSV: UTF-8 with BOM, comma separator, double-quoted text, `snake_case` headers, `YYYY-MM-DD` dates, `HH:MM:SS` times, status codes; text starting with `= + - @`, tab, or CR gets a leading apostrophe. CSV is meant for other software; users open XLSX in Excel. | RECOMMENDATION |
| IE-10 | PDF: A4, landscape when many columns. | RECOMMENDATION; DECISION (signature, NIP) |
| IE-11 | Recap ranges (LP-01…LP-03) lie inside one school year and do not pass today. | RECOMMENDATION |
| IE-13 | Exports containing student names (LP-01, LP-03…LP-07) are logged in the activity log (report, format, scope, range, row count; never the file content). | RECOMMENDATION |

(IE-12 names libraries and is a Spensada implementation note only.)

### 5.2 Report × format matrix (DECISION, OQ-11)

| ID | Report | Screen | XLSX | CSV | PDF | Rights |
|---|---|---|---|---|---|---|
| LP-01 | Class recap | R1 (FS-LAP-03) | R2 | R2 | R2 | `HA-LAP-03` + `HA-LAP-05` |
| LP-02 | School-wide recap (all classes) | R2 | R2 | R2 | R2 | `HA-LAP-05`, scope all |
| LP-03 | Report-card semester recap | — | R2 | R2 | R2 | `HA-LAP-03` + `HA-LAP-05` |
| LP-04 | Class attendance list per date | R1 (FS-LAP-02) | R2 | — | R2 | `HA-LAP-02` (today) or `HA-LAP-03` (other dates) + `HA-LAP-05` |
| LP-05 | Student history (staff view) | R1 (FS-LAP-04) | R2 | — | R2 | `HA-LAP-04` (staff) + `HA-LAP-05` |
| LP-06 | Student data | R1 (FS-MD-04) | R2 | R2 | — | Admin only (contains WA numbers and personal data) |
| LP-07 | Attendance change log | R1 (FS-PRS-11) | — | R2 | — | `HA-PRS-06` + `HA-LAP-05` |
| LP-08 | Attendance flyer (PNG) | R2 (FS-LAP-06) | — | — | — | `HA-LAP-06` |

Students never export their own history.

### 5.3 Report contents

| Report | Filters | Rows and columns | Notes |
|---|---|---|---|
| LP-01 Class recap | Year, class, range | One row per student placed in the class on any date of the range, by name. Columns: No, NISN, NIS, Nama, L/P, Hari sekolah, Hadir, Terlambat, Izin, Sakit, Dispensasi, Alpa, Belum hadir (only while today is not final), Ketidakhadiran, Kehadiran (%), Pulang lebih awal, Tidak scan pulang, Keterangan (e.g. "pindah"). Header: class, wali kelas, year, range, student count. | A student without school days (e.g. a cancelled active period) shows 0 and "—" for %. |
| LP-02 School-wide recap | Year, range | One row per class, grouped by grade with grade subtotals and a school total. Columns: Kelas, Tingkat, Wali kelas, Jumlah siswa, Hari-siswa (student-days), H, T, I, S, D, A, Ketidakhadiran, Kehadiran (%). | Each student-day counts in the class the student was in on that date. % = Σ(H+T+D) ÷ Σ student-days. |
| LP-03 Report-card semester recap | Year, semester, class | Students placed in the class on the last date of the range. Columns: No, NISN, NIS, Nama, Sakit, Izin, Tanpa keterangan (Alpa), Hari sekolah, Dispensasi, Kehadiran (%). | Counts **all** of the student's school days in the semester, including days in another class (exception to IE-02, DECISION Session 6). Students who moved in get "pindah dari <kelas>". An unfinished semester ends today and is marked "semester belum selesai". |
| LP-04 Class list per date | Class, date | No, NISN, Nama, Status, Jam masuk, Sumber masuk, Jam pulang, Sumber pulang, Kejadian pulang, Keterangan (leave or correction with reason), Perlu diperiksa (marker). | Status counts below the table. |
| LP-05 Student history | Student, period | Header: student identity plus the LP-01 summary. Daily: Tanggal, Hari, Kelas, Status, check-in and source, check-out and source, check-out event, leave (type, status, note, verifier), correction (attendance, reason, actor), Perlu diperiksa. | For e.g. counselor meetings with parents. |
| LP-06 Student data | Same as the student list (class, status, no WA, no photo) | Import template columns (IM-01) in the same order + Status, active start, last active date, deactivation reason, photo (yes/no), account status. | Cannot be re-imported to update data (existing NISNs are always skipped). |
| LP-07 Change log | Same as FS-PRS-11 | `waktu`, `jenis`, `nisn`, `nama_siswa`, `tanggal_mulai`, `tanggal_selesai`, `data_lama`, `data_baru` (JSON), `alasan`, `pelaku`, `kelompok`. | CSV only. |
| LP-08 Flyer | One class or school total, one date | School name and logo, title, date, scope, students with a school day, H, T, I, S, D, A, Belum hadir (while not final), attendance %. The school flyer adds per-grade numbers. | **No** names, photos, NISN, or other individual data (DECISION). Carries the IE-03 mark when today is not final. |

### 5.4 Student import file rules (IM-01, IM-04…IM-07, IM-16)

Template columns (content DECISION Session 5; headers, formats, and lengths RECOMMENDATION):

| Header | Required | Validation |
|---|---|---|
| NISN | Yes | Exactly 10 digits. An 8–9-digit value from a numeric cell that lost leading zeros fails with a hint. No duplicates in the file. An NISN already in the database (active or not) fails: "NISN sudah terdaftar atas nama <nama>". |
| Nama Lengkap | Yes | ≤ 100 chars. |
| Kelas | Yes | Must equal a class name in the target year, case-insensitive; the old header "Rombel" is also accepted. |
| NIS | No | ≤ 20 chars; unique in the file and in the database. |
| Jenis Kelamin | No | `L`/`P`, or "Laki-laki"/"Perempuan". |
| Tanggal Lahir | No | Excel date cell, or `DD-MM-YYYY` / `DD/MM/YYYY`. |
| Alamat | No | ≤ 255 chars. |
| Nama Orang Tua/Wali | No | ≤ 100 chars. |
| Nomor WA Orang Tua/Wali | No | Validated and normalized like FS-MD-04. |
| `<extra attribute code>` | Per attribute | One column per active extra attribute; required ones must be filled; choice types must match an option. |

File rules:

- **Template (IM-01):** downloaded from the import screen and generated on demand, so attribute columns are always current. Sheet "Siswa" (first sheet, NISN and NIS formatted as text) plus a "Petunjuk" (instructions) sheet listing the column meanings, the target year's classes, and the attribute options.
- **Column matching (IM-04):** by header, case-insensitive and trimmed; any order; optional columns may be missing. The file is rejected before row checks if a required column is missing, a header is unknown, or a header is duplicated.
- **CSV (IM-05):** UTF-8 with or without BOM; separator comma or semicolon, detected from the header (Indonesian Excel saves with semicolons).
- **Cells (IM-06):** trimmed; fully empty rows ignored; an empty optional cell means "not filled".
- **Failed-rows CSV (IM-07):** original row number, all original columns, and a reason column; several reasons are separated by semicolons (texts in `docs/11` §5.7); formula-injection guard applied.
- **Limits (IM-16):** XLSX or CSV ≤ 5 MB (DECISION); ≤ 2,000 data rows; unpacked XLSX ≤ 50 MB and only the first sheet is read (row and unpacked limits RECOMMENDATION, pending a load test). Files over a limit are rejected before row checks. A formula cell fails its row: "Sel berisi rumus. Salin sebagai nilai, lalu unggah lagi."
- **Flow:** validate without saving → preview → confirm → all valid rows in one transaction (FS-MD-06).

### 5.5 Placement import (IM-02, IM-08…IM-11)

- **Flow (IM-02, DECISION):** download the list of active students of one year → fill "Kelas Tujuan" (target class) → upload, choosing the target year and a start date (default: the target year's start date).
- **Columns (IM-08):** NISN (required), Nama, Kelas Asal (source class), Kelas Tujuan. Nama and Kelas Asal are reading aids and are not validated. Format and matching rules as IM-04…IM-06.
- **Row checks (IM-09):** the NISN belongs to a student active on the start date; the target class exists in the target year; no duplicate NISN in the file; no overlap with the student's other placements, except a running placement in the same year, which ends the day before the start date (like a mid-year move).
- **Empty "Kelas Tujuan" (IM-10):** the row is skipped, not failed (graduating or repeating students); the preview shows how many.
- **Preview and save (IM-11):** counts per target class, skipped rows, failed rows with reasons. On confirm, all valid rows are saved in one transaction, logged in the student-data log with one group marker, and affected dates are recomputed.
- **Limits:** same as student import (5 MB, 2,000 rows).

The first three rules (IM-08…IM-10) and IM-11 are RECOMMENDATION.

### 5.6 Bulk photos (IM-03, IM-12…IM-15)

- **Name format (IM-03, DECISION):** the file name starts with exactly 10 NISN digits, then either the extension dot or a separator (underscore, space, hyphen) followed by anything. The extension is case-insensitive.
- **Examples (IM-12):** match `0012345678.jpg`, `0012345678_Budi Santoso.JPG`, `0012345678 - 7A.png`; no match `012345678.jpg` (9 digits), `00123456789.jpg` (11 digits), `Budi_0012345678.jpg` (NISN not first), `0012345678Budi.jpg` (no separator).
- **ZIP (IM-13):** a ZIP upload is allowed (DECISION); folder names inside the ZIP are ignored (RECOMMENDATION).
- **Matched students (IM-14):** active and inactive students are matched; the preview shows the student status (RECOMMENDATION).
- **Existing school photos (IM-15, DECISION):** current file names are not uniform (CONFIRMED), so admin must prefix NISNs first; unmatched files can be uploaded one by one.
- **Limits:** JPG, PNG, WebP only (no HEIC); ≤ 100 MB per upload (DECISION, Session 9) with ≤ 100 files, or one ZIP with ≤ 2,000 entries and ≤ 500 MB unpacked (file count and ZIP limits RECOMMENDATION, `docs/04` FS-MD-08); each photo ≤ 10 MB and ≤ 24 MP.
- **Duplicates:** several files for one NISN → all of them are skipped and the admin is asked to keep one.
- **Sizes:** standard 600×800, kiosk 300×400, thumbnail 120×160 (DECISION).

## 6. Key user flows (`docs/03`)

| Flow | One-line summary |
|---|---|
| Morning check-in (UF-09, UF-10, UF-11, UF-13) | Before 06.00 the petugas starts the laptop; the kiosk loads data and measures the clock. From 06.00 students scan and get feedback in under 1 s; scans sync every 5 s or queue offline. From 07.01 scans are Terlambat. At 08.00 check-in closes automatically and "belum hadir" becomes Alpa. |
| Late arrival with guru piket (UF-12, BR-JAM-08) | A student arriving after check-in closed is refused by the kiosk ("Temui guru piket"); the guru piket records a manual check-in with reason "tiba setelah sesi masuk ditutup"; the status is computed from the entered time (Terlambat) and replaces Alpa. |
| Forgotten or broken card (UF-12) | The guru piket searches the student, checks the photo, and records a manual check-in with reason "lupa kartu" or "kartu rusak". |
| Leave request and verification (UF-17, UF-18, UF-29) | The student submits izin/sakit with an optional letter photo → pending (no status change) → wali kelas, guru piket, guru BK, or admin approve (status becomes Izin/Sakit, even over Alpa) or reject with a note → the student sees the decision without staff names; later changes go through "ubah keputusan" with a reason. |
| Staff-entered leave and bulk dispensation (UF-19) | A parent letter → staff enter sakit, approved immediately; a competition → bulk dispensation for selected students, a class, or a grade, with clashes skipped and reported. |
| Emergency day (UF-27) | All stations are down → guru piket activates emergency mode with a reason → Alpa is held back → staff tick present and late students per class → guru piket ends the mode (remaining students become Alpa) or it auto-ends at 23.59; no "tidak scan pulang" that day. |
| Heavy rain (UF-28) | Guru piket moves the late limit and/or check-in close for today with a reason; today is recomputed (Terlambat → Hadir); kiosks pick up the change at the next sync. |
| Check-out (UF-14) | From 12.00 students scan out; before 13.00 it is "pulang lebih awal"; at 17.00 Hadir/Terlambat students without a check-out get "tidak scan pulang". |
| End-of-semester recap (UF-22, LP-03) | The wali kelas opens the class recap for the semester on screen (R1) or exports the report-card recap with Sakit/Izin/Alpa per student (R2). |
| New student mid-year (UF-07, UF-03, UF-05) | Admin adds the student with a class and start date (or via import) → the account is created "belum aktif" → wali kelas uploads a photo and prints a slip → the student logs in and must change the password → the kiosk recognizes the student after its next data load. No Alpa before the start date. |
| New school year (UF-08) | Admin creates the year, semesters, and classes with wali kelas → promotes per class or imports placements → deactivates graduates → activates the new year (wali kelas rights and kiosk switch to it). |
| Initial setup (UF-01, UF-06) | Admin sets the school identity, year and semesters, classes, weekly pattern, holidays, batas mundur, and staff accounts; imports students and photos; creates station accounts and the petugas PIN; installs each kiosk (camera and persistent-storage permission). |
| Lost password (UF-21) | Students: wali kelas or admin resets it and prints a one-student slip; staff: admin resets it. No self-service reset. |

## 7. Open points

From the docs (not decided yet):

- **OQ-08** number of scan stations (before the R1 trial); **OQ-10** WhatsApp gateway provider (before R2); **OQ-13** sample of the old student card for the R3 card layout; **OQ-18** school data policy: retention, privacy notice, data officer (before the R1 trial). Until OQ-18 is settled nothing is deleted except technical data (`docs/12` SEC-66, DECISION).
- **R2/R3 features are skeletons only** (`docs/04` §11). They need full specs (flow, error states, AC) before implementation; R2 rules marked RECOMMENDATION in `docs/05` §11 should be re-confirmed then.
- **Values pending a load test:** the 2,000-row import limit (IM-16) and the kiosk rate limit of 120 requests/min per station (`docs/12` SEC-54).
- **Many detail rules are RECOMMENDATION**, not DECISION, e.g. the whole flagged-scan review (FS-KIO-06), the BR-SCN-08 flag cases, idempotent sync, dashboard name lists for guru piket/guru BK/pimpinan, "today only" for emergency mode, the go-live cutoff (`docs/04` §4.10), and all `IE-*` file-format details. The adopting team may revisit these without overturning an owner decision.

Inconsistencies and points noticed while writing this file:

1. **Message texts differ between docs.** `docs/04` error tables give example texts that `docs/11` §5 and `docs/08` §7.3 replace (e.g. kiosk "QR tidak dikenali." in `docs/04` vs. "QR TIDAK DIKENALI / Pakai kartu OSIS kamu…" in `docs/08`; FS-AKN-05 E1 "rombel" vs. "kelas"). Use `docs/11` §5 and `docs/08` §7.3 as final, as `docs/04` §1 says.
2. **Own Admin role.** `docs/11` §5.1 forbids removing the Admin role from one's own account; FS-AKN-03 only forbids self-deactivation. It is treated as an additional rule here.
3. **FR-PRS-10 lists wali kelas and guru BK as actors of emergency mode.** Per FS-PRS-08 and `HA-PRS-08`, only admin and guru piket can activate or end it; wali kelas and guru BK only record per-class attendance during it (FS-PRS-09). Read FR-PRS-10 as covering both features.
4. **Scope of a moved student.** Per-student data follows the student's class **today**, so the new wali kelas sees the whole history (including earlier classes) and the former wali kelas keeps only recap rows without the history link (`docs/04` §4.1, FS-LAP-03 item 6). This is a deliberate rule but worth re-checking against the new ecosystem's privacy model.
5. **Card/QR coupling.** The QR content is fixed to the plain NISN (C-04, CONFIRMED), so cards cannot be revoked and a lost card keeps working (R-02). If the new ecosystem has its own ID-card concept, this constraint must be re-confirmed with the school before changing it.
6. **Platform assumptions.** The kiosk requirements assume a browser that can store data persistently and run offline after a restart (NFR-03, FR-KIO-09), and HTTPS because webcams need it (NFR-06). These are requirements; the specific browser mechanisms in `docs/07` §6 are Spensada implementation choices.
