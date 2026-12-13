# 05 — Decisions and open questions

Every product decision Spensada settled during discovery (Sessions 3–11) and implementation, with a one-line reason and its source; the decisions that are tied to Spensada's stack, hosting or process and therefore do not carry over; and what is still unconfirmed or open. Full wording lives in the cited docs (Indonesian); the "Keputusan Session N" tables at the top of docs/02, 04, 05, 06, 07, 12, 13, 14 hold the originals.

---

## 1. How to read this file

- **DECISION** items are settled by the owner. The new repository should not re-open them. If its ecosystem forces a change (for example, an existing account system or messaging service), raise it with the owner; the owner decides, and the docs are updated before the code (docs/00 §11).
- **RECOMMENDATION** items were proposed by the AI implementer and accepted as the default, but never put to a decision round. They may be adapted to the new ecosystem with less ceremony; say so in the new repo's notes.
- **ASSUMPTION** and **OPEN QUESTION** items are listed in §4 and §5.
- "Reason" is the motivation given in the cited doc (risk tables `R-*`, open questions `OQ-*`, or the decision text). Screen terms stay in Indonesian with a gloss.

---

## 2. Product decisions that carry over

### 2.1 Scope and concept

| Decision | Reason | Status | Source |
|---|---|---|---|
| Attendance is one check-in (masuk) and one check-out (pulang) per day; no per-lesson attendance; the timetable never affects attendance. | Keeps the gate process to two scans; v1 problem is daily attendance. | DECISION | docs/00 §6.3 |
| Staff attendance and automatic webcam snapshots at scan time are out of v1. | Deferred, not rejected. | DECISION | docs/00 §6.2 |
| No public lookup of one student's attendance by NISN. | Child data must not be public (R-17). | DECISION | docs/00 §6.3 |
| WhatsApp messages go through a third-party gateway API; no self-built WhatsApp engine. | Building and running an engine is out of scope; provider choice is OQ-10. | DECISION | docs/00 §6.3 |
| Releases: R1 core attendance; R2 WhatsApp, exports, flyer; R3 timetable (information only), announcements, public page, card printing. | Staged delivery; R1 must fully replace paper first. | DECISION | docs/00 §6.1, docs/14 §14 |
| The system fully replaces paper, Excel and WhatsApp for recording attendance. | Product goal T-2. | CONFIRMED (A-05) | docs/00 §8.1 |
| Scan stations are local-first: student data and photos are loaded beforehand, each scan is validated and shown locally, data syncs automatically every few seconds, plus a manual sync button. | Feedback within 1 s even when the internet is down (success criterion 1, NFR-01). | DECISION | docs/00 §5, docs/01 §6 |
| All stations stand at the main gate and serve both check-in and check-out. Number of stations is open (OQ-08). | Morning queue of 500–1,000 students (R-03). | DECISION (location) | docs/02 §1 |
| Students' area is mobile-first (~360 px phones); staff areas must work on desktop and phone. | Students use phones and mobile data. | DECISION | `context/decisions.md` D-08, docs/08 UI-18 |
| Time zone is WIB (`Asia/Jakarta`, UTC+7) everywhere; the attendance date is the WIB date. | School location (OQ-05); server defaults differ (R-11). | DECISION | docs/05 BR-JAM-12 |
| One shared formatter for every user-facing date, time, number, money and percentage, identical on server and browser. | Consistent Indonesian formats (`13 Okt 2026`, `07.00`, `Rp 1.250.000`, `88%`). | DECISION | D-09, docs/08 UI-53–UI-55 |
| On screen, rombel (class/homeroom group) is called "Kelas" and tingkat is "Tingkat"; technical names keep "rombel". | Words the school uses. | DECISION | docs/08 UI-51 |

### 2.2 Roles, accounts and access

| Decision | Reason | Status | Source |
|---|---|---|---|
| Roles are fixed in code; the admin only assigns roles to accounts; a staff account may hold several roles; effective rights are the union of all roles and their scopes. | Predictable rights without a role editor. | DECISION | docs/02 §1, §4 item 1 |
| Staff roles: wali kelas (homeroom teacher), guru piket (duty teacher), guru BK (counsellor), pimpinan (principal/vice principals); admin is the operator/TU (administration office). Plus Staf, Siswa, Stasiun. | Answer to OQ-02. | DECISION | docs/02 §1, §3 |
| Every teacher and staff member has an account from R1; staff without a special task see only numbers. | Whole school uses one system. | DECISION | docs/02 §1 |
| Guru piket is a fixed role, not tied to the daily duty roster. | Simpler; any duty teacher can act. | DECISION | docs/02 §1 |
| A wali kelas sees student details only for their own class; other classes only as numbers. Scope "Rombel" also shows those students' earlier-year history. | Data minimisation. | DECISION; history RECOMMENDATION | docs/02 §1, §5 |
| The wali kelas role follows the class assignment in the active school year; a reassignment moves rights at once. | No manual role upkeep. | RECOMMENDATION | docs/02 §4 item 2 |
| Data scopes: Semua, Rombel, Hari ini, Sendiri, Rombelnya, Angka (counts only), Ya; rights are checked on the server on every request. | Hiding menus is not security (NFR-07). | Scope list as defined in docs/02 §5 (unlabelled there); server-side check RECOMMENDATION | docs/02 §4 item 5, §5 |
| Student accounts are created automatically from student data, username = NISN, random initial password printed on per-class slips (8 per A4), must be changed at first login. | Answer to OQ-14; no email addresses for students. | DECISION | docs/02 §1, §7.2, docs/08 UI-58 |
| Staff accounts: username from the admin, random initial password shown once, must be changed at first login. | — | DECISION | docs/02 §2 |
| No self-service password reset by email in v1. Students are reset by admin or their wali kelas; staff by admin. | No reliable email for students. | DECISION | docs/02 §1 |
| Parents' WA number and student photo can be changed by admin and the class's wali kelas, not by students; every change is logged. | Data quality and accountability. | DECISION | docs/02 §1 |
| A student account follows the student's status (deactivated with the student); attendance data is kept. Accounts with log history are deactivated, never deleted. | History must stay readable. | DECISION; never-delete RECOMMENDATION | docs/02 §2 items 2, 5 |
| One station account per laptop; station login lasts 90 days since last contact; one active login per station account, the latest login wins. | Gate laptops run unattended; stolen credentials can't run two kiosks. | DECISION | docs/02 §1, docs/07 ARS-30, docs/12 SEC-19 |
| Admin does not open the kiosk; station accounts open only the kiosk; staff cannot open the kiosk; students open only the portal. | The gate laptop never holds an admin session. | DECISION (station, staff); RECOMMENDATION (students) | docs/02 §4 items 3–4 |
| There is always at least one active admin; the first admin and admin recovery are done with a server-side command. | Avoid lock-out. | DECISION (command); RECOMMENDATION (guard) | docs/02 §4 item 6, docs/07 ARS-49 |
| Sessions end after 8 h without activity or 7 days after login, and survive closing the browser. | Balance between shared computers and convenience. | DECISION | docs/12 SEC-12 |
| Login lock: 5 failures per identity in 15 min → ~15 min lock; 20 in 24 h → ~24 h lock; 100 per IP in 15 min. Admin, or wali kelas for own students, can unlock early. | Guessing protection without permanent lock-out. | DECISION | docs/12 SEC-08–SEC-11 |
| Passwords 8–64 characters, not on the common-password list, not containing NISN, username or birth date; no composition rules. | Children must manage them; length beats complexity. | DECISION | docs/12 SEC-03, docs/11 VAL-21 |
| One 6-digit staff PIN for all stations, set by the admin, required to log a station out and to wipe local kiosk data. | Students at the gate must not reset the kiosk. | DECISION | docs/12 SEC-21, SEC-22 |
| Pimpinan may open all leave attachments; every opening or download of an attachment by staff is logged and visible to the admin. | Health documents are sensitive (OQ-17, R-17). | DECISION | docs/05 BR-IZN-12, docs/12 SEC-60 |

### 2.3 Calendar and time rules

| Decision | Reason | Status | Source |
|---|---|---|---|
| School days are Monday–Saturday; the admin can change the weekly pattern. | School practice (OQ-03). | DECISION | docs/05 BR-KAL-01 |
| Holidays cover one date or a range, for all students, a grade, or a class; students on holiday are not Alpa (absent without reason). | E.g. grade 9 after final exams, grades 7 and 9 during grade 8's ANBK. | DECISION | docs/05 BR-KAL-02 |
| Special schedules (jadwal khusus) for a date or range carry a full time rule, override the weekly pattern on those dates, and apply to all students; if times differ per grade, use the latest start and the earliest end. | Ramadan, exam weeks, staff meetings. | DECISION | docs/05 BR-KAL-03, docs/04 §2.2 |
| A date is a school day for a student only if it is inside a semester, a school day by pattern or special schedule, not a holiday for them, and the student is active and placed in a class. | No status, no Alpa outside those days. | DECISION (holiday, cond. 4); RECOMMENDATION (cond. 1) | docs/05 BR-KAL-05 |
| Active periods and class placements are stored with dates; a new student is not Alpa before their start; deactivated students keep history; cancelled periods (wrong input or not yet started) do not count. | Correct history across re-activation and class moves (R-14). | DECISION | docs/05 BR-KAL-06, docs/06 §2.1, docs/07 §2.2 |
| Time rules per weekday; two scan windows (check-in and check-out) decide the scan type; scans outside both windows, on a non-school day, or on a holiday are refused. | Scan type without a button (OQ-03). | DECISION | docs/05 BR-JAM-01, BR-JAM-03, BR-JAM-06 |
| Hadir (present) up to and including the late-limit minute; Terlambat (late) after it (limit 07.00: 07.00.59 Hadir, 07.01.00 Terlambat). | — | DECISION | docs/05 BR-JAM-04 |
| Check-out before the dismissal time is an "early leave" event; the daily status does not change. | — | DECISION | docs/05 BR-JAM-05 |
| Sessions close automatically at their closing time; there is no close button. After check-in closes, students still "belum hadir" (not yet present) become Alpa, except during emergency mode; late arrivals see the guru piket, who records manual attendance with a reason. | No manual step at the gate (OQ-07). | DECISION | docs/05 BR-JAM-07, BR-JAM-08 |
| Present students without a check-out after the check-out session closes get a "tidak scan pulang" (no check-out scan) event. | — | DECISION | docs/05 BR-JAM-09 |
| Admin and guru piket can change today's times (jadwal hari ini) with a required reason, e.g. late limit moved because of heavy rain; it overrides special and weekly rules for today. | Same-day disruptions. | DECISION | docs/05 BR-JAM-10, docs/02 §1 |
| Holiday and special-schedule changes apply to their dates, including past ones, and those dates are recalculated; weekly-pattern changes apply from a chosen date, never backwards. | — | RECOMMENDATION | docs/05 BR-KAL-07 |

### 2.4 Scanning and stations

| Decision | Reason | Status | Source |
|---|---|---|---|
| The card QR holds the plain NISN. Forged QR codes, photographed cards, lent cards and lost cards that cannot be blocked are accepted risks; the safeguard is a staff member comparing the on-screen photo with the student. No card blocking. | Existing OSIS cards keep working (OQ-06, R-02). | DECISION | docs/05 BR-SCN-09, docs/00 §7.4 |
| Each scan shows photo, name and class. | Makes the officer check possible. | DECISION | docs/00 R-02 |
| The earliest scan per type and date wins, across all stations; later duplicates are stored and marked "ganda" (duplicate), not used. | Offline stations sync late (R-09). | DECISION | docs/05 BR-SCN-03, BR-SCN-04 |
| Every scan has a unique ID from the station; resends never create a second record; stored scans are never edited (manual entries and corrections are separate). | No loss, no duplicates after sync (success criterion 2). | RECOMMENDATION | docs/05 BR-SCN-05, BR-SCN-06 |
| Scan time = laptop clock + measured offset to the server, converted to WIB with a fixed +07:00; a kiosk opened offline uses the last offset and shows a warning; offsets beyond 2 minutes flag the scan for review. | Laptop clocks can be wrong or changed (R-05). | DECISION | docs/05 BR-SCN-07, BR-SCN-08, docs/07 ARS-28 |
| Flagged scans are accepted or rejected by a reviewer; rejected scans are not used and status is recalculated. | — | RECOMMENDATION | docs/05 BR-SCN-08 |
| A check-out without a check-in is recorded, does not make the student present, and is flagged. | — | DECISION | docs/05 BR-SCN-10 |
| The kiosk's status is only feedback; the server recalculates from scan time and its own rules, and its result wins. | Offline kiosks may hold old rules. | RECOMMENDATION | docs/05 BR-JAM-11 |
| Kiosk values: rules and holidays for today + 14 days; warn when data is older than 72 h; sync every 5 s while unsent scans exist, ≤ 100 scans per batch; contact every 60 s; highlight a station after 10 min without contact; ignore the same NISN for 5 s; show results 3 s (recorded, duplicate) or 6 s (refused). | Values agreed in Session 6–7. | DECISION | docs/07 §2.3, docs/08 §2.1 |
| Stations report code version, persistent-storage state, refused-scan count and data-load time; scans recorded by another station account are refused; every server-refused scan is kept in the activity log. | Lost scans must be detectable (R-06, R-10). | DECISION (version, storage); RECOMMENDATION (rest) | docs/09 §2.1–§2.2, docs/12 SEC-24 |

### 2.5 Daily status, corrections, emergency

| Decision | Reason | Status | Source |
|---|---|---|---|
| Statuses: Hadir, Terlambat, Izin (permission), Sakit (sick), Dispensasi (official school duty), Alpa; "Belum hadir" is a temporary state of the current day. | Dispensasi added in Session 4. | DECISION | docs/05 BR-STS-01 |
| Priority: approved leave (Izin/Sakit/Dispensasi) → correction → check-in (scan or manual) → nothing (Belum hadir today while open, else Alpa). | Answer to OQ-04. | DECISION | docs/05 BR-STS-02 |
| Approved leave beats physical presence; presence data stays visible; a staff flag shows students with leave who did check in. | Leave is the school's formal decision (R-22). | DECISION | docs/05 BR-STS-03, BR-STS-07 |
| A correction is not overwritten by later scans or manual entries, including late-syncing stations; only another correction or deleting it changes it. | — | DECISION | docs/05 BR-STS-04 |
| Status is stored as a copy that can always be rebuilt from its sources; parts depending on the current time are derived when read; every source change queues a recount in the same transaction. | Late syncs must correct Alpa (R-13). | DECISION | docs/05 BR-STS-06, docs/06 §2.1, docs/07 ARS-35 |
| Corrections set Hadir, Terlambat or Tidak hadir (not present → Alpa) with a required reason; changes to Izin/Sakit/Dispensasi go through leave entry only. Corrections can be deleted with a reason, and saved with a warning when approved leave exists. | One source of truth for leave. | DECISION | docs/05 BR-KOR-06–BR-KOR-09 |
| Manual attendance ignores scan windows; it is never deleted but can be cancelled with a reason; manual entry for a whole class exists only in emergency mode. | Doctor visits, broken cards. | DECISION | docs/05 BR-KOR-02, BR-KOR-05, BR-KOR-11 |
| Emergency mode (mode darurat) when all stations are unusable (not for internet loss): guru piket or admin, today only, with reason; no Alpa while active; per-class attendance with staff-chosen Hadir/Terlambat; ending it turns remaining students Alpa; ends automatically at 23.59 WIB; no "tidak scan pulang" events that day. | Answer to OQ-16. | DECISION | docs/05 BR-DRT-01–BR-DRT-07 |
| Every attendance-affecting change is logged (manual entries, corrections, today's schedule, emergency mode, leave decisions, scan reviews, calendar, semester, backdating setting). | Accountability. | DECISION | docs/05 BR-KOR-10 |
| Status exists for today and past dates only; future leave is stored and takes effect on its date. | — | RECOMMENDATION | docs/05 BR-STS-08 |

### 2.6 Backdating, leave

| Decision | Reason | Status | Source |
|---|---|---|---|
| Batas mundur (backdating limit): today plus 7 previous calendar days, admin-configurable; admin is unlimited but logged; students may request leave for past dates within the limit. | Answer to OQ-15. | DECISION | docs/05 BR-MUN-01–BR-MUN-03 |
| A request made inside the limit may still be verified after the limit passes. | — | DECISION | docs/05 BR-IZN-10 |
| Three types: Izin, Sakit, Dispensasi; students request only Izin or Sakit, which wait for verification and can be cancelled while waiting. | Dispensasi is a school decision. | DECISION | docs/05 BR-IZN-01, BR-IZN-03 |
| Leave entered by staff (admin, wali kelas, guru piket, guru BK) is approved at once, with the entrant recorded as verifier. | Staff already know the facts. | DECISION | docs/05 BR-IZN-04 |
| Bulk dispensation for chosen students, a class or a grade; conflicting students are skipped and reported; one group mark. | Competitions, study tours. | DECISION | docs/05 BR-IZN-05, BR-IZN-07 |
| No two pending/approved leave records may cover the same date; only approved records affect status. | — | DECISION | docs/05 BR-IZN-06, BR-IZN-07 |
| Decisions can be changed (cancel, shorten, reject→approve) with a required reason, per record or for a whole bulk group. | — | DECISION | docs/05 BR-IZN-09, docs/04 §2.3 |
| Leave may be recorded for future dates within the active school year. | — | DECISION | docs/05 BR-IZN-11 |
| Attachments optional, at most 3 per record (3 shared per bulk group). | — | DECISION | docs/05 BR-IZN-12, docs/07 §2.2 |
| The student portal shows status per date, times, events, leave with verification notes, and "dikoreksi" (corrected) with the reason, but never staff names. | Transparency without exposing staff. | DECISION | docs/04 §2.3 |

### 2.7 Reports and recaps

| Decision | Reason | Status | Source |
|---|---|---|---|
| Absence (ketidakhadiran) = Sakit + Izin + Alpa, as in the report card; Dispensasi is not absence. | Matches rapor columns. | DECISION | docs/05 BR-REK-02 |
| Attendance % = (Hadir + Terlambat + Dispensasi) ÷ the student's school days × 100; holidays (also grade/class holidays) excluded; shown as a whole number, exact half rounds up; total row computed from totals. | — | DECISION (formula, whole number); RECOMMENDATION (half-up) | docs/05 BR-REK-03, docs/13 IE-04 |
| Today is not final: "belum hadir" students are not counted until check-in closes and emergency mode ends; recaps covering today are marked. | Percentages must not dip during the morning. | DECISION | docs/05 BR-REK-04 |
| Class recaps use the class a student was placed in on each date; the semester report recap counts all of a student's school days in the semester, including days in an earlier class. | Class moves must not break history (R-14). | DECISION | docs/05 BR-REK-05 |
| Seven reports with a fixed format matrix (recaps XLSX/CSV/PDF; daily list and history XLSX/PDF; student data XLSX/CSV; attendance change log CSV). | Answer to OQ-11. | DECISION | docs/13 §2, §4 |
| The attendance flyer shows numbers only, no student names. | Privacy (R-17). | DECISION | docs/13 LP-08 |
| Default range for class recap and student history: current month. | — | DECISION | docs/08 §2.2 |
| Exports containing student names are logged. | Privacy (R-17). | RECOMMENDATION | docs/13 IE-13 |

### 2.8 Notifications (R2) and public pages (R3)

| Decision | Reason | Status | Source |
|---|---|---|---|
| "Tidak hadir" (absent) messages are created once per day after a delay (default 60 min after check-in closes or emergency ends, admin-set), only when no station still has unsent scans, emergency mode is off, and the share of students checked in reaches a safety threshold (default 50%); otherwise all are held until guru piket or admin releases them. | Prevent mass wrong messages when scans have not arrived (R-21). | DECISION (delay, threshold); RECOMMENDATION (other conditions, default values) | docs/05 BR-WA-02, BR-WA-03, BR-DRT-06 |
| No correction messages after a status change; messages only for events of the same day. | — | DECISION (no correction); RECOMMENDATION (same day) | docs/05 BR-WA-01, BR-WA-04 |
| Risk of the sending number being blocked is accepted; messages go through an outbox. | ±500–1,000 messages per morning (R-16). | DECISION (risk); RECOMMENDATION (outbox) | docs/00 R-16 |
| The public page shows announcements and today's attendance counts per class, never names, NISN, photos or other individual data. | Child data (R-17). | DECISION | docs/01 AC-05, docs/00 §5 |
| New student cards follow the existing OSIS card layout; printed 10 per A4 sheet. | Continuity with current cards (OQ-13, partly open). | DECISION | docs/08 §2.1 |

### 2.9 Master data, import, privacy

| Decision | Reason | Status | Source |
|---|---|---|---|
| Students also have optional NIS, gender, birth date, address, parent name; the admin can add own attributes (text, number, date, choice), never used by attendance logic, recaps or report filters. | School-specific data without logic changes. | DECISION | docs/06 §2.1, docs/04 §2.4 |
| Deactivation reasons: lulus, pindah sekolah, keluar, meninggal dunia, salah input, lainnya. | — | DECISION | docs/06 §2.1 |
| Parent WA number is optional, validated and stored as `62…`; students without one are marked. | — | DECISION | docs/04 §2.3 |
| Student import only adds new students; rows whose NISN already exists are skipped and reported with the owner's name. | Import must not overwrite curated data. | DECISION | docs/13 §2 |
| Bulk placement two ways: per source class to target class, and by placement-import file. | Class reshuffles at year change. | DECISION | docs/13 §2 |
| Photo file names for bulk upload start with the 10-digit NISN; the rest after `_`, space or `-` is ignored. | Current photo names are not uniform (OQ-12). | DECISION | docs/13 IM-03, IM-12 |
| A class's grade cannot change once students are placed in it. | — | DECISION | docs/07 §2.2 |
| Photos: standard 600×800, kiosk 300×400, small 120×160 px, JPEG. | Light pages and kiosk storage. | DECISION | docs/07 §2.3, docs/08 §2.1 |
| Uploads ("Paket 10 MB"): photo, logo, attachment ≤ 10 MB; photos/logo JPG/PNG/WebP; attachments also PDF; import file ≤ 5 MB; bulk photos ≤ 100 MB per upload. | — | DECISION | docs/12 SEC-49 |
| No deletion of attendance, scan, leave, attachment, log or student data until the school sets its data policy; only technical data is cleaned automatically. | Retention under UU 27/2022 (Indonesian data-protection law) awaits OQ-18. | DECISION | docs/12 SEC-66, SEC-67 |
| Concurrent edits: the second save is refused when the record changed since the form opened, with who and when. | — | DECISION | docs/04 §4.6, docs/07 ARS-40 |
| Official school name, address, logo and privacy notice are admin settings; seed values `SMP 1 DAWE` and its address; empty logo = bundled emblem. | FR-MD-08; D-07. | DECISION | docs/06 §6.1, D-07 |

### 2.10 Rollout

| Decision | Reason | Status | Source |
|---|---|---|---|
| R1 goes live when the trial criteria pass, with no fixed date, even mid-semester; all R1 features at once; no parallel run with paper. | — | DECISION | docs/14 §2.1, RM-01, RM-02 |
| For the first 2 weeks after go-live each wali kelas checks their class list every school day and fixes errors. | Safety net without a parallel run. | DECISION | docs/14 §2.1, GL-14 |
| A "status start date" (first day with statuses) prevents Alpa for days before go-live. | Imports with past start dates would create false Alpa. | RECOMMENDATION | docs/14 §2.2, GL-08, docs/04 §4.10 |
| R2 starts with exports and the semester recap, then the flyer, then WhatsApp; R3 with public page and announcements, then timetable, then cards. | Order by dependency on OQ-10 and OQ-13. | RECOMMENDATION | docs/14 §14 |

---

## 3. Decisions that do NOT carry over

Stack-, hosting- or process-specific; listed so nobody wonders.

| ID / topic | What Spensada decided | Why it does not carry over |
|---|---|---|
| D-01 | Production on Windows + Laragon + Nginx + MySQL 8.4, PHP 8.3+ (replacing an earlier Linux VPS plan); OQ-20 sub-questions. | Hosting is the new ecosystem's choice. |
| D-02 | Bootstrap 5 served locally plus one app CSS with docs/08 tokens; kiosk has own CSS. | The new repo has its own design system. |
| D-03 | "Most capable" PDF and spreadsheet libraries (mPDF, PhpSpreadsheet), minified vendor files, no build step, no minifier approved. | Library choice belongs to the new stack. Only the outputs (XLSX/CSV/PDF behaviour in docs/13) carry over. |
| D-04 | One branch and PR per implementation phase; `main` only long-lived branch; no CI, owner runs tests locally; release tags `r1-fase-NN`. | Repository process. |
| D-05 | English code/comments, Indonesian UI and URL slugs; keep Indonesian names fixed in docs (tables, routes, CSS classes). | Naming conventions follow the new repo. Indonesian UI text and the glossary still apply to screens. |
| D-06 | No AI attribution in commits; repo owner is the only author. | Repository process. |
| D-10 | Spensada is MIT, copyright Arumi Studios; MIT was chosen because it is compatible with mPDF (GPL-2.0-only); GPL-3.0/AGPL-3.0 were rejected as incompatible with mPDF; the QR library is used under its MIT option. | The new repo keeps its own license. Spensada's docs and logic may be reused under MIT (keep the copyright notice). If the new stack uses GPL-2.0-only components, re-check license compatibility there. |
| Stack mechanics | Composer appstarter; zxing-wasm QR reader in a worker; IndexedDB and Service Worker for the kiosk; Canvas API flyer; Plus Jakarta Sans and Lucide; file-based sessions; MySQL named locks; Nginx security headers and request IDs; `__Host-` cookies; `_method` form override; `/kiosk/api/v1` path versioning; HTML-fragment polling every 30 s (docs/07 §2, docs/08 §2, docs/09 §2, docs/12 §2.2). | Implementation choices. The behaviours behind them (offline kiosk, versioned kiosk API, 30-second refresh, per-request IDs) are product needs; the tools are not. |
| Process decisions | AI implementer writes code per phase and one developer reviews (docs/14 §2.1); no separate test server, technical trial on production before real data, then rebuild (docs/14 §2.1, §2.2); backup restore test into a temporary database (docs/14 §2.2). | Depend on Spensada's team and hosting. |
| UI design decisions | Colors, status palette values, fonts, icons, layout, slip/flyer/card visuals (docs/08). | Replaced by the new design system. Keep: status always shown with color + icon + text (docs/08 UI-12) if the new system allows. |

---

## 4. Assumptions still unconfirmed

| ID | Assumption | Status | Impact | Ecosystem may answer? |
|---|---|---|---|---|
| A-03 | Every active student has a valid 10-digit NISN, and one student has one card. | ASSUMPTION | NISN is the login identity, the QR content and the import key (docs/06 DB-03, R-12). | Yes, if the ecosystem's student master data already validates NISN. |
| A-04 | Scan stations are Windows laptops with recent Chrome or Edge. | ASSUMPTION | Camera QR reading speed (NFR-01), offline storage, no native barcode API on Windows (R-04). | Partly: the ecosystem may define its own device standard. |
| D-07 (part) | The landscape logo reads "PRIMA SMP 1 DAWE KUDUS"; is "PRIMA" intended for the product? | Owner to confirm | Branding only. | Likely, via the ecosystem's branding. |

Confirmed and no longer open: A-01 (school is an SMP, junior high), A-02 (problem list in docs/00 §2), A-05 (full replacement of paper/Excel/WhatsApp) (docs/00 §8.1).

---

## 5. Open questions

### 5.1 Open questions (OQ-*)

| ID | Question | Impact | Who answers | Ecosystem may answer? |
|---|---|---|---|---|
| OQ-08 | Number of scan stations (location settled: main gate). | Station accounts, queue throughput (NFR-02, R-03), rate limits. | School, before the R1 trial | No (school hardware). |
| OQ-10 | Which WhatsApp gateway provider. | All of R2 notifications (FS-WA-01–03), provider ID column, volume test (NFR-13). | Owner, before R2 | **Yes**, if the ecosystem already has a messaging/notification service. |
| OQ-13 | Sample of the old OSIS card for the detailed card design (layout decision made). | Card printing (FS-KRT-01, R3). | School, before R3 | Yes, if the ecosystem already issues student cards. |
| OQ-18 | School data policy: retention per data type, privacy notice for students and parents, legal basis incl. parental consent for children's data, data officer. | Retention/deletion (currently none), privacy notice text, consent. | School, before the R1 trial | **Yes**, if the ecosystem has a school-wide data policy. |
| OQ-19 | Off-server backup location and the two private-key holders. | Backup procedure (docs/12 SEC-75). | School and server manager | **Yes** (ecosystem backup). |
| OQ-20 | Windows production server location, ACME client for HTTPS certificates, how services run. | Spensada hosting only. | Owner | **Superseded** by the ecosystem's hosting. |

### 5.2 Open points from implementation (progress.md, PRs)

| Point | Impact | Who | Ecosystem may answer? |
|---|---|---|---|
| Photo page success messages "Foto {nama} sudah disimpan." / "Foto {nama} sudah diganti." not in docs/11. | UI text only. | Owner | Possibly (ecosystem message style). |
| A class that ever had a wali kelas cannot be deleted because its activity-log entry references it. Keep, or allow delete by clearing the reference? | Data model of logs vs. master data. | Owner | Yes, if classes come from the ecosystem's master data. |
| Privacy-notice length limit 2,000 characters (Claude's choice); default notice text drafted by Claude needs school review. | Login and portal text. | Owner, school (OQ-18) | Yes, if the ecosystem has one privacy notice. |
| L01-09 kiosk prototype: QR read time on the school laptop and webcam, hard-to-read cards, USB scanner; alternatives if far above 1 s. | Biggest technical risk for success criterion 1. | Owner with school equipment | No. |
| Owner checks still pending: tests and migrations of FASE-02/03 on the real stack, printing one slip page on the school printer. | Confidence in built parts. | Owner | Not applicable after the move. |

### 5.3 Values to confirm later

| Value | Current proposal | Source | When |
|---|---|---|---|
| Kiosk API rate limit | 120 requests/min per station account | docs/12 SEC-54 | Load test before the R1 trial |
| Recount processing time limit, worker counts, sync body size | — | docs/07 ARS-36, docs/10 §9 | Load test |
| Import row limit and max selected students | 2,000 rows | docs/11 §11, docs/13 IM-16 | Load test |
| Final common-password list incl. the school name | SecLists 10k + Indonesian/school words | docs/12 SEC-04 | Implementation of FS-AKN-02 (built; school name to confirm) |
| Password help text tested with students | — | docs/11 VAL-21 | R1 trial |
| Hashing cost timing on the production server | bcrypt cost 11 | docs/12 SEC-02 | Server setup |
| Delay before "tidak hadir" messages | 60 min, admin-set | docs/05 §16 | Before R2 |
| NIP format for PDF signature blocks; school city setting | — | docs/08 §15, docs/06 §2.5 | Before R2 |
| Public page details | — | docs/08 §15, docs/09 §17 | Before R3 |
| Font size, camera resolution, sound volume on the school laptop | — | docs/08 §15, docs/07 §19 | Test on the school laptop |

### 5.4 Where the new ecosystem likely already has answers

Check these against the ecosystem before rebuilding Spensada's version; any change to a DECISION above still goes to the owner:

- **Student master data**: school years, classes, students, placements, extra attributes, import, photos (FS-MD-01–09). Spensada's dated active periods and placements (docs/06 §6.6–§6.7) are required by the attendance engine; the ecosystem must provide equivalent history.
- **Accounts and login**: staff, student and maybe station accounts, password rules, sessions, login limits (FS-AKN-01–05). Station accounts with 90-day login and one active device are attendance-specific.
- **Roles and scopes**: the ecosystem's role model must express Spensada's scopes (Rombel via homeroom assignment, Hari ini, Angka) and the backdating limit.
- **Announcements, public page, timetable** (FS-INF-01–03, R3).
- **Messaging** (OQ-10, FS-WA-*), **data policy** (OQ-18), **backup and hosting** (OQ-19, OQ-20).
